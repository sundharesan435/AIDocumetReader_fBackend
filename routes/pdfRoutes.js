// routes/pdfRoutes.js
const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");
const {
  uploadAndProcess,
  listDocuments,
  deleteDocument,
} = require("../controllers/pdfController");

// Ella routes-um login pannirukanum (protect middleware)
router.post("/upload", protect, upload.single("pdf"), uploadAndProcess);
router.get("/get-documents", protect, listDocuments);
router.delete("/documents/:id", protect, deleteDocument);

module.exports = router;
