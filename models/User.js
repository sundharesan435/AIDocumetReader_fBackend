// models/User.js
// ---------------------------------------------
// Login/Register-ku basic User schema.
// Password bcrypt use panni hash panni store pannuvom (plain text la vekka koodathu).
// ---------------------------------------------

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6 },
  },
  { timestamps: true }
);
 

// Save panna munnadi password-ah automatic-a hash pannum
// userSchema.pre("save", async function (next) {
//   if (!this.isModified("password")) return next();
//   const salt = await bcrypt.genSalt(10);
//   this.password = await bcrypt.hash(this.password, salt);
//   next();
// });

// // Login time-la entered password vs stored hash compare panna helper method
// userSchema.methods.comparePassword = function (candidatePassword) {
//   return bcrypt.compare(candidatePassword, this.password);
// };

  module.exports = mongoose.model("User", userSchema);
