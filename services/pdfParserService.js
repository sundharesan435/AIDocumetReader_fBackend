// services/pdfParserService.js
// ---------------------------------------------
// STEP 1: PDF Parsing
// "pdf-parse" library use panni, normal text-based PDF-la irundhu
// text-ah direct-a extract pannurom (fast, cheap).
//
// Ana scanned PDF (image mattum irukura PDF) na, pdf-parse text kudukama
// irukum / very less text kudukum. Adha detect panni OCR-ku pass pannuvom.
// ---------------------------------------------

const fs = require("fs");
const pdfParse = require("pdf-parse");

/**
 * PDF file-la irundhu raw text + metadata extract pannum.
 * @param {string} filePath - uploaded PDF file path
 * @returns {Promise<{text: string, pageCount: number, isScanned: boolean}>}
 */
async function parsePdf(filePath) {
  const dataBuffer = fs.readFileSync(filePath);
  const parsed = await pdfParse(dataBuffer);

  const text = (parsed.text || "").trim(); 
  
  const pageCount = parsed.numpages || 0;

  // Heuristic: per-page text density romba kammiya irundha,
  // adhu scanned/image PDF-nu assume pannalam -> OCR fallback thevai
  const avgTextPerPage = pageCount > 0 ? text.length / pageCount : text.length;
  const isScanned = avgTextPerPage < 20; // threshold - tune panna mudiyum

  return { text, pageCount, isScanned };
}

module.exports = { parsePdf };
