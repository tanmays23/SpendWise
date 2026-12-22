
const prisma = require("../db");
const asyncHandler = require("../middleware/asyncHandler");
const { categorizeExpense } = require("../services/aiService");

const PAYMENT_METHODS = ["Cash", "Card", "UPI", "Other"];

function parseExpenseDate(date) {
    if (!date) {
        return new Date();
    }

    const [year, month, day] = date.split("-").map(Number);

    return new Date(
        Date.UTC(year, month - 1, day) - (5 * 60 + 30) * 60 * 1000
    );
}

function formatDate(date) {
    return new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(date);
}

function formatExpense(expense) {
    return {
        id: expense.id,
        title: expense.title,
        amount: Number(expense.amount),
        category: expense.category,
        expenseDate: formatDate(expense.expenseDate),
        paymentMethod: expense.paymentMethod || "Other",
        notes: expense.notes || "",
        createdAt: expense.createdAt
    };
}

function isValidPaymentMethod(method) {
    return PAYMENT_METHODS.includes(method);
}

// GET /api/expenses
const getAllExpenses = asyncHandler(async (req, res) => {
    const expenses = await prisma.expense.findMany({
        where: {
            userId: req.user.userId
        },
        orderBy: [
            { expenseDate: "desc" },
            { id: "desc" }
        ]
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
    const {
        title,
        amount,
        category,
        date,
        paymentMethod = "Other",
        notes = "",
        autoCategorize = false
    } = req.body;

    if (paymentMethod !== undefined && !isValidPaymentMethod(paymentMethod)) {
        return res.status(400).json({
            success: false,
            message: "Invalid payment method. Use Cash, Card, UPI or Other."
        });
    }

    if (typeof notes !== "string") {
        return res.status(400).json({
            success: false,
            message: "Notes must be text"
        });
    }

    if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({
            success: false,
            message: "Expense title is required"
        });
    }

    const userId = req.user.userId;
    let finalCategory = category;

    // Ask AI to choose from this user's own categories.
    if (autoCategorize === true || category === "AI") {
        const userCategories = await prisma.category.findMany({
            where: { userId },
            select: { name: true },
            orderBy: { name: "asc" }
        });

        const categoryNames = userCategories.map(item => item.name);

        if (categoryNames.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Create at least one category before using AI categorization."
            });
        }

        const aiResult = await categorizeExpense({
            title: title.trim(),
            notes: notes.trim(),
            categories: categoryNames
        });

        if (!categoryNames.includes(aiResult.category)) {
            throw new Error("AI returned an invalid category");
        }

        finalCategory = aiResult.category;
    }

    if (typeof finalCategory !== "string" || !finalCategory.trim()) {
        return res.status(400).json({
            success: false,
            message: "Expense category is required"
        });
    }

    // Verify that the category belongs to this user.
    const validCategory = await prisma.category.findFirst({
        where: {
            userId,
            name: {
                equals: finalCategory.trim(),
                mode: "insensitive"
            }
        }
    });

    if (!validCategory) {
        return res.status(400).json({
            success: false,
            message: "Please select a valid expense category."
        });
    }

    const newExpense = await prisma.expense.create({
        data: {
            title: title.trim(),
            amount,
            category: validCategory.name,
            expenseDate: parseExpenseDate(date),
            paymentMethod,
            notes: notes.trim() || null,
            userId
        }
    });

    res.status(201).json({
        success: true,
        message: "Expense added successfully",
        data: {
            ...formatExpense(newExpense),
            aiCategorized: autoCategorize === true || category === "AI"
        }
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

    const {
        title,
        amount,
        category,
        date,
        paymentMethod,
        notes
    } = req.body;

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

    if (paymentMethod !== undefined && !isValidPaymentMethod(paymentMethod)) {
        return res.status(400).json({
            success: false,
            message: "Invalid payment method. Use Cash, Card, UPI or Other."
        });
    }

    if (notes !== undefined && typeof notes !== "string") {
        return res.status(400).json({
            success: false,
            message: "Notes must be text"
        });
    }

    if (typeof title !== "string" || typeof category !== "string") {
        return res.status(400).json({
            success: false,
            message: "Title and category must be text"
        });
    }

    const validCategory = await prisma.category.findFirst({
        where: {
            userId: req.user.userId,
            name: {
                equals: category.trim(),
                mode: "insensitive"
            }
        }
    });

    if (!validCategory) {
        return res.status(400).json({
            success: false,
            message: "Please select a valid expense category."
        });
    }

    const updateData = {
        title: title.trim(),
        amount,
        category: validCategory.name
    };

    if (date !== undefined) {
        updateData.expenseDate = parseExpenseDate(date);
    }

    if (paymentMethod !== undefined) {
        updateData.paymentMethod = paymentMethod;
    }

    if (notes !== undefined) {
        updateData.notes = notes.trim() || null;
    }

    const updatedExpense = await prisma.expense.update({
        where: { id: expenseId },
        data: updateData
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

    const {
        title,
        amount,
        category,
        date,
        paymentMethod,
        notes
    } = req.body;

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

    if (paymentMethod !== undefined && !isValidPaymentMethod(paymentMethod)) {
        return res.status(400).json({
            success: false,
            message: "Invalid payment method. Use Cash, Card, UPI or Other."
        });
    }

    if (notes !== undefined && typeof notes !== "string") {
        return res.status(400).json({
            success: false,
            message: "Notes must be text"
        });
    }

    const updateData = {};

    if (title !== undefined) {
        if (typeof title !== "string" || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: "Title must be valid text"
            });
        }
        updateData.title = title.trim();
    }

    if (amount !== undefined) {
        updateData.amount = amount;
    }

    if (category !== undefined) {
        if (typeof category !== "string" || !category.trim()) {
            return res.status(400).json({
                success: false,
                message: "Category must be valid text"
            });
        }

        const validCategory = await prisma.category.findFirst({
            where: {
                userId: req.user.userId,
                name: {
                    equals: category.trim(),
                    mode: "insensitive"
                }
            }
        });

        if (!validCategory) {
            return res.status(400).json({
                success: false,
                message: "Please select a valid expense category."
            });
        }

        updateData.category = validCategory.name;
    }

    if (date !== undefined) {
        updateData.expenseDate = parseExpenseDate(date);
    }

    if (paymentMethod !== undefined) {
        updateData.paymentMethod = paymentMethod;
    }

    if (notes !== undefined) {
        updateData.notes = notes.trim() || null;
    }

    const updatedExpense = await prisma.expense.update({
        where: { id: expenseId },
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
        where: { id: expenseId }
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
