import { useState, useCallback } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { CloudUpload, FileText, Download, MoreVertical } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

export default function Upload() {
  const [dragOver, setDragOver] = useState(false);
  const [uploadQueue, setUploadQueue] = useState([]);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: recentUploads = [] } = useQuery({
    queryKey: ['/api/papers'],
    select: (data) => data?.slice(0, 5) || []
  });

  const uploadMutation = useMutation({
    mutationFn: async (formData) => {
      const response = await apiRequest('POST', '/api/upload', formData);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Upload successful",
        description: `${data.title} has been uploaded and is being processed.`
      });
      queryClient.invalidateQueries({ queryKey: ['/api/papers'] });
      queryClient.invalidateQueries({ queryKey: ['/api/stats'] });
    },
    onError: (error) => {
      toast({
        title: "Upload failed",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setDragOver(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    handleFiles(files);
  }, []);

  const handleFileInput = (e) => {
    const files = Array.from(e.target.files);
    handleFiles(files);
  };

  const handleFiles = (files) => {
    files.forEach(file => {
      if (file.type === 'application/pdf') {
        uploadFile(file);
      } else {
        toast({
          title: "Invalid file type",
          description: "Only PDF files are supported.",
          variant: "destructive"
        });
      }
    });
  };

  const uploadFile = (file) => {
    const uploadId = Date.now() + Math.random();
    
    // Add to upload queue
    setUploadQueue(prev => [...prev, {
      id: uploadId,
      file,
      progress: 0,
      status: 'uploading'
    }]);

    // Create form data
    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', file.name.replace('.pdf', ''));

    // Simulate progress
    const progressInterval = setInterval(() => {
      setUploadQueue(prev => 
        prev.map(item => 
          item.id === uploadId 
            ? { ...item, progress: Math.min(item.progress + Math.random() * 20, 90) }
            : item
        )
      );
    }, 200);

    uploadMutation.mutate(formData, {
      onSuccess: () => {
        clearInterval(progressInterval);
        setUploadQueue(prev => 
          prev.map(item => 
            item.id === uploadId 
              ? { ...item, progress: 100, status: 'completed' }
              : item
          )
        );
        
        // Remove from queue after delay
        setTimeout(() => {
          setUploadQueue(prev => prev.filter(item => item.id !== uploadId));
        }, 2000);
      },
      onError: () => {
        clearInterval(progressInterval);
        setUploadQueue(prev => 
          prev.map(item => 
            item.id === uploadId 
              ? { ...item, status: 'error' }
              : item
          )
        );
      }
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8" data-testid="upload-page">
      {/* Upload Area */}
      <Card>
        <CardContent className="p-8">
          <div
            className={`border-2 border-dashed rounded-lg p-12 text-center transition-all hover:border-primary ${
              dragOver ? 'border-primary bg-primary/5' : 'border-border'
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            data-testid="upload-zone"
          >
            <div className="space-y-4">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                <CloudUpload className="h-8 w-8 text-primary" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-foreground mb-2">Upload Research Papers</h3>
                <p className="text-muted-foreground mb-4">Drag and drop your PDF files here or click to browse</p>
                <input
                  type="file"
                  id="fileInput"
                  className="hidden"
                  accept=".pdf"
                  multiple
                  onChange={handleFileInput}
                  data-testid="file-input"
                />
                <Button 
                  onClick={() => document.getElementById('fileInput').click()}
                  data-testid="browse-button"
                >
                  Browse Files
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">Supports PDF files up to 50MB each</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Upload Queue */}
      {uploadQueue.length > 0 && (
        <div className="space-y-4" data-testid="upload-queue">
          {uploadQueue.map((item) => (
            <Card key={item.id}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                      <FileText className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-medium text-foreground">{item.file.name}</h4>
                      <p className="text-sm text-muted-foreground">
                        {(item.file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 min-w-0 flex-1 ml-4">
                    <Progress 
                      value={item.progress} 
                      className="flex-1"
                      data-testid={`upload-progress-${item.id}`}
                    />
                    <span className="text-sm text-muted-foreground min-w-fit">
                      {item.status === 'completed' ? 'Complete' : 
                       item.status === 'error' ? 'Error' : 
                       `${Math.round(item.progress)}%`}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Recent Uploads */}
      <Card data-testid="recent-uploads-card">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Recent Uploads</h3>
          {recentUploads.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No uploads yet</p>
          ) : (
            <div className="divide-y divide-border">
              {recentUploads.map((upload) => (
                <div key={upload.id} className="py-4 flex items-center justify-between" data-testid={`recent-upload-${upload.id}`}>
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                      <FileText className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-medium text-foreground">{upload.originalName || upload.filename}</h4>
                      <p className="text-sm text-muted-foreground">
                        {(upload.filesize / 1024 / 1024).toFixed(1)} MB • Uploaded {new Date(upload.uploadDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge 
                      variant={upload.status === 'analyzed' ? 'default' : 
                              upload.status === 'processing' ? 'secondary' : 'outline'}
                      data-testid={`upload-status-${upload.id}`}
                    >
                      {upload.status}
                    </Badge>
                    <Button variant="ghost" size="sm">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
