
const express = require("express");

const authRoutes = require("./routes/authRoutes");
const expenseRoutes = require("./routes/expenseRoutes");

const authMiddleware = require("./middleware/authMiddleware");
const errorMiddleware = require("./middleware/errorMiddleware");
const notFoundMiddleware = require("./middleware/notFoundMiddleware");

const app = express();
const PORT = 3000;

// Parse incoming JSON requests
app.use(express.json());

// Authentication routes
app.use("/api/auth", authRoutes);

// Protected expense routes
app.use("/api/expenses", authMiddleware, expenseRoutes);

// Welcome route
app.get("/", (req, res) => {
    res.send("Welcome to SpendWise API!");
});


// Handle routes that do not exist
app.use(notFoundMiddleware);

// Centralized error handling middleware
app.use(errorMiddleware);

// Start server
app.listen(PORT, () => {
    console.log(`SpendWise server running on port ${PORT}`);
});
