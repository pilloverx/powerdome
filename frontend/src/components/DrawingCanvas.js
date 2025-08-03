import React, { forwardRef, useRef, useEffect, useState, useCallback } from 'react';
import { useToast } from '../hooks/use-toast';

const DrawingCanvas = forwardRef(({ 
  selectedTool, 
  selectedComponent, 
  elements, 
  setElements,
  showGrid,
  zoomLevel 
}, ref) => {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPoint, setStartPoint] = useState(null);
  const [currentPath, setCurrentPath] = useState([]);
  const [draggedElement, setDraggedElement] = useState(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const { toast } = useToast();

  // Initialize canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const container = containerRef.current;
    
    // Set canvas size
    canvas.width = container.offsetWidth;
    canvas.height = container.offsetHeight;
    
    // Set initial canvas properties
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#374151';
    ctx.lineWidth = 2;
    
  }, []);

  // Redraw canvas when elements change
  useEffect(() => {
    redrawCanvas();
  }, [elements, showGrid, zoomLevel]);

  const redrawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Apply zoom transformation
    ctx.save();
    const scale = zoomLevel / 100;
    ctx.scale(scale, scale);

    // Draw grid if enabled
    if (showGrid) {
      drawGrid(ctx, canvas.width / scale, canvas.height / scale);
    }

    // Draw all elements
    elements.forEach(element => {
      drawElement(ctx, element);
    });

    // Draw current path if drawing
    if (isDrawing && currentPath.length > 1) {
      ctx.beginPath();
      ctx.moveTo(currentPath[0].x, currentPath[0].y);
      for (let i = 1; i < currentPath.length; i++) {
        ctx.lineTo(currentPath[i].x, currentPath[i].y);
      }
      ctx.stroke();
    }

    ctx.restore();
  }, [elements, showGrid, zoomLevel, isDrawing, currentPath]);

  const drawGrid = (ctx, width, height) => {
    const gridSize = 20;
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    
    // Vertical lines
    for (let x = 0; x <= width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    
    // Horizontal lines
    for (let y = 0; y <= height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
  };

  const drawElement = (ctx, element) => {
    ctx.strokeStyle = element.color || '#374151';
    ctx.fillStyle = element.fillColor || '#f3f4f6';
    ctx.lineWidth = element.strokeWidth || 2;

    switch (element.type) {
      case 'component':
        drawComponent(ctx, element);
        break;
      case 'line':
        drawLine(ctx, element);
        break;
      case 'rectangle':
        drawRectangle(ctx, element);
        break;
      case 'circle':
        drawCircle(ctx, element);
        break;
      case 'measurement':
        drawMeasurement(ctx, element);
        break;
      default:
        break;
    }
  };

  const drawComponent = (ctx, element) => {
    // Draw component as a rectangle with icon placeholder
    const { x, y, width = 40, height = 40 } = element;
    
    ctx.fillRect(x - width/2, y - height/2, width, height);
    ctx.strokeRect(x - width/2, y - height/2, width, height);
    
    // Draw component name
    ctx.fillStyle = '#374151';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(element.name || 'Component', x, y + height/2 + 15);
  };

  const drawLine = (ctx, element) => {
    ctx.beginPath();
    ctx.moveTo(element.startX, element.startY);
    ctx.lineTo(element.endX, element.endY);
    ctx.stroke();
  };

  const drawRectangle = (ctx, element) => {
    const { x, y, width, height } = element;
    ctx.fillRect(x, y, width, height);
    ctx.strokeRect(x, y, width, height);
  };

  const drawCircle = (ctx, element) => {
    const { x, y, radius } = element;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);
    ctx.fill();
    ctx.stroke();
  };

  const drawMeasurement = (ctx, element) => {
    const { startX, startY, endX, endY, value } = element;
    
    // Draw measurement line
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();
    
    // Draw measurement text
    ctx.fillStyle = '#dc2626';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    const midX = (startX + endX) / 2;
    const midY = (startY + endY) / 2;
    ctx.fillText(value || '0mm', midX, midY - 5);
    
    // Draw arrow heads
    drawArrowHead(ctx, startX, startY, endX, endY);
    drawArrowHead(ctx, endX, endY, startX, startY);
  };

  const drawArrowHead = (ctx, x1, y1, x2, y2) => {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const arrowLength = 8;
    
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(
      x1 - arrowLength * Math.cos(angle - Math.PI / 6),
      y1 - arrowLength * Math.sin(angle - Math.PI / 6)
    );
    ctx.moveTo(x1, y1);
    ctx.lineTo(
      x1 - arrowLength * Math.cos(angle + Math.PI / 6),
      y1 - arrowLength * Math.sin(angle + Math.PI / 6)
    );
    ctx.stroke();
  };

  const getMousePos = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scale = zoomLevel / 100;
    
    return {
      x: (e.clientX - rect.left) / scale,
      y: (e.clientY - rect.top) / scale
    };
  };

  const handleMouseDown = (e) => {
    const pos = getMousePos(e);
    
    switch (selectedTool) {
      case 'select':
        handleSelectStart(pos);
        break;
      case 'line':
      case 'rectangle':
      case 'circle':
      case 'measurement':
        setIsDrawing(true);
        setStartPoint(pos);
        break;
      case 'pen':
        setIsDrawing(true);
        setCurrentPath([pos]);
        break;
      case 'component':
        if (selectedComponent) {
          placeComponent(pos);
        }
        break;
      default:
        break;
    }
  };

  const handleMouseMove = (e) => {
    if (!isDrawing && !draggedElement) return;
    
    const pos = getMousePos(e);
    
    if (draggedElement) {
      // Handle dragging existing element
      const newElements = elements.map(element => {
        if (element.id === draggedElement.id) {
          return {
            ...element,
            x: pos.x - offset.x,
            y: pos.y - offset.y
          };
        }
        return element;
      });
      setElements(newElements);
    } else if (selectedTool === 'pen' && isDrawing) {
      setCurrentPath(prev => [...prev, pos]);
    }
    
    redrawCanvas();
  };

  const handleMouseUp = (e) => {
    if (!isDrawing && !draggedElement) return;
    
    const pos = getMousePos(e);
    
    if (draggedElement) {
      setDraggedElement(null);
      setOffset({ x: 0, y: 0 });
      return;
    }
    
    setIsDrawing(false);
    
    if (selectedTool === 'pen' && currentPath.length > 1) {
      const newElement = {
        id: Date.now(),
        type: 'path',
        path: currentPath,
        color: '#374151',
        strokeWidth: 2
      };
      setElements(prev => [...prev, newElement]);
      setCurrentPath([]);
    } else if (startPoint) {
      createShapeElement(pos);
    }
  };

  const handleSelectStart = (pos) => {
    // Find element at position
    const element = elements.find(el => isPointInElement(pos, el));
    if (element) {
      setDraggedElement(element);
      setOffset({
        x: pos.x - element.x,
        y: pos.y - element.y
      });
    }
  };

  const isPointInElement = (point, element) => {
    switch (element.type) {
      case 'component':
        const width = element.width || 40;
        const height = element.height || 40;
        return point.x >= element.x - width/2 && 
               point.x <= element.x + width/2 &&
               point.y >= element.y - height/2 && 
               point.y <= element.y + height/2;
      default:
        return false;
    }
  };

  const createShapeElement = (endPos) => {
    if (!startPoint) return;

    const newElement = {
      id: Date.now(),
      startX: startPoint.x,
      startY: startPoint.y,
      endX: endPos.x,
      endY: endPos.y,
      color: '#374151',
      strokeWidth: 2
    };

    switch (selectedTool) {
      case 'line':
        newElement.type = 'line';
        break;
      case 'rectangle':
        newElement.type = 'rectangle';
        newElement.x = Math.min(startPoint.x, endPos.x);
        newElement.y = Math.min(startPoint.y, endPos.y);
        newElement.width = Math.abs(endPos.x - startPoint.x);
        newElement.height = Math.abs(endPos.y - startPoint.y);
        break;
      case 'circle':
        newElement.type = 'circle';
        newElement.x = startPoint.x;
        newElement.y = startPoint.y;
        newElement.radius = Math.sqrt(
          Math.pow(endPos.x - startPoint.x, 2) + 
          Math.pow(endPos.y - startPoint.y, 2)
        );
        break;
      case 'measurement':
        newElement.type = 'measurement';
        const distance = Math.sqrt(
          Math.pow(endPos.x - startPoint.x, 2) + 
          Math.pow(endPos.y - startPoint.y, 2)
        );
        newElement.value = `${Math.round(distance)}mm`;
        break;
      default:
        return;
    }

    setElements(prev => [...prev, newElement]);
    setStartPoint(null);
  };

  const placeComponent = (pos) => {
    const newElement = {
      id: Date.now(),
      type: 'component',
      name: selectedComponent.name,
      category: selectedComponent.category,
      x: pos.x,
      y: pos.y,
      width: 40,
      height: 40,
      color: '#374151',
      fillColor: '#f3f4f6'
    };

    setElements(prev => [...prev, newElement]);
    
    toast({
      title: "Component Added",
      description: `${selectedComponent.name} placed on canvas`,
    });
  };

  return (
    <div 
      ref={containerRef}
      className="w-full h-full relative bg-white overflow-hidden"
      style={{ cursor: selectedTool === 'pen' ? 'crosshair' : 'default' }}
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={() => {
          setIsDrawing(false);
          setDraggedElement(null);
        }}
      />
    </div>
  );
});

DrawingCanvas.displayName = 'DrawingCanvas';

export default DrawingCanvas;