const bcrypt = require('bcryptjs');
const { getModels } = require('../models/registry');
const { signToken } = require('../utils/tokenUtils');
const { isValidEmail, sanitizeText } = require('../utils/validationUtils');

class AuthService {
  constructor(userModel = null) {
    this._userModel = userModel;
  }

  get User() {
    return this._userModel || getModels().User;
  }

  async register({ name, email, password }) {
    const cleanName = sanitizeText(name, 80);
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

    if (cleanName.length < 2) {
      const err = new Error('Name must be at least 2 characters');
      err.statusCode = 400;
      throw err;
    }
    if (!isValidEmail(cleanEmail)) {
      const err = new Error('Please enter a valid email address');
      err.statusCode = 400;
      throw err;
    }
    if (typeof password !== 'string' || password.length < 6) {
      const err = new Error('Password must be at least 6 characters long');
      err.statusCode = 400;
      throw err;
    }

    const existing = await this.User.findOne({ email: cleanEmail });
    if (existing) {
      const err = new Error('An account with this email already exists');
      err.statusCode = 409;
      throw err;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await this.User.create({
      name: cleanName,
      email: cleanEmail,
      passwordHash,
      role: 'member'
    });

    const safeUser = user.toSafeJSON();
    const token = signToken(safeUser);
    return { user: safeUser, token };
  }

  async login({ email, password }) {
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    if (!cleanEmail || !password) {
      const err = new Error('Email and password are required');
      err.statusCode = 400;
      throw err;
    }

    const user = await this.User.findOne({ email: cleanEmail });
    if (!user) {
      const err = new Error('Invalid email or password');
      err.statusCode = 401;
      throw err;
    }

    const matched = await bcrypt.compare(password, user.passwordHash);
    if (!matched) {
      const err = new Error('Invalid email or password');
      err.statusCode = 401;
      throw err;
    }

    const safeUser = user.toSafeJSON();
    const token = signToken(safeUser);
    return { user: safeUser, token };
  }
}

module.exports = { AuthService, authService: new AuthService() };
