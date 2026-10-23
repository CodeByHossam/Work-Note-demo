const asyncHandler = require("express-async-handler");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const bcrypt = require("bcrypt");
const { jwtSecret, jwtExpiresIn } = require("../config/env");

// @des: Register a new user
// @route: POST /api/auth/register
// @access: Public
const register = asyncHandler(async (req, res) => {
  const { name, password } = req.body;
  const email = String(req.body.email || "").trim().toLowerCase();

  if (!name || !email || !password) {
    res.status(400);
    throw new Error("Please add all fields");
  }
  //using collation to ignore case sensitive
  const existedUser = await User.findOne({ email })
    .collation({ locale: "en", strength: 2 })
    .exec();

  if (existedUser) {
    res.status(400);
    throw new Error("User already exists");
  }

  const user = await User.create({
    name,
    email,
    password,
    // Public registration always creates an employee. Only an admin can
    // create other admins through POST /api/user.
    role: "employee",
  });

  res.status(201).json({
    _id: user._id,
    name: user.name,
    email: user.email,
    isSuccess: true,
    message: `User ${user.name} created successfully`,
  });
});

// @des: Login a user
// @route: POST /api/auth/login
// @access: Public
const login = asyncHandler(async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const { password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error("Email and password are required");
  }

  const user = await User.findOne({ email });

  if (!user) {
    res.status(401);
    throw new Error("Invalid email or password");
  }

  const verfiedUser = await bcrypt.compare(password, user.password);

  if (!verfiedUser) {
    res.status(401);
    throw new Error("Invalid email or password");
  }

  const token = jwt.sign(
    { _id: user._id, role: user.role },
    jwtSecret,
    {
      expiresIn: jwtExpiresIn,
    },
  );

  res.status(200).json({
    _id: user._id,
    name: user.name,
    role: user.role,
    token,
  });
});

module.exports = { login, register };
