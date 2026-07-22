// config/db.js
// ---------------------------------------------
// MongoDB Atlas connection setup.
// Atlas-oda connect pannitu, indha same cluster-la irukura
// Vector Search index-ah embeddings store/query panna use pannuvom.
// ---------------------------------------------

const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      dbName: process.env.MONGODB_DB_NAME || "pdf_intelligence",
    });
    console.log("✅ MongoDB connected");
  } catch (error) {
    console.error(`❌ MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
