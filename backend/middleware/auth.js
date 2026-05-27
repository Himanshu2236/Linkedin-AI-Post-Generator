const jwt  = require('jsonwebtoken');
const User = require('../models/User');

module.exports = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    console.log('=== AUTH MIDDLEWARE ===');
    console.log('URL:', req.url);
    console.log('Auth header exists:', !!authHeader);

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.log('ERROR: No bearer token');
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];
    console.log('Token first 30 chars:', token.substring(0, 30));
    console.log('JWT_SECRET exists:', !!process.env.JWT_SECRET);
    console.log('JWT_SECRET first 5 chars:', process.env.JWT_SECRET?.substring(0, 5));

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
      console.log('Token decoded OK — userId:', decoded.userId);
    } catch (jwtErr) {
      console.log('JWT ERROR:', jwtErr.name, jwtErr.message);
      if (jwtErr.name === 'TokenExpiredError') {
        return res.status(401).json({ error: 'Token expired. Please login again.' });
      }
      return res.status(401).json({ error: `Invalid token: ${jwtErr.message}` });
    }

    const user = await User.findById(decoded.userId);
    console.log('User found:', !!user);

    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    req.user = user;
    console.log('=== AUTH OK ===');
    next();

  } catch (err) {
    console.error('Auth middleware crash:', err.message);
    return res.status(401).json({ error: 'Authentication failed' });
  }
};