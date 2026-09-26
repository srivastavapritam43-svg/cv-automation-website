const express = require('express');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const multer = require('multer');

// Environment variables
const { PORT, UPLOAD_DIR, MAX_FILE_SIZE, ALLOWED_EXTENSIONS } = process.env;

// Ensure uploads directory exists
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { mode: 0o755 });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const uniqueHash = crypto.randomBytes(6).hex;
    const originalName = file.originalname;
    const extension = path.extname(originalName);
    cb(null, `${uniqueHash}-${Date.now()}${extension}`);
 }
});

const upload = multer({
 storage: storage,
  limits: { fileSize: parseInt(MAX_FILE_SIZE) },
  fileFilter: (req, file, cb) => {
    const fileExt = path.extname(file.originalname).toLowerCase();
    const allowed = JSON.parse(ALLOWED_EXTENSIONS);
    if (allowed.includes(fileExt)) {
      cb(null, true);
    } else {
      cb(new Error('File type not allowed'), false);
    }
  }
});

const app = express();
const PUBLIC_PATH = path.join(__dirname, 'Public');

// Serve static files from Public folder
app.use(express.static(PUBLIC_PATH));

// Handle homepage
app.get('/', (req, res) => {
  res.sendFile(path.join(PUBLIC_PATH, 'index.html'));
});

// Handle file uploads
app.post('/upload-cv', upload.single('cvFile'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded or file type not allowed.' });
  }
  
  res.json({
    success: true,
    message: 'File uploaded successfully',
    filename: req.file.filename,
    size: req.file.size
  });
});

// Start server
app.listen(PORT || 4000, () => {
  console.log(`Server running on http://localhost:${PORT || 4000}`);
});
