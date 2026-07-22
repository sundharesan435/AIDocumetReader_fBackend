// controllers/chatController.js
// ---------------------------------------------
// "Chat with PDF" widget backend logic:
// Question -> embed query -> vector search (Atlas) -> Groq LLM -> Answer -> save history
// ---------------------------------------------

const ChatHistory = require("../models/ChatHistory");
const Document = require("../models/Document");
const { embedQuery } = require("../services/embeddingService");
const { similaritySearch } = require("../services/vectorSearchService");
const { generateAnswer } = require("../services/groqService");

// POST /api/chat/:documentId   body: { question }
exports.chatWithPdf = async (req, res) => {
  try {
    const { documentId } = req.params;
    console.log("documentId", documentId);

    const { question } = req.body;
    console.log("question", question);

    if (!question) {
      return res.status(400).json({ message: "give the question." });
    }

    const document = await Document.findOne({
      _id: documentId,
      user: req.userId,
    });
    console.log("document", document);

    if (!document)
      return res.status(404).json({ message: "No document found." });

    if (document.pdfStatus !== "ready") {
      return res
        .status(400)
        .json({ message: "Document Not process, Please wait it." });
    }

    // 1) Query-ah embedding-ah convert pannurom
    const queryVector = await embedQuery(question);
    console.log("queryVector", queryVector);

    //return

    console.log("Before similaritySearch");

    // 2) Atlas Vector Search - top matching chunks fetch pannurom
    const matches = await similaritySearch({
      documentId,
      queryVector,
      topK: 5,
    }); 

    console.log("matches===", queryVector);
    console.log("After similaritySearch");
    // return;

    const contextChunks = matches.map((m) => m.text);
    console.log("contextChunks===", contextChunks);

    // 3) Groq LLM-kku context + question anuppi answer generate pannurom
    const answer = await generateAnswer(question, contextChunks);
    console.log("answer===", answer);

    // 4) History-la save pannurom (Dashboard History panel-ku)
    const historyEntry = await ChatHistory.create({
      user: req.userId,
      document: documentId,
      question,
      answer,
      sourceChunkIds: matches.map((m) => String(m._id)),
    });

    res.status(200).json({ answer, history: historyEntry });
  } catch (error) { 
    console.log("chat with err", error)
    res
      .status(500)
      .json({ message: "Now would not Chat ", error: error.message });
  }
};

// GET /api/chat/:documentId/history
exports.getChatHistory = async (req, res) => {
  try {
    const history = await ChatHistory.find({
      document: req.params.documentId,
      user: req.userId,
    }).sort({ createdAt: 1 });

    res.status(200).json({ history });
  } catch (error) {
    res
      .status(500)
      .json({ message: "History fetch panna mudiyala.", error: error.message });
  }
};

// GET /api/chat/history/all - dashboard-oda "recent activity" section-ku
exports.getAllHistory = async (req, res) => {
  try {
    const history = await ChatHistory.find({ user: req.userId })
      .populate("document", "originalName")
      .sort({ createdAt: -1 })
      .limit(20); 
      console.log("history", history)  


    res.status(200).json({ history });
  } catch (error) {
    res
      .status(500)
      .json({ message: "History fetch panna mudiyala.", error: error.message });
  }
}; 
// crud operation


