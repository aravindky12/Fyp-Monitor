const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  role: String,   // student, faculty, hod

  otp: String,
isVerified: {
  type: Boolean,
  default: false
},
resetOtp: String,
resetOtpExpires: Date,
otpExpires: Date


});


module.exports = mongoose.model("User", userSchema);
