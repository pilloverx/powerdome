import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { ScrollArea } from './ui/scroll-area';
import { 
  Cog, 
  Zap, 
  Building2, 
  Wrench,
  Cpu,
  Home,
  Settings2,
  CircuitBoard,
  Hammer
} from 'lucide-react';
import { mockComponents } from '../data/mockComponents';

const ComponentPalette = ({ 
  activeDiscipline, 
  setActiveDiscipline, 
  selectedComponent, 
  setSelectedComponent 
}) => {
  const disciplines = [
    { id: 'mechanical', name: 'Mechanical', icon: Cog, color: 'bg-orange-100 text-orange-800' },
    { id: 'electrical', name: 'Electrical', icon: Zap, color: 'bg-blue-100 text-blue-800' },
    { id: 'civil', name: 'Civil', icon: Building2, color: 'bg-green-100 text-green-800' }
  ];

  const handleComponentSelect = (component) => {
    setSelectedComponent(component);
  };

  const currentDiscipline = disciplines.find(d => d.id === activeDiscipline);

  return (
    <div className="flex flex-col h-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Wrench className="w-5 h-5" />
          Component Library
        </CardTitle>
      </CardHeader>
      
      <div className="px-4 pb-3">
        <Tabs value={activeDiscipline} onValueChange={setActiveDiscipline} className="w-full">
          <TabsList className="grid w-full grid-cols-3 h-auto p-1">
            {disciplines.map((discipline) => {
              const Icon = discipline.icon;
              return (
                <TabsTrigger 
                  key={discipline.id} 
                  value={discipline.id} 
                  className="flex flex-col gap-1 py-2 px-1 text-xs"
                >
                  <Icon className="w-4 h-4" />
                  <span className="truncate">{discipline.name}</span>
                </TabsTrigger>
              );
            })}
          </TabsList>
        </Tabs>
      </div>

      <ScrollArea className="flex-1 px-4">
        <div className="space-y-4 pb-4">
          {mockComponents[activeDiscipline]?.categories.map((category) => (
            <Card key={category.name} className="border border-slate-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <category.icon className="w-4 h-4" />
                  {category.name}
                  <Badge variant="secondary" className="text-xs">
                    {category.components.length}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="grid grid-cols-2 gap-2">
                  {category.components.map((component) => (
                    <Button
                      key={component.id}
                      variant={selectedComponent?.id === component.id ? "default" : "ghost"}
                      size="sm"
                      className="h-16 flex flex-col gap-1 p-2 text-xs"
                      onClick={() => handleComponentSelect(component)}
                    >
                      <div className="w-8 h-8 bg-slate-100 rounded-md flex items-center justify-center">
                        <component.icon className="w-5 h-5 text-slate-600" />
                      </div>
                      <span className="truncate text-[10px] leading-tight text-center">
                        {component.name}
                      </span>
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </ScrollArea>
      
      {selectedComponent && (
        <div className="p-4 bg-slate-50 border-t border-slate-200">
          <div className="text-xs text-slate-600 mb-1">Selected Component</div>
          <div className="flex items-center gap-2">
            <selectedComponent.icon className="w-4 h-4 text-slate-700" />
            <span className="text-sm font-medium text-slate-800">{selectedComponent.name}</span>
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Drag to canvas or click to place
          </div>
        </div>
      )}
    </div>
  );
};

export default ComponentPalette;