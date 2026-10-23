const User = require("../models/User");
const asyncHandler = require("express-async-handler");

// get all users
const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select("-password");

  res.status(200).json({
    isSuccess: true,
    data: users,
    message: "Users retrieved successfully",
  });
});

// get minimal users for assignment dropdown
const getUsersDropdown = asyncHandler(async (req, res) => {
  const users = await User.find().select("_id name role");

  res.status(200).json({
    isSuccess: true,
    data: users,
    message: "Users retrieved successfully",
  });
});

// get single user
const getSingleUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select("-password");

  if (!user) {
    return res.status(404).json({
      isSuccess: false,
      message: "User not found",
    });
  }

  res.status(200).json({
    isSuccess: true,
    data: user,
    message: "User retrieved successfully",
  });
});

// create user
const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({
      isSuccess: false,
      message: "Please provide all required fields",
    });
  }

  const newUser = await User.create({
    name,
    email,
    password,
    role,
  });

  const userResponse = newUser.toObject();
  delete userResponse.password;

  res.status(201).json({
    isSuccess: true,
    data: userResponse,
    message: "User created successfully",
  });
});

// update user
const updateUser = asyncHandler(async (req, res) => {
  const existingUser = await User.findById(req.params.id);

  if (!existingUser) {
    return res.status(404).json({
      isSuccess: false,
      message: "User not found",
    });
  }

  const { name, email, password, role } = req.body;

  if (name !== undefined) existingUser.name = name;
  if (email !== undefined) existingUser.email = email;
  if (role !== undefined) existingUser.role = role;
  // Assigning the plain password here lets the model's pre("save") hook hash
  // it. findByIdAndUpdate would bypass that hook and store it in plain text.
  if (password !== undefined) existingUser.password = password;

  await existingUser.save();

  const updatedUser = existingUser.toObject();
  delete updatedUser.password;

  res.status(200).json({
    isSuccess: true,
    data: updatedUser,
    message: "User updated successfully",
  });
});

// delete user
const deleteUser = asyncHandler(async (req, res) => {
  const deletedUser = await User.findByIdAndDelete(req.params.id);

  if (!deletedUser) {
    return res.status(404).json({
      isSuccess: false,
      message: "User not found",
    });
  }

  res.status(200).json({
    isSuccess: true,
    data: deletedUser,
    message: "User deleted successfully",
  });
});

module.exports = {
  getAllUsers,
  getUsersDropdown,
  getSingleUser,
  createUser,
  updateUser,
  deleteUser,
};
