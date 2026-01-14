// routes/paymentRoutes.js
import express from 'express';
import {
  createRazorpayOrder,
  verifyRazorpayPayment,
  getRazorpayKey,
} from '../controllers/paymentController.js';

const router = express.Router();

// @route   POST /api/payment/create-order
// @desc    Create Razorpay order
// @access  Public
router.post('/create-order', createRazorpayOrder);

// @route   POST /api/payment/verify
// @desc    Verify Razorpay payment
// @access  Public
router.post('/verify', verifyRazorpayPayment);

// @route   GET /api/payment/key
// @desc    Get Razorpay key
// @access  Public
router.get('/key', getRazorpayKey);

export default router;