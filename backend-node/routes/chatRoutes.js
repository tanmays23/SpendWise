
const express = require("express");

const {
    getChatThreads,
    getChatHistory,
    sendChatMessage,
} = require("../controllers/chatController");

const router = express.Router();

// List saved conversations.
router.get("/threads", getChatThreads);

// Retrieve a conversation's messages.
router.get("/:threadId", getChatHistory);

// Send a new message.
router.post("/", sendChatMessage);

module.exports = router;
