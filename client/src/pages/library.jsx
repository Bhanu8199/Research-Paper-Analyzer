import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { 
  Search, 
  FileText, 
  Bookmark, 
  Download, 
  BarChart3,
  Filter
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";

export default function Library() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [sortBy, setSortBy] = useState("Sort by Date");
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  const { data: papers = [], isLoading } = useQuery({
    queryKey: ['/api/papers', { search: searchQuery, category: selectedCategory }],
    select: (data) => {
      let filtered = data || [];
      
      // Apply sorting
      if (sortBy === "Sort by Title") {
        filtered = [...filtered].sort((a, b) => a.title.localeCompare(b.title));
      } else if (sortBy === "Sort by Citations") {
        filtered = [...filtered].sort((a, b) => (b.citations || 0) - (a.citations || 0));
      } else {
        filtered = [...filtered].sort((a, b) => new Date(b.uploadDate) - new Date(a.uploadDate));
      }
      
      return filtered;
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (paperId) => {
      const response = await apiRequest('DELETE', `/api/papers/${paperId}`);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Paper deleted",
        description: "The paper has been removed from your library."
      });
      queryClient.invalidateQueries({ queryKey: ['/api/papers'] });
      queryClient.invalidateQueries({ queryKey: ['/api/stats'] });
    },
    onError: (error) => {
      toast({
        title: "Delete failed",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const analyzeMutation = useMutation({
    mutationFn: async (paperId) => {
      const response = await apiRequest('POST', `/api/papers/${paperId}/analyze`);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Analysis started",
        description: "The paper is being analyzed. Check back soon for results."
      });
      queryClient.invalidateQueries({ queryKey: ['/api/papers'] });
    },
    onError: (error) => {
      toast({
        title: "Analysis failed",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const categories = ["All Categories", "Machine Learning", "Climate Science", "Genomics", "Medical AI", "Uncategorized"];

  const handleAnalyze = (paperId) => {
    analyzeMutation.mutate(paperId);
  };

  const handleViewAnalysis = (paperId) => {
    setLocation(`/analysis?paperId=${paperId}`);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="p-6">
            <div className="animate-pulse">
              <div className="h-10 bg-muted rounded w-full mb-4"></div>
              <div className="flex gap-2">
                <div className="h-10 bg-muted rounded w-32"></div>
                <div className="h-10 bg-muted rounded w-32"></div>
              </div>
            </div>
          </CardContent>
        </Card>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="animate-pulse space-y-4">
                  <div className="h-12 bg-muted rounded"></div>
                  <div className="h-4 bg-muted rounded w-3/4"></div>
                  <div className="h-4 bg-muted rounded w-1/2"></div>
                  <div className="flex gap-2">
                    <div className="h-6 bg-muted rounded w-20"></div>
                    <div className="h-6 bg-muted rounded w-16"></div>
                  </div>
                  <div className="flex gap-2">
                    <div className="h-9 bg-muted rounded flex-1"></div>
                    <div className="h-9 bg-muted rounded w-12"></div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="library-page">
      {/* Search and Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  type="text"
                  placeholder="Search papers..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="search-input"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <select 
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-4 py-2 border border-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                data-testid="category-filter"
              >
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
              <select 
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-2 border border-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                data-testid="sort-filter"
              >
                <option value="Sort by Date">Sort by Date</option>
                <option value="Sort by Title">Sort by Title</option>
                <option value="Sort by Citations">Sort by Citations</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Papers Grid */}
      {papers.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No papers found</h3>
            <p className="text-muted-foreground">
              {searchQuery ? "Try adjusting your search terms." : "Upload some papers to get started."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {papers.map((paper) => (
            <Card key={paper.id} className="hover:shadow-lg transition-shadow" data-testid={`paper-card-${paper.id}`}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                    <FileText className="h-6 w-6 text-primary" />
                  </div>
                  <Button variant="ghost" size="sm">
                    <Bookmark className="h-4 w-4" />
                  </Button>
                </div>
                
                <h3 className="font-semibold text-foreground mb-2 line-clamp-2 min-h-[3rem]">
                  {paper.title}
                </h3>
                
                <p className="text-sm text-muted-foreground mb-3">{paper.authors}</p>
                
                <div className="flex flex-wrap gap-1 mb-4">
                  {paper.category && (
                    <Badge variant="secondary">{paper.category}</Badge>
                  )}
                  {paper.keywords && paper.keywords.slice(0, 2).map(keyword => (
                    <Badge key={keyword} variant="outline" className="text-xs">
                      {keyword}
                    </Badge>
                  ))}
                </div>
                
                <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                  <span>{paper.citations || 0} citations</span>
                  <span>{new Date(paper.uploadDate).getFullYear()}</span>
                </div>
                
                <div className="pt-4 border-t border-border flex gap-2">
                  {paper.status === 'analyzed' ? (
                    <Button 
                      className="flex-1" 
                      onClick={() => handleViewAnalysis(paper.id)}
                      data-testid={`view-analysis-${paper.id}`}
                    >
                      <BarChart3 className="h-4 w-4 mr-2" />
                      View Analysis
                    </Button>
                  ) : (
                    <Button 
                      className="flex-1" 
                      onClick={() => handleAnalyze(paper.id)}
                      disabled={analyzeMutation.isPending || paper.status === 'processing'}
                      data-testid={`analyze-button-${paper.id}`}
                    >
                      {paper.status === 'processing' ? (
                        "Processing..."
                      ) : (
                        <>
                          <BarChart3 className="h-4 w-4 mr-2" />
                          Analyze
                        </>
                      )}
                    </Button>
                  )}
                  <Button variant="outline" size="sm">
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
