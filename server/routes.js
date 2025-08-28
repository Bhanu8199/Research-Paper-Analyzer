import express from "express";
import multer from "multer";
import { createServer } from "http";
import { storage } from "./storage.js";
import path from "path";
import fs from "fs";

// Configure multer for file uploads
const uploadDir = './uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const uploadStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: uploadStorage,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'), false);
    }
  }
});

export async function registerRoutes(app) {
  // Add CORS middleware
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    if (req.method === 'OPTIONS') {
      res.sendStatus(200);
    } else {
      next();
    }
  });

  // Papers routes
  app.get('/api/papers', async (req, res) => {
    try {
      const { search, category } = req.query;
      let papers = await storage.getAllPapers();
      
      if (search) {
        papers = await storage.searchPapers(search);
      }
      
      if (category && category !== 'All Categories') {
        papers = papers.filter(paper => paper.category === category);
      }
      
      res.json(papers);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get('/api/papers/:id', async (req, res) => {
    try {
      const paper = await storage.getPaper(req.params.id);
      if (!paper) {
        return res.status(404).json({ error: 'Paper not found' });
      }
      res.json(paper);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete('/api/papers/:id', async (req, res) => {
    try {
      const success = await storage.deletePaper(req.params.id);
      if (!success) {
        return res.status(404).json({ error: 'Paper not found' });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Upload routes
  app.post('/api/upload', upload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No PDF file uploaded' });
      }

      const paperData = {
        title: req.body.title || req.file.originalname.replace('.pdf', ''),
        authors: req.body.authors || 'Unknown',
        filename: req.file.filename,
        originalName: req.file.originalname,
        filesize: req.file.size,
        category: req.body.category || 'Uncategorized',
        status: 'uploaded'
      };

      const paper = await storage.createPaper(paperData);
      
      // Simulate processing delay
      setTimeout(async () => {
        try {
          await storage.updatePaper(paper.id, { 
            status: 'processing'
          });
          
          // Simulate analysis completion
          setTimeout(async () => {
            try {
              await storage.updatePaper(paper.id, { 
                status: 'analyzed',
                analysisData: {
                  summary: `Analysis completed for ${paper.title}`,
                  keyTopics: ['Topic 1', 'Topic 2', 'Topic 3'],
                  confidence: 0.85 + Math.random() * 0.15
                }
              });
            } catch (error) {
              console.error('Error updating paper status:', error);
            }
          }, 3000);
        } catch (error) {
          console.error('Error updating paper status:', error);
        }
      }, 1000);

      res.json(paper);
    } catch (error) {
      if (error.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: 'File too large. Maximum size is 50MB.' });
      }
      res.status(500).json({ error: error.message });
    }
  });

  // Analytics routes
  app.get('/api/stats', async (req, res) => {
    try {
      const stats = await storage.getStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get('/api/research-areas', async (req, res) => {
    try {
      const areas = await storage.getTopResearchAreas();
      res.json(areas);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  // Analysis routes
  app.get('/api/papers/:id/analysis', async (req, res) => {
    try {
      const analysis = await storage.getAnalysis(req.params.id);
      if (!analysis) {
        return res.status(404).json({ error: 'Analysis not found' });
      }
      res.json(analysis);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/papers/:id/analyze', async (req, res) => {
    try {
      const paper = await storage.getPaper(req.params.id);
      if (!paper) {
        return res.status(404).json({ error: 'Paper not found' });
      }

      // Update paper status to processing
      await storage.updatePaper(req.params.id, { status: 'processing' });

      // Simulate analysis process
      setTimeout(async () => {
        try {
          const analysisData = {
            summary: `AI-generated analysis for ${paper.title}`,
            keyTopics: [
              'Machine Learning',
              'Data Analysis', 
              'Research Methodology',
              'Statistical Analysis'
            ],
            citationConnections: [
              { paperId: '1', strength: 0.8, reason: 'Similar methodology' },
              { paperId: '2', strength: 0.6, reason: 'Related research area' }
            ],
            researchGaps: [
              'Limited cross-domain validation',
              'Need for larger dataset validation',
              'Potential for real-time implementation'
            ],
            insights: {
              key: 'Strong methodological foundation with novel approach to problem solving.',
              gap: 'Limited comparative analysis with alternative methodologies.',
              trend: 'Increasing adoption of AI-driven research methodologies in this domain.'
            }
          };

          const analysis = await storage.createAnalysis(req.params.id, analysisData);
          await storage.updatePaper(req.params.id, { 
            status: 'analyzed',
            analysisData: analysisData
          });
          
          res.json(analysis);
        } catch (error) {
          await storage.updatePaper(req.params.id, { status: 'error' });
          console.error('Analysis error:', error);
        }
      }, 2000);
      
      res.json({ message: 'Analysis started', status: 'processing' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
