
function validateExpense({ partial = false } = {}) {
    return function (req, res, next) {
        const { title, amount, category } = req.body || {};

        // PATCH must contain at least one field
        if (
            partial &&
            title === undefined &&
            amount === undefined &&
            category === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "At least one field must be provided"
            });
        }

        // Validate title
        if (
            (!partial || title !== undefined) &&
            (typeof title !== "string" || !title.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Title is required and must be valid text"
            });
        }

        // Validate amount
        if (
            (!partial || amount !== undefined) &&
            (
                typeof amount !== "number" ||
                !Number.isFinite(amount) ||
                amount <= 0
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Amount must be a positive number"
            });
        }

        // Validate category
        if (
            (!partial || category !== undefined) &&
            (typeof category !== "string" || !category.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Category is required"
            });
        }

        next();
    };
}

module.exports = validateExpense;
