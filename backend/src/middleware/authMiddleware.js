import jwt from 'jsonwebtoken';
import getUserRepository from '../repositories/userRepository.js';

export const protect = async (req, res, next) => {
  let token;

  // Check authorization header
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer')) {
    token = authHeader.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, token missing'
    });
  }

  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      console.error('JWT_SECRET environment variable is missing.');
      return res.status(500).json({
        success: false,
        message: 'Internal server error: auth configuration missing'
      });
    }

    // Verify token
    const decoded = jwt.verify(token, secret);

    // Fetch user from repository
    const repo = getUserRepository();
    const user = await repo.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized, user not found'
      });
    }

    // Strip password from request context user object for safety
    const { password, ...safeUser } = user;

    // Ensure id and _id are string representations of the ObjectId
    const userIdStr = (safeUser._id || safeUser.id).toString();
    safeUser.id = userIdStr;
    safeUser._id = userIdStr;

    // Attach user to request object
    req.user = safeUser;
    next();
  } catch (error) {
    console.error('JWT Verification Error:', error.message);
    
    let message = 'Not authorized, invalid token';
    if (error.name === 'TokenExpiredError') {
      message = 'Session expired, please log in again';
    }

    return res.status(401).json({
      success: false,
      message
    });
  }
};

export default protect;
