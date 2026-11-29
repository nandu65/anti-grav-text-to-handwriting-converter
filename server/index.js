const express = require('express');
const cors = require('cors');
const path = require('path');
const multer = require('multer');
const JSZip = require('jszip');

const app = express();
const PORT = process.env.PORT || 3001;

// In-memory comments store initialized with sample community feedback
let comments = [
  {
    id: 1,
    author: 'David R.',
    text: 'The subtle realism setting with Kalam font is indistinguishable from my own handwritten notes! Exported 10 pages in seconds.',
    time: '2 hours ago',
    likes: 12
  },
  {
    id: 2,
    author: 'Sophia Chen',
    text: 'The scanner effect adds authentic grain and edge shadow, saved me so much time printing and rescanning my assignments.',
    time: '1 day ago',
    likes: 28
  }
];

// Configure Multer for in-memory file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 } // 10 MB limit
});

app.use(cors());
app.use(express.json());

// 1. Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    version: '1.0.0',
    service: 'text-to-handwriting-converter',
    timestamp: new Date().toISOString()
  });
});

// 2. Comments API (GET & POST)
app.get('/api/comments', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const toolId = req.query.toolId || 'text-to-handwriting-converter';

  res.json({
    success: true,
    toolId,
    page,
    totalPages: 1,
    totalComments: comments.length,
    data: comments
  });
});

app.post('/api/comments', (req, res) => {
  const { author, content } = req.body;
  if (!content || !content.trim()) {
    return res.status(400).json({ success: false, error: 'Content cannot be empty' });
  }

  const newComment = {
    id: Date.now(),
    author: author || 'Anonymous',
    text: content.trim(),
    time: 'Just now',
    likes: 0
  };

  comments.unshift(newComment);
  res.json({ success: true, message: 'Comment added', comment: newComment });
});

// 3. Document Parsing Endpoint (Fallback for docx/txt)
app.post('/api/parse-document', upload.single('file'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, error: 'No file provided' });
  }

  try {
    const filename = req.file.originalname.toLowerCase();

    if (filename.endsWith('.txt') || filename.endsWith('.md')) {
      const text = req.file.buffer.toString('utf-8');
      return res.json({ success: true, fileName: req.file.originalname, text });
    }

    if (filename.endsWith('.docx')) {
      const zip = await JSZip.loadAsync(req.file.buffer);
      const documentXml = zip.file('word/document.xml');
      if (!documentXml) {
        return res.status(400).json({ success: false, error: 'Invalid Word document' });
      }

      const xml = await documentXml.async('string');
      // Simple regex extraction of text elements <w:t>
      const matches = xml.match(/<w:t[^>]*>([^<]+)<\/w:t>/g) || [];
      const text = matches.map(m => m.replace(/<[^>]+>/g, '')).join(' ');

      return res.json({ success: true, fileName: req.file.originalname, text });
    }

    return res.status(400).json({ success: false, error: 'Unsupported file format' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Serve static frontend build if available
const distPath = path.join(__dirname, '..', 'dist');
app.use(express.static(distPath));

// Fallback all routes to index.html for SPA routing
app.get('*', (req, res) => {
  res.sendFile(path.join(distPath, 'index.html'), (err) => {
    if (err) {
      res.status(200).send('Text to Handwriting Converter Backend running. Run "npm run dev" for frontend.');
    }
  });
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
