// models/Document.js
// ---------------------------------------------
// Ovvoru upload panna PDF-oda metadata (name, size, status, page count etc.)
// indha model la track pannuvom. Dashboard-la "Documents" list
// ---------------------------------------------

const mongoose = require("mongoose");

const documentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    fileName: { type: String, required: true },
    originalName: { type: String, required: true },
    filePath: { type: String, required: true },
    fileSizeKB: { type: Number },
    pageCount: { type: Number, default: 0 },

    // OCR fallback use pannanuma nu decide panna flag
    isScanned: { type: Boolean, default: false },

    // Pipeline status: uploaded -> parsing -> chunking -> embedding -> ready -> failed
    pdfStatus: {
      type: String,
      enum: ["uploaded", "parsing", "ocrcheck", "chunking", "embedding", "ready", "failed"],
      default: "uploaded",
    },

    chunkCount: { type: Number, default: 0 },
    summary: { type: String, default: "" },
    errorMessage: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Document", documentSchema);
