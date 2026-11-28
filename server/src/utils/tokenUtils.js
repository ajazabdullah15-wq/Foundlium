const jwt = require('jsonwebtoken');

const DEFAULT_SECRET = 'foundlium_dev_jwt_secret_key';

function getSecret() {
  return process.env.JWT_SECRET || DEFAULT_SECRET;
}

function signToken(payload, expiresIn = '7d') {
  return jwt.sign(payload, getSecret(), { expiresIn });
}

function verifyToken(token) {
  return jwt.verify(token, getSecret());
}

module.exports = { signToken, verifyToken };
