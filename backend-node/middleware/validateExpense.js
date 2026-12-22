
function validateExpense({ partial = false } = {}) {
    return function (req, res, next) {
        const { title, amount, category, date } = req.body || {};

        if (
            partial &&
            title === undefined &&
            amount === undefined &&
            category === undefined &&
            date === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "At least one field must be provided"
            });
        }

        if (
            (!partial || title !== undefined) &&
            (typeof title !== "string" || !title.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Title is required and must be valid text"
            });
        }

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

        if (
            (!partial || category !== undefined) &&
            (typeof category !== "string" || !category.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Category is required"
            });
        }

        if (date !== undefined) {
            if (
                typeof date !== "string" ||
                !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
                !isValidDate(date)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Please provide a valid expense date (YYYY-MM-DD)"
                });
            }
        }

        next();
    };
}

function isValidDate(date) {
    const [year, month, day] = date.split("-").map(Number);
    const parsed = new Date(Date.UTC(year, month - 1, day));

    return (
        parsed.getUTCFullYear() === year &&
        parsed.getUTCMonth() === month - 1 &&
        parsed.getUTCDate() === day
    );
}

module.exports = validateExpense;
