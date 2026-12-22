
const prisma = require("../db");
const asyncHandler = require("../middleware/asyncHandler");

// Get the UTC timestamp corresponding to midnight IST
// on the first day of a month.
function getISTMonthStart(year, monthIndex) {
    return new Date(
        Date.UTC(year, monthIndex, 1) - (5 * 60 + 30) * 60 * 1000
    );
}

function formatExpense(expense) {
    return {
        id: expense.id,
        title: expense.title,
        amount: Number(expense.amount),
        category: expense.category,
        expenseDate: new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Kolkata",
            year: "numeric",
            month: "2-digit",
            day: "2-digit"
        }).format(expense.expenseDate)
    };
}

// GET /api/expenses/dashboard
const getDashboard = asyncHandler(async (req, res) => {
    // Determine the current calendar month in India
    const now = new Date();

    const istDate = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit"
    }).formatToParts(now);

    const year = Number(
        istDate.find(part => part.type === "year").value
    );

    const month = Number(
        istDate.find(part => part.type === "month").value
    ) - 1;

    // Calculate month boundaries using IST
    const currentMonthStart = getISTMonthStart(year, month);
    const nextMonthStart = getISTMonthStart(year, month + 1);
    const previousMonthStart = getISTMonthStart(year, month - 1);

    // All-time spending and transaction count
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

    // Current month's spending using expenseDate
    const currentMonthSummary = await prisma.expense.aggregate({
        where: {
            userId: req.user.userId,
            expenseDate: {
                gte: currentMonthStart,
                lt: nextMonthStart
            }
        },
        _sum: {
            amount: true
        }
    });

    // Previous month's spending using expenseDate
    const previousMonthSummary = await prisma.expense.aggregate({
        where: {
            userId: req.user.userId,
            expenseDate: {
                gte: previousMonthStart,
                lt: currentMonthStart
            }
        },
        _sum: {
            amount: true
        }
    });

    const currentMonthSpent = Number(
        currentMonthSummary._sum.amount || 0
    );

    const previousMonthSpent = Number(
        previousMonthSummary._sum.amount || 0
    );

    // Calculate month-over-month percentage change
    let monthOverMonthChange = null;

    if (previousMonthSpent > 0) {
        monthOverMonthChange = Number(
            (
                ((currentMonthSpent - previousMonthSpent) /
                    previousMonthSpent) * 100
            ).toFixed(2)
        );
    } else if (currentMonthSpent === 0) {
        monthOverMonthChange = 0;
    }

    // Six-month spending trend
    const sixMonthsAgo = new Date(
        Date.UTC(year, month - 5, 1)
    );

    const sixMonthStart = getISTMonthStart(
        sixMonthsAgo.getUTCFullYear(),
        sixMonthsAgo.getUTCMonth()
    );

    const trendExpenses = await prisma.expense.findMany({
        where: {
            userId: req.user.userId,
            expenseDate: {
                gte: sixMonthStart,
                lt: nextMonthStart
            }
        },
        select: {
            amount: true,
            expenseDate: true
        }
    });

    // Create six month entries, including months with zero spending
    const monthlyTotals = new Map();

    for (let i = 0; i < 6; i++) {
        const date = new Date(
            Date.UTC(year, month - 5 + i, 1, 12)
        );

        const monthYear = date.getUTCFullYear();
        const monthNumber = String(
            date.getUTCMonth() + 1
        ).padStart(2, "0");

        const monthKey = `${monthYear}-${monthNumber}`;

        const monthLabel = new Intl.DateTimeFormat("en-IN", {
            month: "short"
        }).format(date);

        monthlyTotals.set(monthKey, {
            month: monthLabel,
            monthKey,
            amount: 0
        });
    }

    // Add each expense to its corresponding IST calendar month
    for (const expense of trendExpenses) {
        const expenseParts = new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Kolkata",
            year: "numeric",
            month: "2-digit"
        }).formatToParts(expense.expenseDate);

        const expenseYear = expenseParts.find(
            part => part.type === "year"
        ).value;

        const expenseMonth = expenseParts.find(
            part => part.type === "month"
        ).value;

        const monthKey = `${expenseYear}-${expenseMonth}`;

        if (monthlyTotals.has(monthKey)) {
            const monthData = monthlyTotals.get(monthKey);
            monthData.amount += Number(expense.amount);
        }
    }

    const monthlyTrend = Array.from(monthlyTotals.values()).map(
        item => ({
            ...item,
            amount: Number(item.amount.toFixed(2))
        })
    );

    // All-time category breakdown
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

    const categoryBreakdown = categoryData.map(item => ({
        category: item.category,
        total: Number(item._sum.amount || 0)
    }));

    // Five most recent expenses by actual expense date
    const recentExpenses = await prisma.expense.findMany({
        where: {
            userId: req.user.userId
        },
        orderBy: [
            {
                expenseDate: "desc"
            },
            {
                createdAt: "desc"
            }
        ],
        take: 5
    });

    const recentTransactions = recentExpenses.map(expense => ({
        ...formatExpense(expense),
        createdAt: expense.createdAt
    }));

    // Send dashboard response
    res.status(200).json({
        success: true,
        message: "Dashboard retrieved successfully",
        data: {
            totalSpent,
            transactionCount,
            currentMonthSpent,
            previousMonthSpent,
            monthOverMonthChange,
            monthlyTrend,
            categoryBreakdown,
            recentTransactions
        }
    });
});

module.exports = {
    getDashboard
};
