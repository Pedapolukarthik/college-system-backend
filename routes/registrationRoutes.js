import express from 'express';
import {
  registerForEvent,
  cancelRegistration,
  getMyRegistrations,
  getAllRegistrations,
  getAdminStats,
} from '../controllers/registrationController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .post(protect, registerForEvent)
  .get(protect, admin, getAllRegistrations);

router.get('/stats', protect, admin, getAdminStats);
router.get('/my', protect, getMyRegistrations);
router.delete('/event/:eventId', protect, cancelRegistration);

export default router;
