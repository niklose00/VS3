require('dotenv').config();
const express = require('express');
const { connectMongo } = require('./mongo');
const routes = require('./routes');

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/', routes);

// Globaler Error Handler
app.use((err, req, res, next) => {
  console.error('❌ Unhandled error:', err);
  res.status(500).json({
    ok: false,
    error: 'Internal server error'
  });
});

// 404 Handler
app.use('*', (req, res) => {
  res.status(404).json({
    ok: false,
    error: 'Route not found'
  });
});

// Server starten
async function startServer() {
  try {
    // MongoDB Verbindung aufbauen
    await connectMongo();
    
    // Express Server starten
    app.listen(port, () => {
      console.log('🚀 Server running on:', `http://localhost:${port}`);
      console.log('📊 Health check:', `http://localhost:${port}/health`);
      console.log('💡 Example usage:');
      console.log(`   POST http://localhost:${port}/items/42/like?mode=fast`);
      console.log(`   GET  http://localhost:${port}/items/42/likes?mode=safe`);
    });
    
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n⏹️  Shutting down server...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n⏹️  Shutting down server...');
  process.exit(0);
});

// Server starten
startServer();