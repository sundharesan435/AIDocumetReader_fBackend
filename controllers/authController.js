// controllers/authController.js
// ---------------------------------------------
// Register / Login logic. Success aana JWT token generate panni frontend-ku anuppurom.
// ---------------------------------------------

const jwt = require("jsonwebtoken");
const User = require("../models/User");
const CryptoJS = require("crypto-js");

const SECRET_KEY = process.env.SECRET_KEY || "my_super_secret_key";

const generateToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

// POST /api/auth/register
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    console.log("Request Body :", req.body);

    if (!name || !email || !password) {
      return res.json({
        message: "All fields are required.",
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.json({
        status: false,
        message: "Email already registered.",
      });
    }

    // Password AES Encrypt
    const encryptedPassword = CryptoJS.AES.encrypt(
      password,
      SECRET_KEY,
    ).toString();

    const user = await User.create({
      name,
      email,
      password: encryptedPassword,
    });

    //  const token = generateToken(user._id);

    return res.json({
      status: true,
      message: "Registration Success!",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server Error",
      error: error.message,
    });
  }
};

// exports.register = async (req, res) => {
//   try {
//     const { name, email, password } = req.body;
//     console.log("reqbody", req.body)

//     if (!name || !email || !password) {
//       return res.status(400).json({ message: "All fields requried." });
//     }

//     const existingUser = await User.findOne({ email });
//     if (existingUser) {
//       return res.status(400).json({ message: " email already register ." });
//     }

//     const user = await User.create({ name, email, password });
//     const token = generateToken(user._id);

//     res.status(201).json({
//       message: "Registration success!",
//       token,
//       user: { id: user._id, name: user.name, email: user.email },
//     });
//   } catch (error) {
//     res.status(500).json({ message: "Server error", error: error.message });
//   }
// };

// POST /api/auth/login

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log("Request Body :", req.body);
    // Validation

    if (!email || !password) {
      return res.json({
        status: false,
        message: "Email and Password are required.",
      });
    }
    // Check User
    const user = await User.findOne({ email });
    if (!user) {
      return res.json({
        status: false,
        message: "Email not found.",
      });
    }

    // AES Password Decrypt
    const bytes = CryptoJS.AES.decrypt(user.password, SECRET_KEY);
    console.log("bytes", bytes);

    const originalPassword = bytes.toString(CryptoJS.enc.Utf8);
    console.log("originalPassword", originalPassword);

    // Compare Password
    if (originalPassword !== password) {
      return res.json({
        status: false,
        message: "Incorrect password.",
      });
    }

    // Generate JWT Token
    const token = generateToken(user._id);
    console.log("token", token);

    return res.json({
      status: true,
      message: "Login Success!",
      JwtToken: token,
      user: {
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.log("loginerr", error);
    return res.json({
      message: "Server Error",
      error: error.message,
    });
  }
};

exports.postData = async (req, res) => {
  try {
    const data = req.body;
    console.log("data", data);
    const savedata = {
      name: data.name,
      email: data.email,
      password: data.password,
    };
    const UserSave = await User.create(savedata);
    console.log("UserSave", UserSave);
    return res.json({
      status: true,
      message: "User details saved ",
    });
  } catch (err) {
    return res.json({
      status: false,
      message: "created failed",
    });
  }
};

exports.getData = async (req, res) => {
  try {
    // .sort(-1) array-ல வேலை செய்யாது. Query object-ல .sort({field: -1}) தான் சரி
    // .select("-password") போட்டு password field-ஐ response-ல அனுப்பாம விடலாம் (security)
    const users = await User.find().sort({ createdAt: -1 }); 
    console.log("users", users)

    return res.json({
      status: true,
      data: users,
    });
  } catch (err) {
    console.log("getData error:", err);
    return res.json({
      status: false,
      message: "Failed to fetch data",
    });
  }
}; 
exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email } = req.body; // password-ஐ இங்க update பண்றது risky, தேவைன்னா தனி API வையுங்க

    const updatedUser = await User.findByIdAndUpdate(
      id,
      { name, email },
      { new: true, runValidators: true }
    ).select("-password");

    if (!updatedUser) {
      return res.json({ status: false, message: "User not found" });
    }

    return res.json({
      status: true,
      message: "User updated successfully",
      data: updatedUser,
    });
  } catch (err) {
    console.log("updateUser error:", err);
    return res.json({ status: false, message: "Update failed" });
  }
};
exports.getSingleUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id); 
    console.log("user", user) 
    

    if (!user) {
      return res.json({ status: false, message: "User not found" });
    }

    return res.json({ status: true, data: user });
  } catch (err) {
    console.log("getSingleUser error:", err);
    return res.json({ status: false, message: "Failed to fetch user" });
  }
};   

 
// ---------- DELETE USER ----------
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedUser = await User.findByIdAndDelete(id);

    if (!deletedUser) {
      return res.json({ status: false, message: "User not found" });
    }

    return res.json({
      status: true,
      message: "User deleted successfully",
    });
  } catch (err) {
    console.log("deleteUser error:", err);
    return res.json({ status: false, message: "Delete failed" });
  }
}; 
 


