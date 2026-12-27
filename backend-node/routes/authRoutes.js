
const express = require("express");
const { rateLimit } = require("express-rate-limit");

const {
    registerUser,
    loginUser,
    changePassword,
    requestPasswordReset,
    resetPassword
} = require("../controllers/authController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Password reset rate limiter
const passwordResetLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many password reset attempts. Please try again after 15 minutes."
    }
});

// Public routes
router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/forgot-password", passwordResetLimiter, requestPasswordReset);
router.post("/reset-password", passwordResetLimiter, resetPassword);

// Protected routes
router.patch("/password", authMiddleware, changePassword);

module.exports = router;
