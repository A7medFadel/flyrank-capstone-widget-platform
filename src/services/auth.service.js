const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const authRepository = require("../repositories/auth.repository");

async function register({ name, email, password }) {
  const existingUser = authRepository.findUserByEmail(email);

  if (existingUser) {
    const error = new Error("Email already registered");
    error.statusCode = 409;
    throw error;
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const tenantId = authRepository.createTenant(name);

  const userId = authRepository.createUser(
    tenantId,
    email,
    passwordHash
  );

  return {
    userId,
    tenantId,
    email,
  };
}

async function login({ email, password }) {
  const user = authRepository.findUserByEmail(email);

  if (!user) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  const passwordMatches = await bcrypt.compare(
    password,
    user.password_hash
  );

  if (!passwordMatches) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  const token = jwt.sign(
    {
      userId: user.id,
      tenantId: user.tenant_id,
      email: user.email,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "1h",
    }
  );

  return {
    token,
  };
}

module.exports = {
  register,
  login,
};