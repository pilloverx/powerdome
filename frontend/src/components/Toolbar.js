import React from 'react';
import { Button } from './ui/button';
import { Separator } from './ui/separator';
import { Badge } from './ui/badge';
import { 
  MousePointer2, 
  Minus, 
  Square, 
  Circle, 
  Edit3,
  Ruler,
  Type,
  Eraser,
  RotateCw,
  Copy,
  Trash2,
  Undo,
  Redo
} from 'lucide-react';

const Toolbar = ({ selectedTool, setSelectedTool }) => {
  const tools = [
    { id: 'select', name: 'Select', icon: MousePointer2, shortcut: 'V' },
    { id: 'line', name: 'Line', icon: Minus, shortcut: 'L' },
    { id: 'rectangle', name: 'Rectangle', icon: Square, shortcut: 'R' },
    { id: 'circle', name: 'Circle', icon: Circle, shortcut: 'C' },
    { id: 'pen', name: 'Pen', icon: Edit3, shortcut: 'P' },
    { id: 'text', name: 'Text', icon: Type, shortcut: 'T' },
    { id: 'measurement', name: 'Measure', icon: Ruler, shortcut: 'M' },
    { id: 'eraser', name: 'Eraser', icon: Eraser, shortcut: 'E' }
  ];

  const actions = [
    { id: 'undo', name: 'Undo', icon: Undo, shortcut: 'Ctrl+Z' },
    { id: 'redo', name: 'Redo', icon: Redo, shortcut: 'Ctrl+Y' },
    { id: 'copy', name: 'Copy', icon: Copy, shortcut: 'Ctrl+C' },
    { id: 'delete', name: 'Delete', icon: Trash2, shortcut: 'Del' },
    { id: 'rotate', name: 'Rotate', icon: RotateCw, shortcut: 'R' }
  ];

  const handleToolSelect = (toolId) => {
    setSelectedTool(toolId);
  };

  const handleAction = (actionId) => {
    // Mock action handlers
    console.log(`Action: ${actionId}`);
  };

  return (
    <div className="bg-white border-b border-slate-200 px-4 py-3 flex items-center gap-3">
      {/* Drawing Tools */}
      <div className="flex items-center gap-1">
        <span className="text-sm font-medium text-slate-600 mr-2">Tools:</span>
        {tools.map((tool) => {
          const Icon = tool.icon;
          return (
            <Button
              key={tool.id}
              variant={selectedTool === tool.id ? "default" : "ghost"}
              size="sm"
              className={`relative ${
                selectedTool === tool.id 
                  ? 'bg-slate-800 text-white hover:bg-slate-700' 
                  : 'text-slate-600 hover:text-slate-800'
              }`}
              onClick={() => handleToolSelect(tool.id)}
              title={`${tool.name} (${tool.shortcut})`}
            >
              <Icon className="w-4 h-4" />
              {selectedTool === tool.id && (
                <Badge 
                  variant="secondary" 
                  className="absolute -top-2 -right-2 text-[10px] px-1 py-0 bg-blue-100 text-blue-800"
                >
                  {tool.shortcut}
                </Badge>
              )}
            </Button>
          );
        })}
      </div>

      <Separator orientation="vertical" className="h-6" />

      {/* Action Tools */}
      <div className="flex items-center gap-1">
        <span className="text-sm font-medium text-slate-600 mr-2">Actions:</span>
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <Button
              key={action.id}
              variant="ghost"
              size="sm"
              className="text-slate-600 hover:text-slate-800"
              onClick={() => handleAction(action.id)}
              title={`${action.name} (${action.shortcut})`}
            >
              <Icon className="w-4 h-4" />
            </Button>
          );
        })}
      </div>

      <Separator orientation="vertical" className="h-6" />

      {/* Current Tool Status */}
      <div className="flex items-center gap-2 ml-auto">
        <span className="text-sm text-slate-600">Current:</span>
        <Badge variant="outline" className="bg-slate-50">
          {tools.find(t => t.id === selectedTool)?.name || 'Select'}
        </Badge>
      </div>
    </div>
  );
};

export default Toolbar;