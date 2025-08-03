import { 
  Cog, 
  Zap, 
  Building2, 
  Wrench,
  Settings2,
  CircuitBoard,
  Hammer,
  Bolt,
  Cpu,
  Battery,
  Home,
  Construction,
  Gauge,
  Compass,
  Ruler,
  Triangle
} from 'lucide-react';

export const mockComponents = {
  mechanical: {
    name: 'Mechanical Engineering',
    categories: [
      {
        name: 'Gears & Transmission',
        icon: Cog,
        components: [
          { id: 'm1', name: 'Spur Gear', icon: Cog, category: 'gears' },
          { id: 'm2', name: 'Helical Gear', icon: Settings2, category: 'gears' },
          { id: 'm3', name: 'Bevel Gear', icon: Cog, category: 'gears' },
          { id: 'm4', name: 'Worm Gear', icon: Settings2, category: 'gears' },
          { id: 'm5', name: 'Belt Drive', icon: Compass, category: 'transmission' },
          { id: 'm6', name: 'Chain Drive', icon: Bolt, category: 'transmission' }
        ]
      },
      {
        name: 'Bearings & Fasteners',
        icon: Bolt,
        components: [
          { id: 'm7', name: 'Ball Bearing', icon: Bolt, category: 'bearings' },
          { id: 'm8', name: 'Roller Bearing', icon: Settings2, category: 'bearings' },
          { id: 'm9', name: 'Thrust Bearing', icon: Bolt, category: 'bearings' },
          { id: 'm10', name: 'Hex Bolt', icon: Wrench, category: 'fasteners' },
          { id: 'm11', name: 'Lock Nut', icon: Settings2, category: 'fasteners' },
          { id: 'm12', name: 'Washer', icon: Bolt, category: 'fasteners' }
        ]
      },
      {
        name: 'Mechanisms',
        icon: Wrench,
        components: [
          { id: 'm13', name: 'Linkage', icon: Wrench, category: 'mechanisms' },
          { id: 'm14', name: 'Cam', icon: Settings2, category: 'mechanisms' },
          { id: 'm15', name: 'Spring', icon: Gauge, category: 'mechanisms' },
          { id: 'm16', name: 'Piston', icon: Hammer, category: 'mechanisms' },
          { id: 'm17', name: 'Valve', icon: Settings2, category: 'mechanisms' },
          { id: 'm18', name: 'Coupling', icon: Bolt, category: 'mechanisms' }
        ]
      }
    ]
  },
  electrical: {
    name: 'Electrical Engineering',
    categories: [
      {
        name: 'Basic Components',
        icon: Zap,
        components: [
          { id: 'e1', name: 'Resistor', icon: Zap, category: 'passive' },
          { id: 'e2', name: 'Capacitor', icon: Battery, category: 'passive' },
          { id: 'e3', name: 'Inductor', icon: Zap, category: 'passive' },
          { id: 'e4', name: 'Diode', icon: Zap, category: 'semiconductor' },
          { id: 'e5', name: 'LED', icon: Zap, category: 'semiconductor' },
          { id: 'e6', name: 'Transistor', icon: Cpu, category: 'semiconductor' }
        ]
      },
      {
        name: 'Power & Control',
        icon: Battery,
        components: [
          { id: 'e7', name: 'Battery', icon: Battery, category: 'power' },
          { id: 'e8', name: 'Transformer', icon: Zap, category: 'power' },
          { id: 'e9', name: 'Motor', icon: Settings2, category: 'machines' },
          { id: 'e10', name: 'Generator', icon: Zap, category: 'machines' },
          { id: 'e11', name: 'Switch', icon: Settings2, category: 'control' },
          { id: 'e12', name: 'Relay', icon: CircuitBoard, category: 'control' }
        ]
      },
      {
        name: 'Integrated Circuits',
        icon: Cpu,
        components: [
          { id: 'e13', name: 'Op-Amp', icon: Cpu, category: 'analog' },
          { id: 'e14', name: 'Logic Gate', icon: CircuitBoard, category: 'digital' },
          { id: 'e15', name: 'Microcontroller', icon: Cpu, category: 'digital' },
          { id: 'e16', name: 'Memory', icon: CircuitBoard, category: 'digital' },
          { id: 'e17', name: 'Timer IC', icon: Cpu, category: 'analog' },
          { id: 'e18', name: 'Voltage Regulator', icon: Zap, category: 'power' }
        ]
      }
    ]
  },
  civil: {
    name: 'Civil Engineering',
    categories: [
      {
        name: 'Structural Elements',
        icon: Building2,
        components: [
          { id: 'c1', name: 'I-Beam', icon: Construction, category: 'structural' },
          { id: 'c2', name: 'Column', icon: Building2, category: 'structural' },
          { id: 'c3', name: 'Slab', icon: Home, category: 'structural' },
          { id: 'c4', name: 'Foundation', icon: Construction, category: 'structural' },
          { id: 'c5', name: 'Truss', icon: Triangle, category: 'structural' },
          { id: 'c6', name: 'Arch', icon: Construction, category: 'structural' }
        ]
      },
      {
        name: 'Building Systems',
        icon: Home,
        components: [
          { id: 'c7', name: 'Door', icon: Home, category: 'building' },
          { id: 'c8', name: 'Window', icon: Home, category: 'building' },
          { id: 'c9', name: 'Stair', icon: Construction, category: 'building' },
          { id: 'c10', name: 'Elevator', icon: Building2, category: 'building' },
          { id: 'c11', name: 'Ramp', icon: Construction, category: 'building' },
          { id: 'c12', name: 'Wall', icon: Home, category: 'building' }
        ]
      },
      {
        name: 'Infrastructure',
        icon: Construction,
        components: [
          { id: 'c13', name: 'Road', icon: Construction, category: 'infrastructure' },
          { id: 'c14', name: 'Bridge', icon: Building2, category: 'infrastructure' },
          { id: 'c15', name: 'Tunnel', icon: Construction, category: 'infrastructure' },
          { id: 'c16', name: 'Pipe', icon: Settings2, category: 'utilities' },
          { id: 'c17', name: 'Manhole', icon: Construction, category: 'utilities' },
          { id: 'c18', name: 'Drainage', icon: Settings2, category: 'utilities' }
        ]
      }
    ]
  }
};