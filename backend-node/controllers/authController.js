
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const prisma = require("../db");
const asyncHandler = require("../middleware/asyncHandler");
const { sendPasswordResetEmail } = require("../services/emailService");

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

const RESET_TOKEN_EXPIRY_MINUTES = 30;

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
        {
            userId: user.id,
            tokenVersion: user.tokenVersion
        },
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
            passwordHash: newPasswordHash,
            tokenVersion: {
                increment: 1
            }
        }
    });

    res.status(200).json({
        success: true,
        message: "Password changed successfully. Please log in again."
    });
});

// Request a password-reset email

const requestPasswordReset = asyncHandler(async (req, res) => {
    const { email } = req.body;

    const genericResponse = {
        success: true,
        message: "If an account exists with that email, a password reset link will be sent."
    };

    if (typeof email !== "string" || !email.trim()) {
        return res.status(200).json(genericResponse);
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await prisma.user.findUnique({
        where: {
            email: normalizedEmail
        }
    });

    // Do not reveal whether an account exists.
    if (!user) {
        return res.status(200).json(genericResponse);
    }

    const frontendUrl = process.env.FRONTEND_URL;

    if (!frontendUrl) {
        console.error("FRONTEND_URL is not configured.");
        return res.status(200).json(genericResponse);
    }

    // Enforce a 5-minute cooldown atomically.
    const now = new Date();
    const cooldownCutoff = new Date(now.getTime() - 5 * 60 * 1000);

    const cooldownClaim = await prisma.user.updateMany({
        where: {
            id: user.id,
            OR: [
                { passwordResetRequestedAt: null },
                {
                    passwordResetRequestedAt: {
                        lt: cooldownCutoff
                    }
                }
            ]
        },
        data: {
            passwordResetRequestedAt: now
        }
    });

    // A recent reset request already exists.
    if (cooldownClaim.count !== 1) {
        return res.status(200).json(genericResponse);
    }

    // Generate a cryptographically secure random token.
    const rawToken = crypto.randomBytes(32).toString("hex");

    // Store only the SHA-256 hash, never the raw token.
    const tokenHash = crypto
        .createHash("sha256")
        .update(rawToken)
        .digest("hex");

    const expiresAt = new Date(
        Date.now() + RESET_TOKEN_EXPIRY_MINUTES * 60 * 1000
    );

    // Invalidate previously issued reset tokens for this user.
    await prisma.passwordResetToken.deleteMany({
        where: {
            userId: user.id
        }
    });

    await prisma.passwordResetToken.create({
        data: {
            tokenHash,
            userId: user.id,
            expiresAt
        }
    });

    const resetUrl =
        `${frontendUrl.replace(/\/+$/, "")}/reset-password?token=${rawToken}`;

    try {
        await sendPasswordResetEmail(user.email, resetUrl);
    } catch (error) {
        console.error("Password reset email delivery failed:", error.message);
    }

    return res.status(200).json(genericResponse);
});

// Reset password using a valid reset token
const resetPassword = asyncHandler(async (req, res) => {
    const { token, newPassword } = req.body;

    if (
        typeof token !== "string" ||
        !/^[a-f0-9]{64}$/i.test(token)
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid or expired password reset link."
        });
    }

    if (
        typeof newPassword !== "string" ||
        newPassword.length < 8
    ) {
        return res.status(400).json({
            success: false,
            message: "Password must be at least 8 characters long."
        });
    }

    if (Buffer.byteLength(newPassword, "utf8") > 72) {
        return res.status(400).json({
            success: false,
            message: "Password must not exceed 72 bytes."
        });
    }

    const tokenHash = crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");

    const passwordHash = await bcrypt.hash(newPassword, 12);
    const now = new Date();

    await prisma.$transaction(async (tx) => {
        // Atomically consume the token only if it is unused and unexpired.
        const consumed = await tx.passwordResetToken.updateMany({
            where: {
                tokenHash,
                usedAt: null,
                expiresAt: {
                    gt: now
                }
            },
            data: {
                usedAt: now
            }
        });

        if (consumed.count !== 1) {
            const error = new Error("Invalid or expired password reset link.");
            error.code = "INVALID_RESET_TOKEN";
            throw error;
        }

        const resetRecord = await tx.passwordResetToken.findUnique({
            where: {
                tokenHash
            }
        });

        if (!resetRecord) {
            throw new Error("Password reset record not found.");
        }

        // Update password and invalidate every existing session.
        await tx.user.update({
            where: {
                id: resetRecord.userId
            },
            data: {
                passwordHash,
                tokenVersion: {
                    increment: 1
                }
            }
        });
    }).catch((error) => {
        if (error.code === "INVALID_RESET_TOKEN") {
            throw error;
        }
        throw error;
    });

    return res.status(200).json({
        success: true,
        message: "Password reset successfully. Please log in with your new password."
    });
});

module.exports = {
    registerUser,
    loginUser,
    changePassword,
    requestPasswordReset,
    resetPassword
};
