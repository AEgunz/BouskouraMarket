const express = require('express');
const http = require('http');
const path = require('path');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const { Server } = require('socket.io');
require('dotenv').config();

const authRoutes = require('./src/routes/authRoutes');
const listingRoutes = require('./src/routes/listingRoutes');
const storeRoutes = require('./src/routes/storeRoutes');
const chatRoutes = require('./src/routes/chatRoutes');
const adminRoutes = require('./src/routes/adminRoutes');
const { initChatSocket } = require('./src/socket/chatSocket');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

initChatSocket(io);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Static Files
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/listings', listingRoutes);
app.use('/api/stores', storeRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/admin', adminRoutes);

// Page Routing Shortcuts
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public/admin.html'));
});

app.get('/store', (req, res) => {
  res.sendFile(path.join(__dirname, 'public/store.html'));
});

app.get('/vendor-dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, 'public/dashboard-vendor.html'));
});

app.get('/product-details', (req, res) => {
  res.sendFile(path.join(__dirname, 'public/product-details.html'));
});

app.get('/my-ads', (req, res) => {
  res.sendFile(path.join(__dirname, 'public/my-ads.html'));
});

// Fallback to index.html
app.get('*', (req, res) => {
  if (req.accepts('html')) {
    const requestedPath = path.join(__dirname, 'public', req.path);
    const fs = require('fs');
    if (fs.existsSync(requestedPath) && fs.statSync(requestedPath).isFile()) {
      return res.sendFile(requestedPath);
    }
    return res.sendFile(path.join(__dirname, 'public/index.html'));
  }
  res.status(404).json({ message: 'Ressource non trouvée' });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(` BouskouraMarket.com is running on http://localhost:${PORT}`);
  console.log(`====================================================`);
});
