import express from 'express';
import cors from 'cors';
import { config } from './config/env';
import { testDatabaseConnection } from './config/database';
import { testBlockchainConnection } from './config/blockchain';

// Import routes
import campaignRoutes from './routes/campaign.routes';
import donationRoutes from './routes/donation.routes';
import blockchainRoutes from './routes/blockchain.routes';

const app = express();

// Middleware
app.use(cors({ origin: config.corsOrigin }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running!',
    timestamp: new Date().toISOString(),
  });
});

// Test endpoint
app.get('/test', async (req, res) => {
  const dbConnected = await testDatabaseConnection();
  const blockchainConnected = await testBlockchainConnection();

  res.json({
    success: true,
    data: {
      database: dbConnected,
      blockchain: blockchainConnected,
    },
  });
});

// API Routes
app.use('/api/campaigns', campaignRoutes);
app.use('/api/donations', donationRoutes);
app.use('/api/blockchain', blockchainRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found',
  });
});

// Error handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('❌ Error:', err);
  res.status(500).json({
    success: false,
    error: err.message || 'Internal server error',
  });
});

// Start server
async function startServer() {
  try {
    console.log('🔍 Testing connections...\n');
    
    const dbConnected = await testDatabaseConnection();
    const blockchainConnected = await testBlockchainConnection();
    
    if (!dbConnected) {
      throw new Error('Database connection failed!');
    }
    
    if (!blockchainConnected) {
      throw new Error('Blockchain connection failed!');
    }
    
    console.log('\n✅ All connections successful!\n');
    
    app.listen(config.port, () => {
      console.log('🚀 Server running on port', config.port);
      console.log('📍 Environment:', config.nodeEnv);
      console.log('🌐 Health check:', `http://localhost:${config.port}/health`);
      console.log('🧪 Test endpoint:', `http://localhost:${config.port}/test`);
      console.log('\n📚 API Endpoints:');
      console.log('   POST   /api/campaigns');
      console.log('   GET    /api/campaigns');
      console.log('   GET    /api/campaigns/:id');
      console.log('   GET    /api/campaigns/blockchain/:blockchainId');
      console.log('   GET    /api/campaigns/creator/:address');
      console.log('   POST   /api/campaigns/:blockchainId/sync');
      console.log('\n   POST   /api/donations');
      console.log('   GET    /api/donations/campaign/:campaignId');
      console.log('   GET    /api/donations/donor/:address');
      console.log('   GET    /api/donations/total');
      console.log('\n   GET    /api/blockchain/campaign/:id');
      console.log('   GET    /api/blockchain/campaigns');
      console.log('   GET    /api/blockchain/donations/:campaignId');
      console.log('   GET    /api/blockchain/balance/:address');
      console.log('   POST   /api/blockchain/withdraw\n');
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();