
const prisma = require("../db");
const asyncHandler = require("../middleware/asyncHandler");

// Convert Prisma Decimal amounts into JavaScript numbers
function formatExpense(expense) {
    return {
        id: expense.id,
        title: expense.title,
        amount: Number(expense.amount),
        category: expense.category
    };
}

// GET /api/expenses
const getAllExpenses = asyncHandler(async (req, res) => {
    const expenses = await prisma.expense.findMany({
        where: {
            userId: req.user.userId
        },
        orderBy: {
            id: "asc"
        }
    });

    res.status(200).json({
        success: true,
        message: "Expenses retrieved successfully",
        data: expenses.map(formatExpense)
    });
});

// GET /api/expenses/:id
const getExpenseById = asyncHandler(async (req, res) => {
    const expenseId = Number(req.params.id);

    if (!Number.isInteger(expenseId) || expenseId <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid expense ID"
        });
    }

    const expense = await prisma.expense.findFirst({
        where: {
            id: expenseId,
            userId: req.user.userId
        }
    });

    if (!expense) {
        return res.status(404).json({
            success: false,
            message: "Expense not found"
        });
    }

    res.status(200).json({
        success: true,
        message: "Expense retrieved successfully",
        data: formatExpense(expense)
    });
});

// POST /api/expenses
const createExpense = asyncHandler(async (req, res) => {
    const { title, amount, category } = req.body;

    const newExpense = await prisma.expense.create({
        data: {
            title: title.trim(),
            amount,
            category: category.trim(),
            userId: req.user.userId
        }
    });

    res.status(201).json({
        success: true,
        message: "Expense added successfully",
        data: formatExpense(newExpense)
    });
});

// PUT /api/expenses/:id
const updateExpense = asyncHandler(async (req, res) => {
    const expenseId = Number(req.params.id);

    if (!Number.isInteger(expenseId) || expenseId <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid expense ID"
        });
    }

    const { title, amount, category } = req.body;

    const existingExpense = await prisma.expense.findFirst({
        where: {
            id: expenseId,
            userId: req.user.userId
        }
    });

    if (!existingExpense) {
        return res.status(404).json({
            success: false,
            message: "Expense not found"
        });
    }

    const updatedExpense = await prisma.expense.update({
        where: {
            id: expenseId
        },
        data: {
            title: title.trim(),
            amount,
            category: category.trim()
        }
    });

    res.status(200).json({
        success: true,
        message: "Expense updated successfully",
        data: formatExpense(updatedExpense)
    });
});

// PATCH /api/expenses/:id
const patchExpense = asyncHandler(async (req, res) => {
    const expenseId = Number(req.params.id);

    if (!Number.isInteger(expenseId) || expenseId <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid expense ID"
        });
    }

    const { title, amount, category } = req.body;

    const updateData = {};

    if (title !== undefined) {
        updateData.title = title.trim();
    }

    if (amount !== undefined) {
        updateData.amount = amount;
    }

    if (category !== undefined) {
        updateData.category = category.trim();
    }

    const existingExpense = await prisma.expense.findFirst({
        where: {
            id: expenseId,
            userId: req.user.userId
        }
    });

    if (!existingExpense) {
        return res.status(404).json({
            success: false,
            message: "Expense not found"
        });
    }

    const updatedExpense = await prisma.expense.update({
        where: {
            id: expenseId
        },
        data: updateData
    });

    res.status(200).json({
        success: true,
        message: "Expense partially updated successfully",
        data: formatExpense(updatedExpense)
    });
});

// DELETE /api/expenses/:id
const deleteExpense = asyncHandler(async (req, res) => {
    const expenseId = Number(req.params.id);

    if (!Number.isInteger(expenseId) || expenseId <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid expense ID"
        });
    }

    const existingExpense = await prisma.expense.findFirst({
        where: {
            id: expenseId,
            userId: req.user.userId
        }
    });

    if (!existingExpense) {
        return res.status(404).json({
            success: false,
            message: "Expense not found"
        });
    }

    const deletedExpense = await prisma.expense.delete({
        where: {
            id: expenseId
        }
    });

    res.status(200).json({
        success: true,
        message: "Expense deleted successfully",
        data: formatExpense(deletedExpense)
    });
});

module.exports = {
    getAllExpenses,
    getExpenseById,
    createExpense,
    updateExpense,
    patchExpense,
    deleteExpense
};
