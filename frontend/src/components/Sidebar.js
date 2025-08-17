import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { useAssistant } from '../context/AssistantContext';
import { 
  Bot,
  Calendar,
  FolderOpen,
  MessageCircle,
  Bell,
  Briefcase,
  Settings,
  Power,
  PowerOff,
  Clock
} from 'lucide-react';

const Sidebar = () => {
  const location = useLocation();
  const { isActive, activateAssistant, deactivateAssistant, lastCheckIn } = useAssistant();

  const menuItems = [
    { path: '/', label: 'Dashboard', icon: Calendar },
    { path: '/workspace', label: 'File Workspace', icon: FolderOpen },
    { path: '/assistant', label: 'Assistant', icon: MessageCircle, badge: '!' },
    { path: '/notifications', label: 'Notifications', icon: Bell, badge: '7' },
    { path: '/projects', label: 'Projects', icon: Briefcase, badge: '3' },
    { path: '/settings', label: 'Settings', icon: Settings }
  ];

  return (
    <div className="w-64 bg-white border-r border-slate-200 flex flex-col shadow-lg">
      {/* Header */}
      <div className="p-6 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-800">Digital Butler</h1>
            <p className="text-sm text-slate-500">Your Personal Assistant</p>
          </div>
        </div>
      </div>

      {/* Assistant Status */}
      <div className="p-4 bg-slate-50 border-b border-slate-100">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-slate-700">Butler Status</span>
          <Badge variant={isActive ? "default" : "secondary"} className="text-xs">
            {isActive ? 'Active' : 'Inactive'}
          </Badge>
        </div>
        
        <Button
          onClick={isActive ? deactivateAssistant : activateAssistant}
          size="sm"
          variant={isActive ? "destructive" : "default"}
          className="w-full mb-2"
        >
          {isActive ? (
            <>
              <PowerOff className="w-4 h-4 mr-2" />
              Deactivate
            </>
          ) : (
            <>
              <Power className="w-4 h-4 mr-2" />
              Activate
            </>
          )}
        </Button>
        
        {lastCheckIn && (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Clock className="w-3 h-3" />
            Last check: {lastCheckIn.toLocaleTimeString()}
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          
          return (
            <Link key={item.path} to={item.path}>
              <Button
                variant={isActive ? "default" : "ghost"}
                className={`w-full justify-start relative ${
                  isActive 
                    ? 'bg-slate-800 text-white hover:bg-slate-700' 
                    : 'text-slate-600 hover:text-slate-800 hover:bg-slate-50'
                }`}
              >
                <Icon className="w-4 h-4 mr-3" />
                {item.label}
                {item.badge && (
                  <Badge 
                    variant="destructive" 
                    className="absolute -top-1 -right-1 text-[10px] px-1 py-0 min-w-[16px] h-4"
                  >
                    {item.badge}
                  </Badge>
                )}
              </Button>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-slate-100">
        <div className="text-xs text-slate-500 text-center">
          <p>AI-Powered Assistant</p>
          <p className="mt-1">Ready to serve</p>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;