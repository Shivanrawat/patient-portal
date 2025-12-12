const express = require('express');
const cors = require('cors');
const path = require('path');
const documentsRouter = require('./routes/documents');

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors({
  origin: 'http://localhost:5173',
}));
app.use(express.json());

// API routes
app.use('/documents', documentsRouter);

// Health check
app.get('/', (req, res) => {
  res.json({ message: 'Patient portal backend is running' });
});

// Static serving of uploads (optional)
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// Start server
app.listen(PORT, () => {
  console.log(`Backend server listening on http://localhost:${PORT}`);
});
