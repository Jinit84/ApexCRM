import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { logger } from './middleware/logger.js';
import { errorHandler } from './middleware/errorHandler.js';
import leadRoutes from './routes/leadRoutes.js';
import authRoutes from './routes/authRoutes.js';
import { initializeRepository } from './repositories/leadRepository.js';
import { initializeUserRepository } from './repositories/userRepository.js';

// Load Environment Configuration
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Setup Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(logger);

// Database Connection & Repository Initializer
const startServer = async () => {
  const mongoUri = process.env.MONGODB_URI;
  let mongoConnected = false;

  if (mongoUri) {
    try {
      mongoose.set('strictQuery', false);

      await mongoose.connect(mongoUri, {
        serverSelectionTimeoutMS: 5000
      });

      console.log('[DB][MongoDB] Connected successfully');
      mongoConnected = true;
    } catch (error) {
      console.error('[DB][MongoDB] Connection failed:', error.message);
    }
  }

  // Initialize repositories (MongoDB or fallback)
  await initializeRepository(mongoConnected ? mongoUri : null);
  await initializeUserRepository(mongoConnected ? mongoUri : null);

  // Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/leads', leadRoutes);

  // Health check
  app.get('/health', (req, res) => {
    res.status(200).json({
      status: 'OK',
      database: mongoConnected ? 'MongoDB' : 'Local JSON File',
      timestamp: new Date()
    });
  });

  // 404 handler
  app.use((req, res, next) => {
    const error = new Error(`Not Found - ${req.originalUrl}`);
    error.statusCode = 404;
    next(error);
  });

  // Error handler
  app.use(errorHandler);

  // Start server
  app.listen(PORT, () => {
    console.log(`[SERVER] Started on port ${PORT}`);
    console.log(`[SERVER] Listening on http://localhost:${PORT}`);
  });
};

startServer().catch(err => {
  console.error('[SERVER] Fatal startup error:', err);
  process.exit(1);
});