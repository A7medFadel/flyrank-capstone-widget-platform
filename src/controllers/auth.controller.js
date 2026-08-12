const {
  registerSchema,
  loginSchema,
} = require("../validators/auth.validator");

const authService = require("../services/auth.service");

async function register(req, res) {
  try {
    const data = registerSchema.parse(req.body);

    const result = await authService.register(data);

    res.status(201).json({
      message: "User registered successfully",
      data: result,
    });
  } catch (error) {
    if (error.name === "ZodError") {
      return res.status(400).json({
        error: "Invalid input",
        details: error.issues,
      });
    }

    const statusCode = error.statusCode || 500;

    res.status(statusCode).json({
      error: error.message,
    });
  }
}

async function login(req, res) {
  try {
    const data = loginSchema.parse(req.body);

    const result = await authService.login(data);

    res.json({
      message: "Login successful",
      data: result,
    });
  } catch (error) {
    if (error.name === "ZodError") {
      return res.status(400).json({
        error: "Invalid input",
        details: error.issues,
      });
    }

    const statusCode = error.statusCode || 500;

    res.status(statusCode).json({
      error: error.message,
    });
  }
}

module.exports = {
  register,
  login,
};