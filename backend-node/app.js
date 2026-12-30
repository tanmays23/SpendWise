
const express = require("express");
const cors = require("cors");

const chatRoutes = require("./routes/chatRoutes");
const authRoutes = require("./routes/authRoutes");
const expenseRoutes = require("./routes/expenseRoutes");
const budgetRoutes = require("./routes/budgetRoutes");
const categoryRoutes = require("./routes/categoryRoutes");

const authMiddleware = require("./middleware/authMiddleware");
const errorMiddleware = require("./middleware/errorMiddleware");
const notFoundMiddleware = require("./middleware/notFoundMiddleware");

const app = express();
// Trust the first reverse proxy used by Render.
app.set("trust proxy", 1);

// CORS configuration
const allowedOrigins = (
    process.env.FRONTEND_URLS || "http://localhost:5173"
)
    .split(",")
    .map((origin) => origin.trim().replace(/\/$/, ""))
    .filter(Boolean);

app.use(
    cors({
        origin: (origin, callback) => {
            // Allow requests without an Origin header.
            if (!origin) {
                return callback(null, true);
            }

            const normalizedOrigin = origin.replace(/\/$/, "");

            if (allowedOrigins.includes(normalizedOrigin)) {
                return callback(null, true);
            }

            return callback(new Error("Not allowed by CORS"));
        },
        credentials: true,
    })
);

// Parse JSON request bodies
app.use(express.json());

// Public routes
app.use("/api/auth", authRoutes);

// Protected routes
app.use("/api/expenses", authMiddleware, expenseRoutes);
app.use("/api/budgets", authMiddleware, budgetRoutes);
app.use("/api/categories", authMiddleware, categoryRoutes);
app.use("/api/chat", authMiddleware, chatRoutes);

// Welcome route
app.get("/", (req, res) => {
    res.send("Welcome to SpendWise API!");
});

// Handle unknown routes
app.use(notFoundMiddleware);

// Global error handler
app.use(errorMiddleware);

module.exports = app;
