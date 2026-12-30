// Part 12, endpoints 26-28.
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import { authenticate } from '../middleware/auth.js';
import { signUp, signIn, getMe } from '../controllers/authController.js';

const router = express.Router();

const signInLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 នាទី
  limit: 10,
  skipSuccessfulRequests: true, // រាប់តែលើកដែលខុស
  message: { success: false, error: 'Too many tries. Try again later' },
});

router.post('/sign-up', signUp); // 26
router.post('/sign-in', signInLimiter, signIn); // 27
router.get('/me', authenticate, getMe); // 28

export default router;
