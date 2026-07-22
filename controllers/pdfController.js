// controllers/pdfController.js
// ---------------------------------------------
// Idhu than main PIPELINE orchestrator:
// Upload -> Parse -> OCR (if needed) -> Chunk -> Embed -> Store in Atlas -> Summary
// ---------------------------------------------

const fs = require("fs");
const Document = require("../models/Document");
const { parsePdf } = require("../services/pdfParserService");
const { extractTextWithOCR } = require("../services/ocrService");
const { chunkText } = require("../services/chunkingService");
const { embedChunks } = require("../services/embeddingService");
const { storeChunks } = require("../services/vectorSearchService");
const { generateSummary } = require("../services/groqService");

// POST /api/pdf/upload  (multipart/form-data, field name: "pdf") 
exports.uploadAndProcess = async (req, res) => {
  let documentRecord;
 
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Please Insert the pdf file." });
    }
 
    // 1) Document record create panni "uploaded" status-la vekkurom
    documentRecord = await Document.create({
      user: req.userId,
      fileName: req.file.filename,
      originalName: req.file.originalname,
      filePath: req.file.path,
      fileSizeKB: Math.round(req.file.size / 1024),
      status: "uploaded",
    });
 
    // 2) PDF Parsing
    documentRecord.pdfStatus = "parsing";
    await documentRecord.save();
 
    let { text, pageCount, isScanned } = await parsePdf(req.file.path);
 
    documentRecord.pageCount = pageCount;
    documentRecord.isScanned = isScanned;
    documentRecord.pdfStatus = "chunking";
    await documentRecord.save();
 
    // 3) OCR fallback - scanned PDF na, image -> text OCR pannurom
    if (isScanned) {
      documentRecord.pdfStatus = "ocrcheck";
      await documentRecord.save();
      text = await extractTextWithOCR(req.file.path);
    }
 
    if (!text || text.length < 10) {
      throw new Error("PDF-la irundhu text extract panna mudiyala.");
    }
 
    // 4) Chunking
    const chunks = await chunkText(text);
    if (!chunks.length) {
      throw new Error("PDF text-ah chunks-ah split panna mudiyala.");
    }
 
    // 5) Embedding
    documentRecord.pdfStatus = "embedding";
    await documentRecord.save();
 
    const vectors = await embedChunks(chunks);
 
    // 6) MongoDB Atlas Vector Search-la store pannurom
    await storeChunks({
      documentId: documentRecord._id.toString(),
      userId: req.userId,
      chunks,
      vectors,
    });
 
    // 7) Quick summary generate panni saved pannurom (dashboard preview-ku)
    const summary = await generateSummary(text);
 
    // 8) Pipeline complete - status um pdfStatus um "ready" ah maathurom.
    // chatController.js `document.status !== "ready"` nu check pannudhu,
    // adhunala INDHA line miss aaganum - illana chat epovume block aagum.
    documentRecord.chunkCount = chunks.length;
    documentRecord.summary = summary;
    // documentRecord.status = "ready";
    documentRecord.pdfStatus = "ready";
    await documentRecord.save();
 
    // Pipeline FULL-ah complete aana apparam mattum - ஒரே ஒரு response
    return res.status(201).json({
      status: true,
      message: "PDF process completed! Now start the chat.",
      document: documentRecord,
    });
  } catch (error) {
    console.log("uploadAndProcess error", error);
    if (documentRecord) {
      documentRecord.status = "failed";
      documentRecord.pdfStatus = "failed";
      documentRecord.errorMessage = error.message;
      await documentRecord.save();
    }
    return res
      .status(500)
      .json({ message: "PDF Not process.", error: error.message });
  }
};
  

// exports.uploadAndProcess = async (req, res) => {
//   let documentRecord;

//   try {
//     if (!req.file) {
//       return res.status(400).json({ message: "Please Insert the pdf file." });
//     }

//     // 1) Document record create panni "uploaded" status-la vekkurom
//     documentRecord = await Document.create({
//       user: req.userId,
//       fileName: req.file.filename,
//       originalName: req.file.originalname,
//       filePath: req.file.path,
//       fileSizeKB: Math.round(req.file.size / 1024),
//       status: "uploaded",
//     });

//     // 2) PDF Parsing
//     documentRecord.pdfStatus = "parsing";
//     const documentsave = await documentRecord.save(); 
//     console.log("documentsave", documentsave)
    
    
//     let { text, pageCount, isScanned } = await parsePdf(req.file.path); 
//     console.log("text", text)
//     console.log("pageCount", pageCount)
//     console.log("isScanned", isScanned)

//     documentRecord.pageCount = pageCount;
//     documentRecord.isScanned = isScanned;  
//     console.log("documentRecord", documentRecord)
//     documentRecord.pdfStatus = "chunking";
//     const documentchunkafter =  await documentRecord.save();  
//     console.log("documentchunkafter", documentchunkafter) 


//     // 3) OCR fallback - scanned PDF na, image -> text OCR pannurom
//     if (isScanned) {
//       text = await extractTextWithOCR(req.file.path);
//     }

//     if (!text || text.length < 10) {
//       throw new Error("PDF data would not extract.");
//     }

//     const chunks = await chunkText(text);
//     console.log("chunks", chunks) 

 

//     // 5) Embedding
//     documentRecord.pdfStatus = "embedding";
//     const chunkdatasave = await documentRecord.save(); 
//     console.log("chunkdatasave === ", chunkdatasave)  

//     res.status(201).json({ 
//       status:  true,
//       message: "PDF process completed! Now start the chat .",
//       document: documentRecord,
//     });   
//     return 

//     const vectors = await embedChunks(chunks);

//     // 6) MongoDB Atlas Vector Search-la store pannurom
//     await storeChunks({
//       documentId: documentRecord._id.toString(),
//       userId: req.userId,
//       chunks,
//       vectors,
//     });

//     // 7) Quick summary generate panni saved pannurom (dashboard preview-ku)
//     const summary = await generateSummary(text);

//     documentRecord.chunkCount = chunks.length;
//     documentRecord.summary = summary;
//     documentRecord.pdfStatus = "ready";
//     await documentRecord.save();

  
//   } catch (error) {
//     if (documentRecord) {
//       documentRecord.pdfStatus = "failed";
//       documentRecord.errorMessage = error.message;
//       await documentRecord.save();
//     }
//     res.status(500).json({ message: "PDF Not process .", error: error.message });
//   }
// }; 


// GET /api/pdf/documents  - login aana user oda ella documents-um list pannum


// listDocuments all
exports.listDocuments = async (req, res) => {
  try {
      const documents = await Document.find({ user: req.userId }).sort({ createdAt: -1 }); 
       // const documents = await Document.find().sort({ createdAt: -1 }); 

    console.log("document", documents); 

    res.status(200).json({ documents });
  } catch (error) {
    res.status(500).json({ message: "Documents fetch data.", error: error.message });
  }
};

// DELETE /api/pdf/documents/:id
exports.deleteDocument = async (req, res) => {
  try { 
    const doc = await Document.findOne({ _id: req.params.id, user: req.userId });
    if (!doc) return res.status(404).json({ message: "Document Not found." });

    if (fs.existsSync(doc.filePath)) fs.unlinkSync(doc.filePath);
    await doc.deleteOne();

    res.status(200).json({ message: "Document delete pannachu." });
  } catch (error) {
    res.status(500).json({ message: "Delete panna mudiyala.", error: error.message });
  }
};
