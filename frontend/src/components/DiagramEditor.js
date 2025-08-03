import React, { useState, useRef, useCallback } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Separator } from './ui/separator';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { useToast } from '../hooks/use-toast';
import ComponentPalette from './ComponentPalette';
import DrawingCanvas from './DrawingCanvas';
import Toolbar from './Toolbar';
import PropertiesPanel from './PropertiesPanel';
import { 
  Download, 
  Save, 
  FolderOpen, 
  Settings,
  Layers3,
  Grid3x3,
  ZoomIn,
  ZoomOut
} from 'lucide-react';

const DiagramEditor = () => {
  const [selectedTool, setSelectedTool] = useState('select');
  const [selectedComponent, setSelectedComponent] = useState(null);
  const [canvasElements, setCanvasElements] = useState([]);
  const [showGrid, setShowGrid] = useState(true);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [activeDiscipline, setActiveDiscipline] = useState('mechanical');
  const canvasRef = useRef(null);
  const { toast } = useToast();

  const handleExportPDF = useCallback(() => {
    // Mock PDF export functionality
    toast({
      title: "Export Started",
      description: "Generating PDF export... (This is a mock implementation)",
    });
    
    setTimeout(() => {
      toast({
        title: "Export Complete",
        description: "Your schematic has been exported to PDF successfully!",
      });
    }, 2000);
  }, [toast]);

  const handleSaveLocal = useCallback(() => {
    // Mock local save functionality
    const diagramData = {
      elements: canvasElements,
      settings: {
        discipline: activeDiscipline,
        zoomLevel,
        showGrid
      },
      timestamp: new Date().toISOString()
    };
    
    toast({
      title: "Saved Locally",
      description: `Diagram saved with ${canvasElements.length} components`,
    });
  }, [canvasElements, activeDiscipline, zoomLevel, showGrid, toast]);

  const handleSaveCloud = useCallback(() => {
    // Mock cloud save functionality
    toast({
      title: "Cloud Save",
      description: "Saving to cloud storage... (Mock implementation)",
    });
  }, [toast]);

  const handleZoomIn = () => {
    setZoomLevel(prev => Math.min(prev + 25, 300));
  };

  const handleZoomOut = () => {
    setZoomLevel(prev => Math.max(prev - 25, 25));
  };

  return (
    <div className="h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center space-x-4">
          <h1 className="text-xl font-bold text-slate-800">Engineering Schematic Designer</h1>
          <Badge variant="secondary" className="bg-blue-100 text-blue-800">
            {activeDiscipline.charAt(0).toUpperCase() + activeDiscipline.slice(1)} Engineering
          </Badge>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button variant="ghost" size="sm" onClick={handleZoomOut}>
            <ZoomOut className="w-4 h-4" />
          </Button>
          <span className="text-sm text-slate-600 min-w-[60px] text-center">{zoomLevel}%</span>
          <Button variant="ghost" size="sm" onClick={handleZoomIn}>
            <ZoomIn className="w-4 h-4" />
          </Button>
          <Separator orientation="vertical" className="h-6" />
          <Button variant="ghost" size="sm" onClick={() => setShowGrid(!showGrid)}>
            <Grid3x3 className={`w-4 h-4 ${showGrid ? 'text-blue-600' : 'text-slate-400'}`} />
          </Button>
          <Button variant="ghost" size="sm">
            <Layers3 className="w-4 h-4" />
          </Button>
          <Separator orientation="vertical" className="h-6" />
          <Button variant="ghost" size="sm">
            <FolderOpen className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={handleSaveLocal}>
            <Save className="w-4 h-4" />
          </Button>
          <Button variant="default" size="sm" onClick={handleExportPDF} className="bg-slate-800 hover:bg-slate-700">
            <Download className="w-4 h-4 mr-2" />
            Export PDF
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar - Component Palette */}
        <div className="w-64 bg-white border-r border-slate-200 flex flex-col">
          <ComponentPalette 
            activeDiscipline={activeDiscipline}
            setActiveDiscipline={setActiveDiscipline}
            selectedComponent={selectedComponent}
            setSelectedComponent={setSelectedComponent}
          />
        </div>

        {/* Center - Canvas Area */}
        <div className="flex-1 flex flex-col">
          <Toolbar 
            selectedTool={selectedTool}
            setSelectedTool={setSelectedTool}
          />
          <div className="flex-1 relative">
            <DrawingCanvas
              ref={canvasRef}
              selectedTool={selectedTool}
              selectedComponent={selectedComponent}
              elements={canvasElements}
              setElements={setCanvasElements}
              showGrid={showGrid}
              zoomLevel={zoomLevel}
            />
          </div>
        </div>

        {/* Right Sidebar - Properties Panel */}
        <div className="w-72 bg-white border-l border-slate-200">
          <PropertiesPanel 
            selectedElement={selectedComponent}
            canvasElements={canvasElements}
            setCanvasElements={setCanvasElements}
          />
        </div>
      </div>
    </div>
  );
};

export default DiagramEditor;