// routes/razorpayWebhook.js
import express from 'express';
import crypto from 'crypto';
import { RAZORPAY_WEBHOOK_SECRET } from '../Config/razorpayConfig.js';
import Order from '../models/Order.js'; // Adjust path if needed

const router = express.Router();

// Webhook endpoint - IMPORTANT: Must use raw body
router.post(
  '/webhook',
  express.raw({ type: 'application/json' }),
  async (req, res) => {
    try {
      // Get signature from header
      const signature = req.headers['x-razorpay-signature'];

      if (!signature) {
        console.error('No signature found in webhook request');
        return res.status(400).json({ error: 'No signature found' });
      }

      // Verify webhook signature
      const expectedSignature = crypto
        .createHmac('sha256', RAZORPAY_WEBHOOK_SECRET)
        .update(req.body)
        .digest('hex');

      // Compare signatures
      if (signature !== expectedSignature) {
        console.error('Invalid webhook signature');
        return res.status(400).json({ error: 'Invalid signature' });
      }

      // Parse the event
      const event = JSON.parse(req.body.toString());
      
      console.log('Webhook Event Received:', event.event);
      console.log('Payment ID:', event.payload?.payment?.entity?.id);

      // Handle different events
      switch (event.event) {
        case 'payment.captured':
          await handlePaymentCaptured(event.payload.payment.entity);
          break;

        case 'payment.failed':
          await handlePaymentFailed(event.payload.payment.entity);
          break;

        case 'payment.authorized':
          await handlePaymentAuthorized(event.payload.payment.entity);
          break;

        case 'order.paid':
          await handleOrderPaid(event.payload.order.entity);
          break;

        default:
          console.log('Unhandled event type:', event.event);
      }

      // Always respond with 200 OK
      res.status(200).json({ status: 'ok' });
    } catch (error) {
      console.error('Webhook processing error:', error);
      res.status(500).json({ error: 'Webhook processing failed' });
    }
  }
);

// Handler for payment captured event
async function handlePaymentCaptured(payment) {
  try {
    console.log('Processing payment.captured event');
    
    const orderId = payment.order_id;
    const paymentId = payment.id;
    const amount = payment.amount / 100; // Convert paise to rupees

    // Update order in database
    const order = await Order.findOneAndUpdate(
      { razorpayOrderId: orderId },
      {
        $set: {
          paymentStatus: 'Paid',
          razorpayPaymentId: paymentId,
          status: 'Processing'
        },
        $push: {
          statusHistory: {
            status: 'Processing',
            updatedAt: new Date(),
            updatedBy: 'Razorpay Webhook'
          }
        }
      },
      { new: true }
    );

    if (order) {
      console.log(`Order ${orderId} payment captured successfully`);
      console.log(`Payment ID: ${paymentId}, Amount: ₹${amount}`);
      // TODO: Send confirmation email to customer
      // TODO: Send notification to admin
      // TODO: Update inventory if needed
    } else {
      console.error(`Order not found for Razorpay Order ID: ${orderId}`);
    }
  } catch (error) {
    console.error('Error in handlePaymentCaptured:', error);
  }
}

// Handler for payment failed event
async function handlePaymentFailed(payment) {
  try {
    console.log('Processing payment.failed event');
    
    const orderId = payment.order_id;
    const paymentId = payment.id;

    // Update order status to failed
    const order = await Order.findOneAndUpdate(
      { razorpayOrderId: orderId },
      {
        $set: {
          paymentStatus: 'Failed',
          razorpayPaymentId: paymentId,
          status: 'Cancelled',
          notes: `Payment failed: ${payment.error_description || 'Unknown error'}`
        },
        $push: {
          statusHistory: {
            status: 'Cancelled',
            updatedAt: new Date(),
            updatedBy: 'Razorpay Webhook - Payment Failed'
          }
        }
      },
      { new: true }
    );

    if (order) {
      console.log(`Order ${orderId} marked as failed`);
      console.log(`Error: ${payment.error_description}`);
      // TODO: Send payment failure notification to customer
    } else {
      console.error(`Order not found for Razorpay Order ID: ${orderId}`);
    }
  } catch (error) {
    console.error('Error in handlePaymentFailed:', error);
  }
}

// Handler for payment authorized event
async function handlePaymentAuthorized(payment) {
  try {
    console.log('Processing payment.authorized event');
    
    const orderId = payment.order_id;
    const paymentId = payment.id;

    // Update order - payment authorized but not captured yet
    await Order.findOneAndUpdate(
      { razorpayOrderId: orderId },
      {
        $set: {
          paymentStatus: 'Pending',
          razorpayPaymentId: paymentId,
          notes: 'Payment authorized, waiting for capture'
        }
      }
    );

    console.log(`Payment ${paymentId} authorized for order ${orderId}`);
  } catch (error) {
    console.error('Error in handlePaymentAuthorized:', error);
  }
}

// Handler for order paid event
async function handleOrderPaid(order) {
  try {
    console.log('Processing order.paid event');
    console.log(`Order ${order.id} has been paid`);
    
    // Additional handling if needed
    await Order.findOneAndUpdate(
      { razorpayOrderId: order.id },
      {
        $set: {
          paymentStatus: 'Paid'
        }
      }
    );
  } catch (error) {
    console.error('Error in handleOrderPaid:', error);
  }
}

export default router;