const asyncHandler = require("express-async-handler");
const User = require("../models/User");
const jwt = require("jsonwebtoken");
const { jwtSecret } = require("../config/env");

const auth = asyncHandler(async (req, res, next) => {
  const token = req.header("Authorization")?.split(" ")[1];
  if (!token) {
    res.status(401);
    throw new Error("No token, authorization denied");
  }

  let decoded;
  try {
    decoded = jwt.verify(token, jwtSecret);
  } catch {
    res.status(401);
    throw new Error("Invalid or expired token");
  }

  const user = await User.findById(decoded._id).select("-password");

  if (!user) {
    res.status(401);
    throw new Error("User not found");
  }

  req.user = user;

  next();
});

module.exports = auth;