import { randomUUID } from "crypto";

export class MemStorage {
  constructor() {
    this.papers = new Map();
    this.analyses = new Map();
    this.uploads = new Map();
    
    // Add some sample data
    this.initializeSampleData();
  }

  initializeSampleData() {
    const samplePapers = [
      {
        id: '1',
        title: 'Deep Learning Applications in Climate Science: A Comprehensive Review',
        authors: 'Smith, J., Johnson, A., Brown, M.',
        filename: 'deep-learning-climate-science.pdf',
        filesize: 2400000,
        uploadDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'analyzed',
        category: 'Machine Learning',
        citations: 127,
        abstract: 'This paper reviews current applications of deep learning in climate science research.',
        keywords: ['deep learning', 'climate science', 'machine learning', 'environmental modeling'],
        analysisData: {
          summary: 'Comprehensive review of deep learning applications in climate research',
          keyTopics: ['Neural Networks', 'Climate Modeling', 'Prediction Algorithms'],
          confidence: 0.92
        }
      },
      {
        id: '2',
        title: 'Machine Learning Approaches in Genomics Research',
        authors: 'Johnson, A., Davis, R., Wilson, K.',
        filename: 'machine-learning-genomics.pdf',
        filesize: 3100000,
        uploadDate: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        status: 'analyzed',
        category: 'Genomics',
        citations: 89,
        abstract: 'Exploring machine learning methodologies in genomics research applications.',
        keywords: ['genomics', 'machine learning', 'bioinformatics', 'data analysis'],
        analysisData: {
          summary: 'Advanced ML techniques for genomic data analysis',
          keyTopics: ['Sequence Analysis', 'Pattern Recognition', 'Biomarker Discovery'],
          confidence: 0.88
        }
      },
      {
        id: '3',
        title: 'Neural Networks for Medical Diagnosis Systems',
        authors: 'Brown, M., Taylor, S., Lee, J.',
        filename: 'neural-networks-medical-diagnosis.pdf',
        filesize: 2800000,
        uploadDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'analyzed',
        category: 'Medical AI',
        citations: 203,
        abstract: 'Implementation of neural networks in medical diagnostic systems.',
        keywords: ['neural networks', 'medical diagnosis', 'healthcare AI', 'pattern recognition'],
        analysisData: {
          summary: 'Neural network applications in medical diagnostics',
          keyTopics: ['Medical Imaging', 'Diagnostic Accuracy', 'Clinical Decision Support'],
          confidence: 0.95
        }
      }
    ];

    samplePapers.forEach(paper => {
      this.papers.set(paper.id, paper);
    });
  }

  // Paper methods
  async getAllPapers() {
    return Array.from(this.papers.values());
  }

  async getPaper(id) {
    return this.papers.get(id);
  }

  async createPaper(paperData) {
    const id = randomUUID();
    const paper = {
      id,
      ...paperData,
      uploadDate: new Date().toISOString(),
      status: 'uploaded'
    };
    this.papers.set(id, paper);
    return paper;
  }

  async updatePaper(id, updates) {
    const paper = this.papers.get(id);
    if (!paper) throw new Error('Paper not found');
    
    const updatedPaper = { ...paper, ...updates };
    this.papers.set(id, updatedPaper);
    return updatedPaper;
  }

  async deletePaper(id) {
    return this.papers.delete(id);
  }

  async searchPapers(query) {
    const papers = Array.from(this.papers.values());
    if (!query) return papers;
    
    return papers.filter(paper => 
      paper.title.toLowerCase().includes(query.toLowerCase()) ||
      paper.authors.toLowerCase().includes(query.toLowerCase()) ||
      paper.keywords.some(keyword => keyword.toLowerCase().includes(query.toLowerCase()))
    );
  }

  // Analysis methods
  async getAnalysis(paperId) {
    return this.analyses.get(paperId);
  }

  async createAnalysis(paperId, analysisData) {
    const analysis = {
      id: randomUUID(),
      paperId,
      ...analysisData,
      createdAt: new Date().toISOString()
    };
    this.analyses.set(paperId, analysis);
    return analysis;
  }

  // Upload methods
  async createUpload(uploadData) {
    const id = randomUUID();
    const upload = {
      id,
      ...uploadData,
      uploadDate: new Date().toISOString(),
      status: 'uploading',
      progress: 0
    };
    this.uploads.set(id, upload);
    return upload;
  }

  async updateUpload(id, updates) {
    const upload = this.uploads.get(id);
    if (!upload) throw new Error('Upload not found');
    
    const updatedUpload = { ...upload, ...updates };
    this.uploads.set(id, updatedUpload);
    return updatedUpload;
  }

  async getRecentUploads() {
    return Array.from(this.uploads.values())
      .sort((a, b) => new Date(b.uploadDate) - new Date(a.uploadDate))
      .slice(0, 10);
  }

  // Analytics methods
  async getStats() {
    const papers = Array.from(this.papers.values());
    const analyzed = papers.filter(p => p.status === 'analyzed');
    const totalCitations = papers.reduce((sum, p) => sum + (p.citations || 0), 0);
    const categories = new Set(papers.map(p => p.category).filter(Boolean));

    return {
      totalPapers: papers.length,
      analyzed: analyzed.length,
      citations: totalCitations,
      researchAreas: categories.size
    };
  }

  async getTopResearchAreas() {
    const papers = Array.from(this.papers.values());
    const categoryCount = {};
    
    papers.forEach(paper => {
      if (paper.category) {
        categoryCount[paper.category] = (categoryCount[paper.category] || 0) + 1;
      }
    });

    return Object.entries(categoryCount)
      .map(([name, count]) => ({
        name,
        count,
        percentage: Math.round((count / papers.length) * 100)
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }
}

export const storage = new MemStorage();
