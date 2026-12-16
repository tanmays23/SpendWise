
function errorMiddleware(err, req, res, next) {
    // Log the complete error for debugging
    console.error("Server Error:", err);

    // Handle duplicate email (Prisma unique constraint)
    if (err.code === "P2002") {
        return res.status(409).json({
            success: false,
            message: "Email is already registered"
        });
    }

    // Determine HTTP status code
    const statusCode = err.statusCode || 500;

    // Development mode: show detailed errors
    if (process.env.NODE_ENV === "development") {
        return res.status(statusCode).json({
            success: false,
            message: err.message || "Internal Server Error",
            stack: err.stack
        });
    }

    // Production mode: hide internal details
    return res.status(statusCode).json({
        success: false,
        message: statusCode >= 500
            ? "Internal Server Error"
            : err.message || "Something went wrong"
    });
}

module.exports = errorMiddleware;
