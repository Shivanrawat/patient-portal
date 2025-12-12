const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('../db');

const router = express.Router();

// Ensure uploads folder exists
const uploadsDir = path.join(__dirname, '..', '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Multer storage config
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    const timestamp = Date.now();
    const safeName = file.originalname.replace(/\s+/g, '_');
    cb(null, `${timestamp}_${safeName}`);
  },
});

// Accept only PDFs
const fileFilter = (req, file, cb) => {
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Only PDF files are allowed'), false);
  }
};

const upload = multer({ storage, fileFilter });

// POST /documents/upload – upload a PDF
router.post('/upload', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded or wrong format (PDF only).' });
  }

  const filename = req.file.originalname;
  const filepath = req.file.path;
  const filesize = req.file.size;
  const createdAt = new Date().toISOString();

  const sql = `INSERT INTO documents (filename, filepath, filesize, created_at)
               VALUES (?, ?, ?, ?)`;
  db.run(sql, [filename, filepath, filesize, createdAt], function (err) {
    if (err) {
      console.error('Error inserting into DB', err);
      return res.status(500).json({ message: 'Database error' });
    }

    res.status(201).json({
      id: this.lastID,
      filename,
      filepath,
      filesize,
      created_at: createdAt,
    });
  });
});

// GET /documents – list all documents
router.get('/', (req, res) => {
  db.all('SELECT id, filename, filesize, created_at FROM documents ORDER BY created_at DESC', [], (err, rows) => {
    if (err) {
      console.error('DB error', err);
      return res.status(500).json({ message: 'Database error' });
    }
    res.json(rows);
  });
});

// GET /documents/:id – download a specific file
router.get('/:id', (req, res) => {
  const id = req.params.id;
  db.get('SELECT * FROM documents WHERE id = ?', [id], (err, row) => {
    if (err) {
      console.error('DB error', err);
      return res.status(500).json({ message: 'Database error' });
    }
    if (!row) {
      return res.status(404).json({ message: 'Document not found' });
    }

    const filePath = row.filepath;
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'File not found on disk' });
    }

    res.download(filePath, row.filename, (downloadErr) => {
      if (downloadErr) {
        console.error('Error in download', downloadErr);
      }
    });
  });
});

// DELETE /documents/:id – delete a document
router.delete('/:id', (req, res) => {
  const id = req.params.id;
  db.get('SELECT * FROM documents WHERE id = ?', [id], (err, row) => {
    if (err) {
      console.error('DB error', err);
      return res.status(500).json({ message: 'Database error' });
    }
    if (!row) {
      return res.status(404).json({ message: 'Document not found' });
    }

    const filePath = row.filepath;
    // Delete DB record first
    db.run('DELETE FROM documents WHERE id = ?', [id], (delErr) => {
      if (delErr) {
        console.error('DB delete error', delErr);
        return res.status(500).json({ message: 'Database error' });
      }

      // Then delete file
      fs.unlink(filePath, (fsErr) => {
        if (fsErr && fsErr.code !== 'ENOENT') {
          console.error('Error deleting file', fsErr);
        }
        res.json({ message: 'Document deleted successfully' });
      });
    });
  });
});

module.exports = router;
