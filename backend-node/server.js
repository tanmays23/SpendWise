
const express = require("express");
const prisma = require("./db");

const app = express();
const PORT = 3000;

app.use(express.json());

// Convert Prisma Decimal amounts into JavaScript numbers
function formatExpense(expense) {
    return {
        id: expense.id,
        title: expense.title,
        amount: Number(expense.amount),
        category: expense.category
    };
}

// Welcome route
app.get("/", (req, res) => {
    res.send("Welcome to SpendWise API!");
});

// Get all expenses
app.get("/api/expenses", async (req, res) => {
    try {
        const expenses = await prisma.expense.findMany({
            orderBy: {
                id: "asc"
            }
        });

        res.json(expenses.map(formatExpense));
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Failed to retrieve expenses"
        });
    }
});

// Get a single expense by ID
app.get("/api/expenses/:id", async (req, res) => {
    const expenseId = Number(req.params.id);

    if (!Number.isInteger(expenseId) || expenseId <= 0) {
        return res.status(400).json({
            message: "Invalid expense ID"
        });
    }

    try {
        const expense = await prisma.expense.findUnique({
            where: {
                id: expenseId
            }
        });

        if (!expense) {
            return res.status(404).json({
                message: "Expense not found"
            });
        }

        res.json(formatExpense(expense));
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Failed to retrieve expense"
        });
    }
});

// Add a new expense
app.post("/api/expenses", async (req, res) => {
    const { title, amount, category } = req.body;

    if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({
            message: "Title is required and must be valid text"
        });
    }

    if (
        typeof amount !== "number" ||
        !Number.isFinite(amount) ||
        amount <= 0
    ) {
        return res.status(400).json({
            message: "Amount must be a positive number"
        });
    }

    if (typeof category !== "string" || !category.trim()) {
        return res.status(400).json({
            message: "Category is required"
        });
    }

    try {
        const newExpense = await prisma.expense.create({
            data: {
                title: title.trim(),
                amount,
                category: category.trim()
            }
        });

        res.status(201).json({
            message: "Expense added successfully",
            expense: formatExpense(newExpense)
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Failed to add expense"
        });
    }
});

// Update an existing expense using PUT
app.put("/api/expenses/:id", async (req, res) => {
    const expenseId = Number(req.params.id);

    if (!Number.isInteger(expenseId) || expenseId <= 0) {
        return res.status(400).json({
            message: "Invalid expense ID"
        });
    }

    const { title, amount, category } = req.body;

    if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({
            message: "Title is required and must be valid text"
        });
    }

    if (
        typeof amount !== "number" ||
        !Number.isFinite(amount) ||
        amount <= 0
    ) {
        return res.status(400).json({
            message: "Amount must be a positive number"
        });
    }

    if (typeof category !== "string" || !category.trim()) {
        return res.status(400).json({
            message: "Category is required"
        });
    }

    try {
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

        res.json({
            message: "Expense updated successfully",
            expense: formatExpense(updatedExpense)
        });
    } catch (error) {
        if (error.code === "P2025") {
            return res.status(404).json({
                message: "Expense not found"
            });
        }

        console.error(error);
        res.status(500).json({
            message: "Failed to update expense"
        });
    }
});

// Partially update an expense using PATCH
app.patch("/api/expenses/:id", async (req, res) => {
    const expenseId = Number(req.params.id);

    if (!Number.isInteger(expenseId) || expenseId <= 0) {
        return res.status(400).json({
            message: "Invalid expense ID"
        });
    }

    const { title, amount, category } = req.body;

    const updateData = {};

    if (title !== undefined) {
        if (typeof title !== "string" || !title.trim()) {
            return res.status(400).json({
                message: "Title must be valid text"
            });
        }

        updateData.title = title.trim();
    }

    if (amount !== undefined) {
        if (
            typeof amount !== "number" ||
            !Number.isFinite(amount) ||
            amount <= 0
        ) {
            return res.status(400).json({
                message: "Amount must be a positive number"
            });
        }

        updateData.amount = amount;
    }

    if (category !== undefined) {
        if (typeof category !== "string" || !category.trim()) {
            return res.status(400).json({
                message: "Category must be valid text"
            });
        }

        updateData.category = category.trim();
    }

    try {
        const updatedExpense = await prisma.expense.update({
            where: {
                id: expenseId
            },
            data: updateData
        });

        res.json({
            message: "Expense partially updated successfully",
            expense: formatExpense(updatedExpense)
        });
    } catch (error) {
        if (error.code === "P2025") {
            return res.status(404).json({
                message: "Expense not found"
            });
        }

        console.error(error);
        res.status(500).json({
            message: "Failed to update expense"
        });
    }
});

// Delete an expense
app.delete("/api/expenses/:id", async (req, res) => {
    const expenseId = Number(req.params.id);

    if (!Number.isInteger(expenseId) || expenseId <= 0) {
        return res.status(400).json({
            message: "Invalid expense ID"
        });
    }

    try {
        const deletedExpense = await prisma.expense.delete({
            where: {
                id: expenseId
            }
        });

        res.json({
            message: "Expense deleted successfully",
            expense: formatExpense(deletedExpense)
        });
    } catch (error) {
        if (error.code === "P2025") {
            return res.status(404).json({
                message: "Expense not found"
            });
        }

        console.error(error);
        res.status(500).json({
            message: "Failed to delete expense"
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`SpendWise server running on port ${PORT}`);
});
