const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const { createWorker } = require('tesseract.js');
const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = './uploads';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = ['.pdf', '.docx', '.doc', '.pptx', '.ppt', '.jpg', '.jpeg', '.png'];
  const fileExt = path.extname(file.originalname).toLowerCase();
  
  if (allowedTypes.includes(fileExt)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only PDF, DOCX, PPTX, and image files are allowed.'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB limit
  }
});

// Text extraction functions
const extractTextFromPDF = async (filePath) => {
  try {
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdfParse(dataBuffer);
    return data.text;
  } catch (error) {
    throw new Error(`PDF extraction failed: ${error.message}`);
  }
};

const extractTextFromDOCX = async (filePath) => {
  try {
    const result = await mammoth.extractRawText({ path: filePath });
    return result.value;
  } catch (error) {
    throw new Error(`DOCX extraction failed: ${error.message}`);
  }
};

const extractTextFromPPTX = async (filePath) => {
  // Basic PPTX text extraction - in production, consider using a more robust library
  try {
    // For now, return a placeholder - you might want to integrate a proper PPTX parser
    return "PPTX text extraction - implement with specialized library";
  } catch (error) {
    throw new Error(`PPTX extraction failed: ${error.message}`);
  }
};

const extractTextFromImage = async (filePath) => {
  try {
    const worker = await createWorker('eng');
    const { data: { text } } = await worker.recognize(filePath);
    await worker.terminate();
    return text;
  } catch (error) {
    throw new Error(`OCR extraction failed: ${error.message}`);
  }
};

// Upload and extract text endpoint
router.post('/', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const filePath = req.file.path;
    const fileExt = path.extname(req.file.originalname).toLowerCase();
    let extractedText = '';

    // Extract text based on file type
    switch (fileExt) {
      case '.pdf':
        extractedText = await extractTextFromPDF(filePath);
        break;
      case '.docx':
      case '.doc':
        extractedText = await extractTextFromDOCX(filePath);
        break;
      case '.pptx':
      case '.ppt':
        extractedText = await extractTextFromPPTX(filePath);
        break;
      case '.jpg':
      case '.jpeg':
      case '.png':
        extractedText = await extractTextFromImage(filePath);
        break;
      default:
        throw new Error('Unsupported file type');
    }

    // Clean up the uploaded file
    fs.unlinkSync(filePath);

    if (!extractedText || extractedText.trim().length === 0) {
      return res.status(400).json({ error: 'No text could be extracted from the file' });
    }

    res.json({
      success: true,
      filename: req.file.originalname,
      text: extractedText,
      fileSize: req.file.size,
      extractedAt: new Date().toISOString()
    });

  } catch (error) {
    // Clean up file if it exists
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    
    console.error('Upload error:', error);
    res.status(500).json({
      error: 'File processing failed',
      details: error.message
    });
  }
});

module.exports = router;