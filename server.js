require("dotenv").config();

const express = require("express") 
const cors = require("cors")
const authRoutes = require("./routes/authRoutes"); 

const connectdb = require("./config/db")
 
const app = express();    
connectdb(); 

app.use(cors()); 
app.use(express.json()); 
app.use("/api/auth", authRoutes) 

const port=8000   


app.listen(port ,() => {
   console.log(`port is listen ${port}`)
})

// // server.js
// // ---------------------------------------------
// // AI PDF Intelligence Platform - Backend Entry Point
// //
// // Full Pipeline:
// // React -> Node.js -> Upload PDF -> PDF Parsing -> OCR -> Chunking ->
// // Embedding -> MongoDB Atlas Vector Search -> LangChain.js -> Groq -> AI Chat -> Summary
// // ---------------------------------------------

// require("dotenv").config();
// const express = require("express");
// const cors = require("cors");
// const connectDB = require("./config/db");
// const errorHandler = require("./utils/errorHandler");
// const path = require("path");
 
// const authRoutes = require("./routes/authRoutes");
// const pdfRoutes = require("./routes/pdfRoutes");
// const chatRoutes = require("./routes/chatRoutes");
// const jwt = require("jsonwebtoken") 

// const app = express();

// // ---- Middlewares ----
// app.use(cors());
// app.use(express.json());
// app.use(express.urlencoded({ extended: true })); 
// const userid = "Dfgfdgfgfgfg" 

// // const token = jwt.sign(

// //     {
// //         id: userid
// //     },

// //     process.env.JWT_SECRET,

// //     {
// //         expiresIn: "7d"
// //     }

// // ); 
// // console.log("token", token)  
// const token = jwt.sign(
//   {
//     id: userid 
//   }, 
//   process.env.JWT_SECRET,  
//   {
//     expiresIn : "10d"
//   }
// ) 
// console.log("token", token) 
  



// // ---- DB Connect ----
// connectDB();
// app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// // ---- Routes ----
// app.get("/", (req, res) => {
//   res.send("📄 AI PDF Intelligence Platform API running...");
// });

// app.use("/api/auth", authRoutes);
// app.use("/api/pdf", pdfRoutes);
// app.use("/api/chat", chatRoutes);

// // ---- Global Error Handler (last middleware) ----
// app.use(errorHandler);

// const PORT = process.env.PORT;
// app.listen(PORT, () => {
//   console.log(`🚀 Server running on http://localhost:${PORT}`);
// });
