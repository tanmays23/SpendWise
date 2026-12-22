
const prisma = require("../db");
const asyncHandler = require("../middleware/asyncHandler");
const {
    generateSpendingInsights,
} = require("../services/aiService");

const getSpendingInsights = asyncHandler(async (req, res) => {
    const userId = req.user.userId;

    // Fetch only the logged-in user's expenses
    const expenses = await prisma.expense.findMany({
        where: {
            userId,
        },
        orderBy: {
            expenseDate: "desc",
        },
        select: {
            title: true,
            amount: true,
            category: true,
            expenseDate: true,
        },
    });

    // Convert Prisma values into JSON-friendly data
    const formattedExpenses = expenses.map((expense) => ({
        title: expense.title,
        amount: Number(expense.amount),
        category: expense.category,
        expenseDate: expense.expenseDate.toISOString().split("T")[0],
    }));

    // Generate AI insights
    const insights = await generateSpendingInsights({
        expenses: formattedExpenses,
    });

    res.status(200).json({
        success: true,
        message: "Spending insights generated successfully",
        data: insights,
    });
});

module.exports = {
    getSpendingInsights,
};