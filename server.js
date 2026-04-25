import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import connectDB from './Config/db.js';
import bannerRoutes from './routes/bannerroutes.js';
import experienceRoutes from './routes/experienceroutes.js';
import bestSellingRoutes from './routes/BestSellingRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import adminUserRoutes from './routes/adminUserRoutes.js';
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import itemRoutes from './routes/itemRoutes.js';
import razorpayWebhookRoutes from './routes/razorpayWebhook.js'; // ✅ NEW: Import webhook routes

// Load environment variables
dotenv.config();

// ES6 __dirname alternative
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Connect to MongoDB
connectDB();

// Simple CORS configuration - allow only your domain
app.use(cors({
  origin: ['http://localhost:5173', 'https://slbbsweets.com'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  optionsSuccessStatus: 204
}));

// ✅ IMPORTANT: Webhook route MUST come BEFORE express.json() middleware
// This is because Razorpay webhook needs raw body for signature verification
app.use('/api/razorpay', razorpayWebhookRoutes);

// Body parsing middleware (comes AFTER webhook route)
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Serve static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/auth', authRoutes);
app.use('/banners', bannerRoutes);
app.use('/experiences', experienceRoutes);
app.use('/bestselling', bestSellingRoutes);                 
app.use('/orders', orderRoutes);
app.use('/adminusers', adminUserRoutes);
app.use('/products', productRoutes);
app.use('/cart', cartRoutes);
app.use('/payment', paymentRoutes);
app.use('/items', itemRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.url}`
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    error: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

const PORT = process.env.PORT || 3020;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🌐 CORS configured for: https://slbbsweets.com`);
  console.log(`🔔 Razorpay Webhook listening at: /api/razorpay/webhook`);
});