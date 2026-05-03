const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static uploads folder
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check
app.get('/', (req, res) => {
  res.json({ message: '🍛 LankaEats API is running!', status: 'OK' });
});

// API Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/menu', require('./routes/menuRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/cart', require('./routes/cartRoutes'));
app.use('/api/reviews', require('./routes/reviewRoutes'));
app.use('/api/delivery', require('./routes/deliveryRoutes'));

// Error Handling Middleware
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
const http = require('http');
const server = http.createServer(app);

// Handle port-in-use: kill the blocking process and exit (nodemon will auto-restart)
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`⚠️  Port ${PORT} is already in use. Killing blocking process...`);
    const { execSync } = require('child_process');
    try {
      const output = execSync(`netstat -ano | findstr :${PORT}`, { encoding: 'utf-8' });
      const lines = output.trim().split('\n');
      const pids = [...new Set(
        lines.map(l => l.trim().split(/\s+/).pop()).filter(p => p && p !== '0')
      )];
      for (const pid of pids) {
        try {
          execSync(`taskkill /PID ${pid} /F`, { encoding: 'utf-8' });
          console.log(`✅ Killed process ${pid}`);
        } catch (e) { /* process may have already exited */ }
      }
      console.log('🔄 Port freed. Nodemon will auto-restart...');
    } catch (e) {
      console.error(`❌ Could not free port ${PORT}. Kill it manually: netstat -ano | findstr :${PORT}`);
    }
    // Exit with 0 so nodemon doesn't mark as crash
    setTimeout(() => process.exit(0), 500);
  } else {
    console.error('❌ Server error:', err);
    process.exit(1);
  }
});

server.on('listening', () => {
  console.log(`🚀 LankaEats Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
});

server.listen(PORT);

