const router = require("express").Router();

const { register, login } = require("../controllers/authController");
const { validateCreateUser } = require("../middlewares/validate");

//Register route
router.post("/register", validateCreateUser, register);

//login route
router.post("/login", login);

module.exports = router;
