// services/ocrService.js
// ---------------------------------------------
// STEP 2: OCR (Optical Character Recognition)
//
// NOTE: "pdf-poppler" npm package Linux-la properly support pannala (unmaintained,
// path/binary issues). Adhunala andha wrapper avoid panni, Linux-oda "poppler-utils"
// system package-la varura "pdftoppm" CLI tool-ah direct-a child_process use panni
// call pannurom. Idhu than production Linux servers-la (Ubuntu/Debian) standard,
// reliable approach.
//
// Scanned PDF (image based) na:
//   1) pdftoppm command use panni, ovvoru PDF page-ah PNG image-ah convert pannurom
//   2) Tesseract.js OCR run panni, andha image-la irundhu text extract pannurom
// ---------------------------------------------

const path = require("path");
const fs = require("fs");
const os = require("os");
const { execFile } = require("child_process");
const { promisify } = require("util");
const { createWorker } = require("tesseract.js");

const execFileAsync = promisify(execFile);

/**
 * System-la "pdftoppm" binary install pannirukka-nu check pannum.
 * (Setup step la oru clear error message kudukurathukku helpful.)
 */
async function ensurePdftoppmAvailable() {
  try {
    await execFileAsync("pdftoppm", ["-v"]);
  } catch (error) {
    throw new Error(
      "pdftoppm command Not found. Terminal 'apt-get install poppler-utils' run and then install for (Linux/Ubuntu)."
    );
  }
}

/**
 * pdftoppm CLI use panni, PDF-oda ella pages-ayum PNG images-ah convert pannum.
 * @param {string} filePath - PDF file path
 * @param {string} outDir - images save panna temp folder
 * @returns {Promise<string[]>} - sorted-a irukura image file paths
 */
async function convertPdfToImages(filePath, outDir) {
  const outPrefix = path.join(outDir, "page");

  // pdftoppm -png input.pdf output_prefix
  // Idhu "output_prefix-1.png", "output_prefix-2.png" ... maadhiri files generate pannum
  await execFileAsync("pdftoppm", ["-png", "-r", "200", filePath, outPrefix]);

  const imageFiles = fs
    .readdirSync(outDir)
    .filter((f) => f.endsWith(".png"))
    .sort((a, b) => {
      // Page number padi correct order-la sort pannurom (page-1, page-2, ... page-10)
      const numA = parseInt(a.match(/(\d+)\.png$/)?.[1] || "0", 10);
      const numB = parseInt(b.match(/(\d+)\.png$/)?.[1] || "0", 10);
      return numA - numB;
    })
    .map((f) => path.join(outDir, f));

  return imageFiles;  
}

/**
 * Scanned PDF-ah image pages-ah convert panni, OCR run panni text return pannum.
 * @param {string} filePath - scanned PDF file path
 * @returns {Promise<string>} - OCR extract panna full text
 */
async function extractTextWithOCR(filePath) {
  await ensurePdftoppmAvailable();

  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "ocr-"));

  try {
    // Step A: PDF pages -> PNG images (pdftoppm CLI)
    const imageFiles = await convertPdfToImages(filePath, tempDir);

    if (imageFiles.length === 0) {
      throw new Error("PDF would not convert.");
    }

    // Step B: Tesseract worker create panni, ovvoru image-ilayum OCR run pannurom
    const worker = await createWorker("eng");
    let fullText = "";

    for (const imagePath of imageFiles) {
      const {
        data: { text },
      } = await worker.recognize(imagePath);
      fullText += text + "\n\n";
    }

    await worker.terminate();

    return fullText.trim();
  } finally {
    // Temp images clean up pannurom (success ayinalum, error vandhalum)
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

module.exports = { extractTextWithOCR };
