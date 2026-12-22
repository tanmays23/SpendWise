
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const prisma = require("../db");
const asyncHandler = require("../middleware/asyncHandler");

const DEFAULT_CATEGORIES = [
    "Food",
    "Transport",
    "Rent",
    "Utilities",
    "Shopping",
    "Entertainment",
    "Health",
    "Other"
];

// Register a new user
const registerUser = asyncHandler(async (req, res) => {
    const { name, email, password } = req.body;

    if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
            success: false,
            message: "Name is required"
        });
    }

    if (
        typeof email !== "string" ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
        return res.status(400).json({
            success: false,
            message: "A valid email is required"
        });
    }

    if (typeof password !== "string" || password.length < 8) {
        return res.status(400).json({
            success: false,
            message: "Password must be at least 8 characters long"
        });
    }

    if (Buffer.byteLength(password, "utf8") > 72) {
        return res.status(400).json({
            success: false,
            message: "Password must not exceed 72 bytes"
        });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const passwordHash = await bcrypt.hash(password, 12);

    const newUser = await prisma.user.create({
        data: {
            name: name.trim(),
            email: normalizedEmail,
            passwordHash,
            categories: {
                create: DEFAULT_CATEGORIES.map((category) => ({
                    name: category
                }))
            }
        },
        select: {
            id: true,
            name: true,
            email: true,
            createdAt: true
        }
    });

    res.status(201).json({
        success: true,
        message: "User registered successfully",
        user: newUser
    });
});

// Login an existing user
const loginUser = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    if (
        typeof email !== "string" ||
        !email.trim() ||
        typeof password !== "string" ||
        !password
    ) {
        return res.status(400).json({
            success: false,
            message: "Email and password are required"
        });
    }

    const user = await prisma.user.findUnique({
        where: {
            email: email.trim().toLowerCase()
        }
    });

    if (!user) {
        return res.status(401).json({
            success: false,
            message: "Invalid email or password"
        });
    }

    const isPasswordValid = await bcrypt.compare(
        password,
        user.passwordHash
    );

    if (!isPasswordValid) {
        return res.status(401).json({
            success: false,
            message: "Invalid email or password"
        });
    }

    const token = jwt.sign(
        { userId: user.id },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
    );

    res.status(200).json({
        success: true,
        message: "Login successful",
        token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email
        }
    });
});

// Change password for the authenticated user
const changePassword = asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body;

    if (
        typeof currentPassword !== "string" ||
        !currentPassword ||
        typeof newPassword !== "string" ||
        newPassword.length < 8
    ) {
        return res.status(400).json({
            success: false,
            message: "Current password and a new password of at least 8 characters are required"
        });
    }

    if (Buffer.byteLength(newPassword, "utf8") > 72) {
        return res.status(400).json({
            success: false,
            message: "New password must not exceed 72 bytes"
        });
    }

    const user = await prisma.user.findUnique({
        where: {
            id: req.user.userId
        }
    });

    if (!user) {
        return res.status(404).json({
            success: false,
            message: "User not found"
        });
    }

    const isCurrentPasswordValid = await bcrypt.compare(
        currentPassword,
        user.passwordHash
    );

    if (!isCurrentPasswordValid) {
        return res.status(401).json({
            success: false,
            message: "Current password is incorrect"
        });
    }

    const isSamePassword = await bcrypt.compare(
        newPassword,
        user.passwordHash
    );

    if (isSamePassword) {
        return res.status(400).json({
            success: false,
            message: "New password must be different from your current password"
        });
    }

    const newPasswordHash = await bcrypt.hash(newPassword, 12);

    await prisma.user.update({
        where: {
            id: user.id
        },
        data: {
            passwordHash: newPasswordHash
        }
    });

    res.status(200).json({
        success: true,
        message: "Password changed successfully. Please log in again."
    });
});

module.exports = {
    registerUser,
    loginUser,
    changePassword
};
