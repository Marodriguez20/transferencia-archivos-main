const express = require('express');
const multer = require('multer');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;
const host = process.env.HOST || '0.0.0.0';

// Maximum file size
const MAX_FILE_SIZE = parseInt(process.env.MAX_FILE_SIZE) || 50 * 1024 * 1024;

// Allowed file extensions (if specified in .env)
const ALLOWED_EXTENSIONS = process.env.ALLOWED_EXTENSIONS 
  ? process.env.ALLOWED_EXTENSIONS.split(',').map(ext => ext.trim().toLowerCase())
  : null;

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// Enable CORS for all routes
app.use(cors());

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100, // limit each IP to 100 requests per windowMs
  message: { error: 'Demasiadas solicitudes, por favor intenta más tarde.' },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/upload', limiter);

// Parse JSON bodies
app.use(express.json());

// Logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

// Serve static files from the 'uploads' directory
app.use('/uploads', express.static(uploadsDir));

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    // Sanitize filename to prevent path traversal and special characters
    const ext = path.extname(file.originalname);
    const baseName = path.basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9\-_]/g, '_')
      .substring(0, 100); // Limit filename length
    const uniqueName = `${Date.now()}-${baseName}${ext}`;
    cb(null, uniqueName);
  },
});

// File filter to validate file types
const fileFilter = (req, file, cb) => {
  // If ALLOWED_EXTENSIONS is set, validate against it
  if (ALLOWED_EXTENSIONS && ALLOWED_EXTENSIONS.length > 0) {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      return cb(new Error(`Tipo de archivo no permitido. Extensiones permitidas: ${ALLOWED_EXTENSIONS.join(', ')}`));
    }
  }
  
  // Additional validation: reject dangerous file types
  const dangerousExtensions = ['.exe', '.bat', '.cmd', '.com', '.scr', '.vbs', '.js', '.jar'];
  const ext = path.extname(file.originalname).toLowerCase();
  
  if (dangerousExtensions.includes(ext)) {
    return cb(new Error('Tipo de archivo potencialmente peligroso no permitido'));
  }
  
  cb(null, true);
};

const upload = multer({ 
  storage: storage,
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter: fileFilter
});

// Endpoint to upload a single file
app.post('/upload', upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded.' });
    }
    console.log(`File uploaded: ${req.file.filename} (${req.file.size} bytes)`);
    res.status(200).json({ 
      message: 'File uploaded successfully',
      filename: req.file.filename,
      originalName: req.file.originalname,
      size: req.file.size
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Error uploading file.' });
  }
});

// Endpoint to get the list of uploaded files
app.get('/files', (req, res) => {
  fs.readdir(uploadsDir, (err, files) => {
    if (err) {
      console.error('Failed to list files:', err);
      return res.status(500).json({ error: 'Unable to list files.' });
    }
    
    // Get detailed info for each file
    const fileDetails = files.map(filename => {
      const filePath = path.join(uploadsDir, filename);
      const stats = fs.statSync(filePath);
      return {
        name: filename,
        size: stats.size,
        uploadDate: stats.birthtime,
        url: `/uploads/${filename}`
      };
    });
    
    res.json(fileDetails);
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Endpoint to delete a file
app.delete('/files/:filename', (req, res) => {
  const { filename } = req.params;
  
  // Validate filename to prevent path traversal
  if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
    return res.status(400).json({ error: 'Nombre de archivo inválido' });
  }
  
  const filePath = path.join(uploadsDir, filename);
  
  // Verify the file path is within the uploads directory
  if (!filePath.startsWith(uploadsDir)) {
    return res.status(400).json({ error: 'Ruta de archivo inválida' });
  }

  fs.unlink(filePath, (err) => {
    if (err) {
      console.error(`Failed to delete ${filename}:`, err);
      if (err.code === 'ENOENT') {
        return res.status(404).json({ error: 'Archivo no encontrado' });
      }
      return res.status(500).json({ error: 'Error al eliminar archivo' });
    }
    console.log(`File deleted: ${filename}`);
    res.status(200).json({ message: 'Archivo eliminado correctamente', filename });
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'File is too large. Maximum size is 50MB.' });
    }
    return res.status(400).json({ error: err.message });
  }
  
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(port, host, () => {
  console.log(`Server running at http://${host}:${port}`);
  console.log('Now accessible on your local network!');
});
