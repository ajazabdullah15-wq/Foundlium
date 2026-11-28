const { verifyToken } = require('../utils/tokenUtils');

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authentication token is missing' });
  }

  const token = header.slice(7).trim();
  try {
    const decoded = verifyToken(token);
    req.user = {
      id: decoded.id,
      name: decoded.name,
      email: decoded.email,
      role: decoded.role
    };
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired authentication token' });
  }
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin privileges required' });
  }
  return next();
}

module.exports = { requireAuth, requireAdmin };
