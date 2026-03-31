const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // 1. Get user and exclude password
      req.user = await User.findById(decoded.id).select('-password');

      // 2. Check if user still exists
      if (!req.user) {
        return res.status(401).json({ message: 'The user belonging to this token no longer exists.' });
      }

      // 3. (Optional) Check if verified (based on your registration flow)
      // if (!req.user.isVerified) {
      //   return res.status(403).json({ message: 'Please verify your email first.' });
      // }

      return next();
    } catch (error) {
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
};

const restrictTo = (...roles) => {
  return (req, res, next) => {
    // Check if user exists (protect must be called before this)
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ 
        message: 'You do not have permission to perform this action' 
      });
    }
    next();
  };
};

module.exports = { protect, restrictTo };