
const prisma = require("../db");
const asyncHandler = require("../middleware/asyncHandler");
const { chatWithSpendwise } = require("../services/aiService");

// Format expense dates using the Indian calendar.
function formatExpenseDate(date) {
    return new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(date);
}

// Format budget month as YYYY-MM.
function formatBudgetMonth(date) {
    return new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
    }).format(date);
}

// GET /api/chat/threads
// Retrieve the authenticated user's conversations.
const getChatThreads = asyncHandler(async (req, res) => {
    const userId = req.user.userId;

    const messages = await prisma.chatMessage.findMany({
        where: { userId },
        orderBy: [
            { createdAt: "desc" },
            { id: "desc" },
        ],
        distinct: ["threadId"],
        select: {
            threadId: true,
            content: true,
            createdAt: true,
        },
    });

    res.status(200).json({
        success: true,
        data: messages.map((item) => ({
            threadId: item.threadId,
            lastMessage: item.content,
            updatedAt: item.createdAt,
        })),
    });
});

// GET /api/chat/:threadId
// Retrieve messages from one conversation.
const getChatHistory = asyncHandler(async (req, res) => {
    const userId = req.user.userId;
    const threadId = req.params.threadId;

    if (!threadId || threadId.length > 100) {
        return res.status(400).json({
            success: false,
            message: "Invalid conversation ID.",
        });
    }

    const latestMessages = await prisma.chatMessage.findMany({
        where: {
            userId,
            threadId,
        },
        orderBy: [
            { createdAt: "desc" },
            { id: "desc" },
        ],
        take: 100,
        select: {
            id: true,
            role: true,
            content: true,
            createdAt: true,
        },
    });

    const messages = latestMessages.reverse();

    res.status(200).json({
        success: true,
        data: {
            threadId,
            messages,
        },
    });
});

// POST /api/chat
// Send a message to the AI assistant.
const sendChatMessage = asyncHandler(async (req, res) => {
    const userId = req.user.userId;

    const { threadId, message } = req.body || {};

    if (
        typeof threadId !== "string" ||
        !threadId.trim() ||
        threadId.trim().length > 100
    ) {
        return res.status(400).json({
            success: false,
            message: "A valid conversation ID is required.",
        });
    }

    if (
        typeof message !== "string" ||
        !message.trim() ||
        message.trim().length > 5000
    ) {
        return res.status(400).json({
            success: false,
            message: "Message must contain between 1 and 5000 characters.",
        });
    }

    const normalizedThreadId = threadId.trim();
    const normalizedMessage = message.trim();

    const previousMessages = await prisma.chatMessage.findMany({
        where: {
            userId,
            threadId: normalizedThreadId,
        },
        orderBy: [
            { createdAt: "desc" },
            { id: "desc" },
        ],
        take: 50,
        select: {
            id: true,
            role: true,
            content: true,
        },
    });

    const history = previousMessages.reverse();

    const userMessage = await prisma.chatMessage.create({
        data: {
            userId,
            threadId: normalizedThreadId,
            role: "user",
            content: normalizedMessage,
        },
    });

    const [expenses, budgets] = await Promise.all([
        prisma.expense.findMany({
            where: { userId },
            orderBy: { expenseDate: "desc" },
            select: {
                title: true,
                amount: true,
                category: true,
                expenseDate: true,
            },
        }),

        prisma.budget.findMany({
            where: { userId },
            orderBy: { month: "desc" },
            select: {
                amount: true,
                category: true,
                month: true,
            },
        }),
    ]);

    const formattedExpenses = expenses.map((expense) => ({
        title: expense.title,
        amount: Number(expense.amount),
        category: expense.category,
        expenseDate: formatExpenseDate(expense.expenseDate),
    }));

    const formattedBudgets = budgets.map((budget) => ({
        category: budget.category,
        amount: Number(budget.amount),
        month: formatBudgetMonth(budget.month),
    }));

    const aiResult = await chatWithSpendwise({
        user_id: userId,
        thread_id: normalizedThreadId,
        message_id: userMessage.id,
        message: normalizedMessage,
        history,
        expenses: formattedExpenses,
        budgets: formattedBudgets,
    });

    if (
        !aiResult ||
        typeof aiResult.reply !== "string" ||
        !aiResult.reply.trim()
    ) {
        throw new Error("AI service returned an invalid chat response.");
    }

    const assistantMessage = await prisma.chatMessage.create({
        data: {
            userId,
            threadId: normalizedThreadId,
            role: "assistant",
            content: aiResult.reply,
        },
    });

    res.status(200).json({
        success: true,
        message: "Chat response generated successfully",
        data: {
            threadId: normalizedThreadId,
            userMessage: {
                id: userMessage.id,
                role: userMessage.role,
                content: userMessage.content,
                createdAt: userMessage.createdAt,
            },
            assistantMessage: {
                id: assistantMessage.id,
                role: assistantMessage.role,
                content: assistantMessage.content,
                createdAt: assistantMessage.createdAt,
            },
        },
    });
});

module.exports = {
    getChatThreads,
    getChatHistory,
    sendChatMessage,
};
