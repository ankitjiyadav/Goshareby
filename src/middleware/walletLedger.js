// middlewares/authMiddleware.js
const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
  // debug: print headers so you can see what Postman sent
  console.log('>>> Incoming headers:', req.headers);

  const authHeader = req.headers['authorization']; // node converts header keys to lowercase
  if (!authHeader) {
    return res.status(401).json({ error: 'Access denied. Token missing.' });
  }

  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Access denied. Token malformed.' });
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    return res.status(401).json({ error: 'Access denied. Token missing.' });
  }

  const secret = process.env.JWT_SECRET || 'your_secret_key';
  try {
    const decoded = jwt.verify(token, secret);
    // attach decoded payload for controller use
    req.user = decoded;
    next();
  } catch (err) {
    console.error('Token verification error:', err);
    return res.status(403).json({ error: 'Invalid token' });
  }
};
