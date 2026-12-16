
const prisma = require("../db");
const asyncHandler = require("../middleware/asyncHandler");

// Get the UTC timestamp for midnight IST on the first day of a month
function getISTMonthStart(year, monthIndex) {
    return new Date(
        Date.UTC(year, monthIndex, 1) - (5 * 60 + 30) * 60 * 1000
    );
}

// GET /api/expenses/dashboard
const getDashboard = asyncHandler(async (req, res) => {

    // Get the current year and month in India timezone
    const now = new Date();

    const istDate = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit"
    }).formatToParts(now);

    const year = Number(istDate.find(part => part.type === "year").value);
    const month = Number(istDate.find(part => part.type === "month").value) - 1;

    // Calculate current and previous month boundaries
    const currentMonthStart = getISTMonthStart(year, month);
    const nextMonthStart = getISTMonthStart(year, month + 1);
    const previousMonthStart = getISTMonthStart(year, month - 1);

    // Calculate total spending and transaction count (all time)
    const summary = await prisma.expense.aggregate({
        where: {
            userId: req.user.userId
        },
        _sum: {
            amount: true
        },
        _count: {
            id: true
        }
    });

    const totalSpent = Number(summary._sum.amount || 0);
    const transactionCount = summary._count.id;

    // Calculate current month's spending
    const currentMonthSummary = await prisma.expense.aggregate({
        where: {
            userId: req.user.userId,
            createdAt: {
                gte: currentMonthStart,
                lt: nextMonthStart
            }
        },
        _sum: {
            amount: true
        }
    });

    // Calculate previous month's spending
    const previousMonthSummary = await prisma.expense.aggregate({
        where: {
            userId: req.user.userId,
            createdAt: {
                gte: previousMonthStart,
                lt: currentMonthStart
            }
        },
        _sum: {
            amount: true
        }
    });

    const currentMonthSpent = Number(currentMonthSummary._sum.amount || 0);
    const previousMonthSpent = Number(previousMonthSummary._sum.amount || 0);

    // Calculate month-over-month spending change
    let monthOverMonthChange = null;

    if (previousMonthSpent > 0) {
        monthOverMonthChange = Number(
            (
                ((currentMonthSpent - previousMonthSpent) / previousMonthSpent) * 100
            ).toFixed(2)
        );
    } else if (currentMonthSpent === 0) {
        monthOverMonthChange = 0;
    }

    // Calculate spending category-wise (all time)
    const categoryData = await prisma.expense.groupBy({
        by: ["category"],
        where: {
            userId: req.user.userId
        },
        _sum: {
            amount: true
        },
        orderBy: {
            _sum: {
                amount: "desc"
            }
        }
    });

    const categoryBreakdown = categoryData.map((item) => ({
        category: item.category,
        total: Number(item._sum.amount || 0)
    }));

    // Fetch the five most recent transactions
    const recentExpenses = await prisma.expense.findMany({
        where: {
            userId: req.user.userId
        },
        orderBy: {
            createdAt: "desc"
        },
        take: 5
    });

    const recentTransactions = recentExpenses.map((expense) => ({
        ...formatExpense(expense),
        createdAt: expense.createdAt
    }));

    res.status(200).json({
        success: true,
        message: "Dashboard retrieved successfully",
        data: {
            totalSpent,
            transactionCount,
            currentMonthSpent,
            previousMonthSpent,
            monthOverMonthChange,
            categoryBreakdown,
            recentTransactions
        }
    });
});

// Format expense data
function formatExpense(expense) {
    return {
        id: expense.id,
        title: expense.title,
        amount: Number(expense.amount),
        category: expense.category
    };
}

module.exports = {
    getDashboard
};
