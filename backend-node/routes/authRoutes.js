
const express = require("express");

const {
    registerUser,
    loginUser,
    changePassword
} = require("../controllers/authController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Public routes
router.post("/register", registerUser);
router.post("/login", loginUser);

// Protected routes
router.patch("/password", authMiddleware, changePassword);

module.exports = router;
