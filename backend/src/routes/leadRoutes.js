import express from 'express';
import { 
  createLead, 
  getAllLeads, 
  getLeadById, 
  updateLead, 
  deleteLead, 
  getLeadStats 
} from '../controllers/leadController.js';
import { validateLead } from '../middleware/validation.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Protect all routes below this middleware
router.use(protect);

// Define stats endpoint FIRST so it doesn't collide with GET /api/leads/:id
router.get('/stats', getLeadStats);

// Base Lead Collection endpoints
router.route('/')
  .get(getAllLeads)
  .post(validateLead, createLead);

// Lead Document endpoints
router.route('/:id')
  .get(getLeadById)
  .put(validateLead, updateLead)
  .delete(deleteLead);

export default router;
