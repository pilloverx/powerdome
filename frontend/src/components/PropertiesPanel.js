import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Slider } from './ui/slider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { ScrollArea } from './ui/scroll-area';
import { 
  Settings, 
  Layers,
  Palette,
  Info,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Trash2
} from 'lucide-react';

const PropertiesPanel = ({ selectedElement, canvasElements, setCanvasElements }) => {
  const [layerVisibility, setLayerVisibility] = useState({
    components: true,
    dimensions: true,
    annotations: true,
    construction: true
  });

  const handlePropertyChange = (property, value) => {
    if (!selectedElement) return;
    
    const updatedElements = canvasElements.map(element => 
      element.id === selectedElement.id 
        ? { ...element, [property]: value }
        : element
    );
    
    setCanvasElements(updatedElements);
  };

  const handleLayerToggle = (layerName) => {
    setLayerVisibility(prev => ({
      ...prev,
      [layerName]: !prev[layerName]
    }));
  };

  const elementStats = {
    total: canvasElements.length,
    components: canvasElements.filter(el => el.type === 'component').length,
    shapes: canvasElements.filter(el => ['line', 'rectangle', 'circle'].includes(el.type)).length,
    measurements: canvasElements.filter(el => el.type === 'measurement').length
  };

  return (
    <div className="flex flex-col h-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Settings className="w-5 h-5" />
          Properties & Layers
        </CardTitle>
      </CardHeader>

      <div className="flex-1 px-4">
        <Tabs defaultValue="properties" className="h-full">
          <TabsList className="grid w-full grid-cols-3 mb-4">
            <TabsTrigger value="properties" className="text-xs">
              Properties
            </TabsTrigger>
            <TabsTrigger value="layers" className="text-xs">
              Layers
            </TabsTrigger>
            <TabsTrigger value="info" className="text-xs">
              Info
            </TabsTrigger>
          </TabsList>

          <TabsContent value="properties" className="space-y-4 h-full">
            {selectedElement ? (
              <ScrollArea className="h-full">
                <div className="space-y-4 pr-3">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm">Element Properties</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div>
                        <Label htmlFor="elementName" className="text-xs">Name</Label>
                        <Input
                          id="elementName"
                          value={selectedElement.name || ''}
                          onChange={(e) => handlePropertyChange('name', e.target.value)}
                          className="h-8 text-sm"
                          placeholder="Element name"
                        />
                      </div>

                      {selectedElement.type === 'component' && (
                        <>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <Label htmlFor="elementWidth" className="text-xs">Width</Label>
                              <Input
                                id="elementWidth"
                                type="number"
                                value={selectedElement.width || 40}
                                onChange={(e) => handlePropertyChange('width', parseInt(e.target.value))}
                                className="h-8 text-sm"
                              />
                            </div>
                            <div>
                              <Label htmlFor="elementHeight" className="text-xs">Height</Label>
                              <Input
                                id="elementHeight"
                                type="number"
                                value={selectedElement.height || 40}
                                onChange={(e) => handlePropertyChange('height', parseInt(e.target.value))}
                                className="h-8 text-sm"
                              />
                            </div>
                          </div>
                        </>
                      )}

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <Label htmlFor="elementX" className="text-xs">X Position</Label>
                          <Input
                            id="elementX"
                            type="number"
                            value={Math.round(selectedElement.x || 0)}
                            onChange={(e) => handlePropertyChange('x', parseInt(e.target.value))}
                            className="h-8 text-sm"
                          />
                        </div>
                        <div>
                          <Label htmlFor="elementY" className="text-xs">Y Position</Label>
                          <Input
                            id="elementY"
                            type="number"
                            value={Math.round(selectedElement.y || 0)}
                            onChange={(e) => handlePropertyChange('y', parseInt(e.target.value))}
                            className="h-8 text-sm"
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <Palette className="w-4 h-4" />
                        Appearance
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div>
                        <Label className="text-xs">Stroke Color</Label>
                        <div className="flex gap-2 mt-1">
                          <Input
                            type="color"
                            value={selectedElement.color || '#374151'}
                            onChange={(e) => handlePropertyChange('color', e.target.value)}
                            className="w-12 h-8 p-1"
                          />
                          <Input
                            value={selectedElement.color || '#374151'}
                            onChange={(e) => handlePropertyChange('color', e.target.value)}
                            className="h-8 text-sm flex-1"
                            placeholder="#374151"
                          />
                        </div>
                      </div>

                      {selectedElement.type !== 'measurement' && (
                        <div>
                          <Label className="text-xs">Fill Color</Label>
                          <div className="flex gap-2 mt-1">
                            <Input
                              type="color"
                              value={selectedElement.fillColor || '#f3f4f6'}
                              onChange={(e) => handlePropertyChange('fillColor', e.target.value)}
                              className="w-12 h-8 p-1"
                            />
                            <Input
                              value={selectedElement.fillColor || '#f3f4f6'}
                              onChange={(e) => handlePropertyChange('fillColor', e.target.value)}
                              className="h-8 text-sm flex-1"
                              placeholder="#f3f4f6"
                            />
                          </div>
                        </div>
                      )}

                      <div>
                        <Label className="text-xs mb-2 block">Stroke Width: {selectedElement.strokeWidth || 2}px</Label>
                        <Slider
                          value={[selectedElement.strokeWidth || 2]}
                          onValueChange={([value]) => handlePropertyChange('strokeWidth', value)}
                          max={10}
                          min={1}
                          step={1}
                          className="w-full"
                        />
                      </div>
                    </CardContent>
                  </Card>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => console.log('Duplicate element')}
                    >
                      Duplicate
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      className="flex-1"
                      onClick={() => {
                        const updatedElements = canvasElements.filter(el => el.id !== selectedElement.id);
                        setCanvasElements(updatedElements);
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </ScrollArea>
            ) : (
              <div className="flex flex-col items-center justify-center h-64 text-slate-500">
                <Settings className="w-12 h-12 mb-3 opacity-50" />
                <p className="text-sm text-center">
                  Select an element to view and edit its properties
                </p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="layers" className="space-y-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Layers className="w-4 h-4" />
                  Drawing Layers
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(layerVisibility).map(([layerName, isVisible]) => (
                    <div key={layerName} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div 
                          className={`w-4 h-4 rounded border-2 ${
                            layerName === 'components' ? 'bg-blue-100 border-blue-400' :
                            layerName === 'dimensions' ? 'bg-red-100 border-red-400' :
                            layerName === 'annotations' ? 'bg-green-100 border-green-400' :
                            'bg-gray-100 border-gray-400'
                          }`}
                        />
                        <span className="text-sm capitalize">{layerName}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0"
                          onClick={() => handleLayerToggle(layerName)}
                        >
                          {isVisible ? 
                            <Eye className="w-3 h-3" /> : 
                            <EyeOff className="w-3 h-3 text-slate-400" />
                          }
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0"
                        >
                          <Lock className="w-3 h-3 text-slate-400" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Layer Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="outline" size="sm">
                    Add Layer
                  </Button>
                  <Button variant="outline" size="sm">
                    Merge Layers
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="info" className="space-y-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Info className="w-4 h-4" />
                  Canvas Statistics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-600">Total Elements:</span>
                    <Badge variant="secondary">{elementStats.total}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-600">Components:</span>
                    <Badge variant="outline">{elementStats.components}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-600">Shapes:</span>
                    <Badge variant="outline">{elementStats.shapes}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-600">Measurements:</span>
                    <Badge variant="outline">{elementStats.measurements}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Canvas Settings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-600">Grid Snap:</span>
                    <Badge variant="secondary">Enabled</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-600">Units:</span>
                    <Badge variant="outline">mm</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-600">Scale:</span>
                    <Badge variant="outline">1:1</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default PropertiesPanel;