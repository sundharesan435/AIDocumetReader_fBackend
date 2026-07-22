// middleware/uploadMiddleware.js
// ---------------------------------------------
// Multer use panni PDF file-ah disk-la (uploads/ folder) store pannurom.
// PDF mattum thaan allow pannanum-nu filter vekkurom.
// ---------------------------------------------

const multer = require("multer");
const path = require("path");
const fs = require("fs");

const uploadDir = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${file.originalname.replace(/\s+/g, "_")}`;
    cb(null, uniqueName);
  },
});

// const fileFilter = (req, file, cb) => {
//   if (file.mimetype === "application/pdf") {
//     cb(null, true);
//   } else {
//     cb(new Error("PDF file mattum thaan upload panna mudiyum."), false);
//   }
// }; 
const allowedMimeTypes = [
  "application/pdf",
  "image/jpeg",
  "image/jpg",
  "image/png",
];

const fileFilter = (req, file, cb) => {
  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new Error(
        "Only PDF, JPG, JPEG and PNG files are allowed."
      ),
      false
    );
  }
};


const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: (process.env.MAX_FILE_SIZE_MB || 20) * 1024 * 1024 },
});

module.exports = upload;
