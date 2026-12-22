
const prisma = require("../db");
const asyncHandler = require("../middleware/asyncHandler");

// Convert a month (YYYY-MM) into the UTC timestamp for midnight IST
function getISTMonthStart(year, monthIndex) {
    return new Date(
        Date.UTC(year, monthIndex, 1) - (5 * 60 + 30) * 60 * 1000
    );
}

// Get month boundaries using IST calendar dates
function getMonthRange(month) {
    const monthPattern = /^\d{4}-\d{2}$/;

    if (typeof month !== "string" || !monthPattern.test(month)) {
        return null;
    }

    const [year, monthNumber] = month.split("-").map(Number);

    if (
        year < 2000 ||
        monthNumber < 1 ||
        monthNumber > 12
    ) {
        return null;
    }

    const start = getISTMonthStart(year, monthNumber - 1);
    const end = getISTMonthStart(year, monthNumber);

    return { start, end };
}

// Format a budget for API responses
function formatBudget(budget) {
    return {
        id: budget.id,
        amount: Number(budget.amount),
        category: budget.category,
        month: new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Kolkata",
            year: "numeric",
            month: "2-digit"
        }).format(budget.month),
        createdAt: budget.createdAt,
        updatedAt: budget.updatedAt
    };
}

// Get budgets and spending for a month
const getBudgets = asyncHandler(async (req, res) => {
    const month =
        req.query.month ||
        new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Kolkata",
            year: "numeric",
            month: "2-digit"
        }).format(new Date());

    const range = getMonthRange(month);

    if (!range) {
        return res.status(400).json({
            success: false,
            message: "Please provide a valid month in YYYY-MM format"
        });
    }

    const budgets = await prisma.budget.findMany({
        where: {
            userId: req.user.userId,
            month: range.start
        },
        orderBy: {
            category: "asc"
        }
    });

    const expenses = await prisma.expense.findMany({
        where: {
            userId: req.user.userId,
            expenseDate: {
                gte: range.start,
                lt: range.end
            }
        },
        select: {
            amount: true,
            category: true
        }
    });

    const totalSpent = expenses.reduce(
        (total, expense) => total + Number(expense.amount),
        0
    );

    const categorySpending = {};

    expenses.forEach((expense) => {
        categorySpending[expense.category] =
            (categorySpending[expense.category] || 0) +
            Number(expense.amount);
    });

    const formattedBudgets = budgets.map((budget) => {
        const amount = Number(budget.amount);

        const spent =
            budget.category === "Overall"
                ? totalSpent
                : categorySpending[budget.category] || 0;

        return {
            ...formatBudget(budget),
            spent,
            remaining: amount - spent,
            percentage: amount > 0
                ? Number(((spent / amount) * 100).toFixed(2))
                : 0
        };
    });

    res.status(200).json({
        success: true,
        message: "Budgets retrieved successfully",
        data: {
            month,
            totalSpent,
            budgets: formattedBudgets
        }
    });
});

// Create a monthly budget
const createBudget = asyncHandler(async (req, res) => {
    const { amount, category = "Overall", month } = req.body;

    if (
        typeof amount !== "number" ||
        !Number.isFinite(amount) ||
        amount <= 0
    ) {
        return res.status(400).json({
            success: false,
            message: "Budget amount must be a positive number"
        });
    }

    if (
        typeof category !== "string" ||
        !category.trim()
    ) {
        return res.status(400).json({
            success: false,
            message: "Budget category is required"
        });
    }

    const range = getMonthRange(month);

    if (!range) {
        return res.status(400).json({
            success: false,
            message: "Please provide a valid month in YYYY-MM format"
        });
    }

    const normalizedCategory = category.trim();

    const budget = await prisma.budget.upsert({
        where: {
            userId_month_category: {
                userId: req.user.userId,
                month: range.start,
                category: normalizedCategory
            }
        },
        update: {
            amount
        },
        create: {
            amount,
            category: normalizedCategory,
            month: range.start,
            userId: req.user.userId
        }
    });

    res.status(200).json({
        success: true,
        message: "Budget saved successfully",
        data: formatBudget(budget)
    });
});

// Update an existing budget
const updateBudget = asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const { amount } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid budget ID"
        });
    }

    if (
        typeof amount !== "number" ||
        !Number.isFinite(amount) ||
        amount <= 0
    ) {
        return res.status(400).json({
            success: false,
            message: "Budget amount must be a positive number"
        });
    }

    const existingBudget = await prisma.budget.findFirst({
        where: {
            id,
            userId: req.user.userId
        }
    });

    if (!existingBudget) {
        return res.status(404).json({
            success: false,
            message: "Budget not found"
        });
    }

    const budget = await prisma.budget.update({
        where: { id },
        data: { amount }
    });

    res.status(200).json({
        success: true,
        message: "Budget updated successfully",
        data: formatBudget(budget)
    });
});

// Delete a budget
const deleteBudget = asyncHandler(async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid budget ID"
        });
    }

    const existingBudget = await prisma.budget.findFirst({
        where: {
            id,
            userId: req.user.userId
        }
    });

    if (!existingBudget) {
        return res.status(404).json({
            success: false,
            message: "Budget not found"
        });
    }

    await prisma.budget.delete({
        where: { id }
    });

    res.status(200).json({
        success: true,
        message: "Budget deleted successfully"
    });
});

module.exports = {
    getBudgets,
    createBudget,
    updateBudget,
    deleteBudget
};
 