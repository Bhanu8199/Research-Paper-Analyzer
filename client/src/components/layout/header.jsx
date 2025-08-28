import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { Menu, Bell, HelpCircle } from "lucide-react";

const pageConfig = {
  '/': { title: 'Dashboard', subtitle: 'Overview of your research analytics' },
  '/dashboard': { title: 'Dashboard', subtitle: 'Overview of your research analytics' },
  '/upload': { title: 'Upload Papers', subtitle: 'Add new research papers for analysis' },
  '/library': { title: 'Research Library', subtitle: 'Manage and organize your papers' },
  '/analysis': { title: 'Analysis Results', subtitle: 'Detailed insights and findings' },
};

export default function Header({ onMenuToggle }) {
  const [location] = useLocation();
  
  const config = pageConfig[location] || { 
    title: 'AI Academic Research Analyzer', 
    subtitle: 'Advanced research paper analysis and insights' 
  };

  return (
    <header className="bg-card border-b border-border px-4 lg:px-6 py-4" data-testid="header">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="sm" 
            className="lg:hidden" 
            onClick={onMenuToggle}
            data-testid="menu-toggle"
          >
            <Menu className="h-4 w-4" />
          </Button>
          <div>
            <h2 className="text-xl font-semibold text-foreground" data-testid="page-title">
              {config.title}
            </h2>
            <p className="text-sm text-muted-foreground" data-testid="page-subtitle">
              {config.subtitle}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" data-testid="notifications-button">
            <Bell className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" data-testid="help-button">
            <HelpCircle className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </header>
  );
}
