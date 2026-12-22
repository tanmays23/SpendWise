
const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const expenseRoutes = require("./routes/expenseRoutes");
const budgetRoutes = require("./routes/budgetRoutes");
const categoryRoutes = require("./routes/categoryRoutes");

const authMiddleware = require("./middleware/authMiddleware");
const errorMiddleware = require("./middleware/errorMiddleware");
const notFoundMiddleware = require("./middleware/notFoundMiddleware");

const app = express();
const PORT = 3000;

// Middleware
app.use(cors({
    origin: "http://localhost:5173"
}));

app.use(express.json());

// Public routes
app.use("/api/auth", authRoutes);

// Protected routes
app.use("/api/expenses", authMiddleware, expenseRoutes);
app.use("/api/budgets", authMiddleware, budgetRoutes);
app.use("/api/categories", authMiddleware, categoryRoutes);

// Welcome route
app.get("/", (req, res) => {
    res.send("Welcome to SpendWise API!");
});

// Handle unknown routes
app.use(notFoundMiddleware);

// Global error handler
app.use(errorMiddleware);

// Start server
app.listen(PORT, () => {
    console.log(`SpendWise server running on port ${PORT}`);
});
