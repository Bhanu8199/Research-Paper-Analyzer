import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  FileText, 
  BarChart3, 
  Quote, 
  Tags,
  TrendingUp,
  Network,
  Lightbulb,
  Brain
} from "lucide-react";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['/api/stats']
  });

  const { data: papers, isLoading: papersLoading } = useQuery({
    queryKey: ['/api/papers']
  });

  const { data: researchAreas, isLoading: areasLoading } = useQuery({
    queryKey: ['/api/research-areas']
  });

  const recentPapers = papers?.slice(0, 3) || [];

  if (statsLoading || papersLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i} data-testid={`stats-card-skeleton-${i}`}>
              <CardContent className="p-6">
                <div className="animate-pulse">
                  <div className="h-4 bg-muted rounded w-20 mb-2"></div>
                  <div className="h-8 bg-muted rounded w-12"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="dashboard-page">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card data-testid="stats-total-papers">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Papers</p>
                <p className="text-2xl font-bold text-foreground">{stats?.totalPapers || 0}</p>
              </div>
              <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                <FileText className="h-4 w-4 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="stats-analyzed">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Analyzed</p>
                <p className="text-2xl font-bold text-foreground">{stats?.analyzed || 0}</p>
              </div>
              <div className="w-8 h-8 bg-secondary/10 rounded-lg flex items-center justify-center">
                <BarChart3 className="h-4 w-4 text-secondary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="stats-citations">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Citations</p>
                <p className="text-2xl font-bold text-foreground">{stats?.citations || 0}</p>
              </div>
              <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center">
                <Quote className="h-4 w-4 text-muted-foreground" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="stats-research-areas">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Research Areas</p>
                <p className="text-2xl font-bold text-foreground">{stats?.researchAreas || 0}</p>
              </div>
              <div className="w-8 h-8 bg-muted rounded-lg flex items-center justify-center">
                <Tags className="h-4 w-4 text-muted-foreground" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Papers and Research Areas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="recent-papers-card">
          <CardHeader>
            <CardTitle>Recent Papers</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {recentPapers.length === 0 ? (
              <p className="text-muted-foreground text-center py-4">No papers uploaded yet</p>
            ) : (
              recentPapers.map((paper) => (
                <div key={paper.id} className="flex items-start gap-4" data-testid={`recent-paper-${paper.id}`}>
                  <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                    paper.status === 'analyzed' ? 'bg-primary' : 
                    paper.status === 'processing' ? 'bg-secondary' : 'bg-muted'
                  }`}></div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-medium text-foreground truncate">{paper.title}</h4>
                    <p className="text-xs text-muted-foreground mt-1">{paper.authors}</p>
                    <p className="text-xs text-muted-foreground">
                      Uploaded {new Date(paper.uploadDate).toLocaleDateString()}
                    </p>
                  </div>
                  <Badge variant={paper.status === 'analyzed' ? 'default' : 'secondary'}>
                    {paper.status}
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card data-testid="analysis-insights-card">
          <CardHeader>
            <CardTitle>Analysis Insights</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4 p-4 bg-primary/5 rounded-lg">
              <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                <TrendingUp className="h-4 w-4 text-primary" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">Trending Topics</p>
                <p className="text-xs text-muted-foreground">
                  {researchAreas?.slice(0, 2).map(area => area.name).join(', ') || 'No data available'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 bg-secondary/5 rounded-lg">
              <div className="w-8 h-8 bg-secondary/10 rounded-lg flex items-center justify-center">
                <Network className="h-4 w-4 text-secondary" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">Citation Networks</p>
                <p className="text-xs text-muted-foreground">
                  {stats?.analyzed || 0} connections identified
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 bg-accent rounded-lg">
              <div className="w-8 h-8 bg-muted rounded-lg flex items-center justify-center">
                <Lightbulb className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">Research Gaps</p>
                <p className="text-xs text-muted-foreground">Potential areas identified</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Research Areas */}
      {researchAreas && researchAreas.length > 0 && (
        <Card data-testid="top-research-areas-card">
          <CardHeader>
            <CardTitle>Top Research Areas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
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
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
