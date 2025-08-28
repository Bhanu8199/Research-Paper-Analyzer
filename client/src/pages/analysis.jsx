import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Download, 
  RefreshCw, 
  TrendingUp, 
  Network, 
  Lightbulb,
  BarChart3,
  Brain,
  Target
} from "lucide-react";

export default function Analysis() {
  const [activeTab, setActiveTab] = useState("overview");

  const { data: papers = [] } = useQuery({
    queryKey: ['/api/papers']
  });

  const { data: stats } = useQuery({
    queryKey: ['/api/stats']
  });

  const { data: researchAreas = [] } = useQuery({
    queryKey: ['/api/research-areas']
  });

  const analyzedPapers = papers.filter(p => p.status === 'analyzed');
  
  // Mock analysis data - replace with real API calls
  const analysisData = {
    papersAnalyzed: analyzedPapers.length,
    keyTopics: 12,
    citationConnections: 47,
    researchGaps: 3,
    insights: {
      key: "Strong correlation between machine learning applications and climate research methodologies across your paper collection.",
      gap: "Limited cross-domain studies between genomics and climate science despite potential methodological overlap.",
      trend: "Increasing focus on explainable AI methods in medical diagnosis applications over the past two years."
    }
  };

  return (
    <div className="space-y-6" data-testid="analysis-page">
      {/* Analysis Header */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-foreground mb-2">Research Analysis Dashboard</h2>
              <p className="text-muted-foreground">Comprehensive insights from your uploaded research papers</p>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" data-testid="export-report-button">
                <Download className="h-4 w-4 mr-2" />
                Export Report
              </Button>
              <Button data-testid="run-analysis-button">
                <RefreshCw className="h-4 w-4 mr-2" />
                Run Analysis
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Analysis Tabs */}
      <Card>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="border-b border-border">
            <TabsList className="h-auto p-0 bg-transparent">
              <div className="flex space-x-8 px-6">
                <TabsTrigger 
                  value="overview" 
                  className="py-4 px-1 border-b-2 border-transparent data-[state=active]:border-primary rounded-none bg-transparent"
                  data-testid="overview-tab"
                >
                  Overview
                </TabsTrigger>
                <TabsTrigger 
                  value="citations" 
                  className="py-4 px-1 border-b-2 border-transparent data-[state=active]:border-primary rounded-none bg-transparent"
                  data-testid="citations-tab"
                >
                  Citation Analysis
                </TabsTrigger>
                <TabsTrigger 
                  value="topics" 
                  className="py-4 px-1 border-b-2 border-transparent data-[state=active]:border-primary rounded-none bg-transparent"
                  data-testid="topics-tab"
                >
                  Topic Modeling
                </TabsTrigger>
                <TabsTrigger 
                  value="trends" 
                  className="py-4 px-1 border-b-2 border-transparent data-[state=active]:border-primary rounded-none bg-transparent"
                  data-testid="trends-tab"
                >
                  Research Trends
                </TabsTrigger>
              </div>
            </TabsList>
          </div>

          <TabsContent value="overview" className="p-6 space-y-6" data-testid="overview-content">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Analysis Summary */}
              <Card className="bg-gradient-to-br from-card to-primary/5">
                <CardHeader>
                  <CardTitle>Analysis Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-primary/5 rounded-lg">
                    <span className="text-sm font-medium text-foreground">Papers Analyzed</span>
                    <span className="text-lg font-bold text-primary">{analysisData.papersAnalyzed}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-secondary/5 rounded-lg">
                    <span className="text-sm font-medium text-foreground">Key Topics Found</span>
                    <span className="text-lg font-bold text-secondary">{analysisData.keyTopics}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-accent rounded-lg">
                    <span className="text-sm font-medium text-foreground">Citation Connections</span>
                    <span className="text-lg font-bold text-foreground">{analysisData.citationConnections}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                    <span className="text-sm font-medium text-foreground">Research Gaps</span>
                    <span className="text-lg font-bold text-muted-foreground">{analysisData.researchGaps}</span>
                  </div>
                </CardContent>
              </Card>

              {/* Top Research Areas */}
              <Card>
                <CardHeader>
                  <CardTitle>Top Research Areas</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {researchAreas.slice(0, 4).map((area, index) => (
                    <div key={area.name} className="flex items-center justify-between" data-testid={`research-area-${index}`}>
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${
                          index === 0 ? 'bg-primary' :
                          index === 1 ? 'bg-secondary' :
                          index === 2 ? 'bg-accent' : 'bg-muted'
                        }`}></div>
                        <span className="text-sm font-medium text-foreground">{area.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-2 bg-muted rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${
                              index === 0 ? 'bg-primary' :
                              index === 1 ? 'bg-secondary' :
                              index === 2 ? 'bg-accent' : 'bg-muted-foreground'
                            }`} 
                            style={{ width: `${area.percentage}%` }}
                          ></div>
                        </div>
                        <span className="text-xs text-muted-foreground">{area.count} papers</span>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>

            {/* Key Insights */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="bg-primary/5 border-primary/20">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                      <Lightbulb className="h-4 w-4 text-primary" />
                    </div>
                    <h4 className="font-semibold text-foreground">Key Insight</h4>
                  </div>
                  <p className="text-sm text-muted-foreground">{analysisData.insights.key}</p>
                </CardContent>
              </Card>

              <Card className="bg-secondary/5 border-secondary/20">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 bg-secondary/10 rounded-lg flex items-center justify-center">
                      <Target className="h-4 w-4 text-secondary" />
                    </div>
                    <h4 className="font-semibold text-foreground">Research Gap</h4>
                  </div>
                  <p className="text-sm text-muted-foreground">{analysisData.insights.gap}</p>
                </CardContent>
              </Card>

              <Card className="bg-accent border-border">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 bg-muted rounded-lg flex items-center justify-center">
                      <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <h4 className="font-semibold text-foreground">Trend Alert</h4>
                  </div>
                  <p className="text-sm text-muted-foreground">{analysisData.insights.trend}</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="citations" className="p-6" data-testid="citations-content">
            <div className="text-center py-12">
              <Network className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">Citation Network Analysis</h3>
              <p className="text-muted-foreground">Interactive citation network visualization will be displayed here</p>
            </div>
          </TabsContent>

          <TabsContent value="topics" className="p-6" data-testid="topics-content">
            <div className="text-center py-12">
              <Brain className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">Topic Modeling Results</h3>
              <p className="text-muted-foreground">Advanced topic clustering and modeling results will appear here</p>
            </div>
          </TabsContent>

          <TabsContent value="trends" className="p-6" data-testid="trends-content">
            <div className="text-center py-12">
              <BarChart3 className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">Research Trends Analysis</h3>
              <p className="text-muted-foreground">Temporal trend analysis and predictions will be shown here</p>
            </div>
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  );
}
