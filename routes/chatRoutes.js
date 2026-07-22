// routes/chatRoutes.js
const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");
const {
  chatWithPdf,
  getChatHistory,
  getAllHistory,
} = require("../controllers/chatController");

router.post("/:documentId", protect, chatWithPdf);
router.get("/:documentId/history", protect, getChatHistory);
router.get("/chat-history", protect, getAllHistory);

module.exports = router;
