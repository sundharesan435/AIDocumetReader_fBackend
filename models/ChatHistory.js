// models/ChatHistory.js
// ---------------------------------------------
// "Chat with PDF" widget la nadakura ovvoru question-answer pair-ah
// indha model store pannum. Dashboard "History" panel-ku indha data thaan use aagum.
// ---------------------------------------------

const mongoose = require("mongoose");

const chatHistorySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    document: { type: mongoose.Schema.Types.ObjectId, ref: "Document", required: true },
    question: { type: String, required: true },
    answer: { type: String, required: true },

    // RAG retrieval time-la use panna chunk id's - debugging/transparency-ku useful
    sourceChunkIds: [{ type: String }],
  },
  { timestamps: true }
);

module.exports = mongoose.model("ChatHistory", chatHistorySchema);
