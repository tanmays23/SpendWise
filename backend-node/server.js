
const express = require("express");

const app = express();

const PORT = 3000;

// Middleware to read incoming JSON data
app.use(express.json());

// Temporary expense data
const expenses = [
    {
        id: 1,
        title: "Lunch",
        amount: 250,
        category: "Food"
    },
    {
        id: 2,
        title: "Petrol",
        amount: 500,
        category: "Travel"
    },
    {
        id: 3,
        title: "Movie",
        amount: 300,
        category: "Entertainment"
    }
];

// Generate unique IDs
let nextExpenseId = 4;

// Welcome route
app.get("/", (req, res) => {
    res.send("Welcome to SpendWise API!");
});

// Get all expenses
app.get("/api/expenses", (req, res) => {
    res.json(expenses);
});

// Get a single expense by ID
app.get("/api/expenses/:id", (req, res) => {
    const expenseId = Number(req.params.id);

    if (!Number.isInteger(expenseId) || expenseId <= 0) {
        return res.status(400).json({
            message: "Invalid expense ID"
        });
    }

    const expense = expenses.find((item) => item.id === expenseId);

    if (!expense) {
        return res.status(404).json({
            message: "Expense not found"
        });
    }

    res.json(expense);
});

// Add a new expense
app.post("/api/expenses", (req, res) => {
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

    const newExpense = {
        id: nextExpenseId,
        title: title.trim(),
        amount,
        category: category.trim()
    };

    expenses.push(newExpense);
    nextExpenseId++;

    res.status(201).json({
        message: "Expense added successfully",
        expense: newExpense
    });
});

// Update an existing expense using PUT
app.put("/api/expenses/:id", (req, res) => {
    const expenseId = Number(req.params.id);

    if (!Number.isInteger(expenseId) || expenseId <= 0) {
        return res.status(400).json({
            message: "Invalid expense ID"
        });
    }

    const expense = expenses.find((item) => item.id === expenseId);

    if (!expense) {
        return res.status(404).json({
            message: "Expense not found"
        });
    }

    const { title, amount, category } = req.body;

    // Validate title
    if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({
            message: "Title is required and must be valid text"
        });
    }

    // Validate amount
    if (
        typeof amount !== "number" ||
        !Number.isFinite(amount) ||
        amount <= 0
    ) {
        return res.status(400).json({
            message: "Amount must be a positive number"
        });
    }

    // Validate category
    if (typeof category !== "string" || !category.trim()) {
        return res.status(400).json({
            message: "Category is required"
        });
    }

    // Update the expense
    expense.title = title.trim();
    expense.amount = amount;
    expense.category = category.trim();

    res.json({
        message: "Expense updated successfully",
        expense: expense
    });
});


// Partially update an expense using PATCH
app.patch("/api/expenses/:id", (req, res) => {
    const expenseId = Number(req.params.id);

    if (!Number.isInteger(expenseId) || expenseId <= 0) {
        return res.status(400).json({
            message: "Invalid expense ID"
        });
    }

    const expense = expenses.find((item) => item.id === expenseId);

    if (!expense) {
        return res.status(404).json({
            message: "Expense not found"
        });
    }

    const { title, amount, category } = req.body;

    // Validate title if provided
    if (title !== undefined) {
        if (typeof title !== "string" || !title.trim()) {
            return res.status(400).json({
                message: "Title must be valid text"
            });
        }

        expense.title = title.trim();
    }

    // Validate amount if provided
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

        expense.amount = amount;
    }

    // Validate category if provided
    if (category !== undefined) {
        if (typeof category !== "string" || !category.trim()) {
            return res.status(400).json({
                message: "Category must be valid text"
            });
        }

        expense.category = category.trim();
    }

    res.json({
        message: "Expense partially updated successfully",
        expense: expense
    });
});

// Delete an expense
app.delete("/api/expenses/:id", (req, res) => {
    const expenseId = Number(req.params.id);

    if (!Number.isInteger(expenseId) || expenseId <= 0) {
        return res.status(400).json({
            message: "Invalid expense ID"
        });
    }

    const expenseIndex = expenses.findIndex(
        (item) => item.id === expenseId
    );

    if (expenseIndex === -1) {
        return res.status(404).json({
            message: "Expense not found"
        });
    }

    const deletedExpense = expenses.splice(expenseIndex, 1)[0];

    res.json({
        message: "Expense deleted successfully",
        expense: deletedExpense
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`SpendWise server running on port ${PORT}`);
});
