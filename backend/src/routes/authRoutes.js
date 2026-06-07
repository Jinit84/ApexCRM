import express from 'express';
import { 
  register, 
  login, 
  logout, 
  getMe 
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public auth endpoints
router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);

// Protected session validation endpoint
router.get('/me', protect, getMe);

export default router;
