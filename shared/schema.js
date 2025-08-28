// Data models for the application
export const paperSchema = {
  id: '',
  title: '',
  authors: '',
  filename: '',
  filesize: 0,
  uploadDate: '',
  status: 'uploaded', // uploaded, processing, analyzed, error
  category: '',
  citations: 0,
  abstract: '',
  keywords: [],
  analysisData: null
};

export const analysisSchema = {
  id: '',
  paperId: '',
  summary: '',
  keyTopics: [],
  citationConnections: [],
  researchGaps: [],
  trends: [],
  insights: {
    key: '',
    gap: '',
    trend: ''
  },
  createdAt: ''
};

export const uploadSchema = {
  id: '',
  filename: '',
  originalName: '',
  size: 0,
  status: 'uploading', // uploading, completed, error
  progress: 0,
  uploadDate: ''
};
