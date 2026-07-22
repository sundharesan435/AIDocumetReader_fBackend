// routes/authRoutes.js
const express = require("express");
const router = express.Router();
 
const authController = require("../controllers/authController")
router.post("/register", authController.register);
router.post("/login", authController.login); 

router.post("/postdata", authController.postData)   
router.get("/users", authController.getData); 
router.put("/users/:id", authController.updateUser);      
router.delete("/users/:id", authController.deleteUser)
router.get("/singleUser/:id", authController.getSingleUser)
module.exports = router;
