import {
  BrickWall,
  Factory,
  Flame,
  Hammer,
  HardHat,
  LayoutGrid,
  Package,
  PaintRoller,
  Sparkles,
  Trees,
  Truck,
  Utensils,
  Wheat,
  Wrench,
  Zap,
} from 'lucide-react';

const ICON_MAP = {
  BrickWall,
  Zap,
  Wrench,
  Hammer,
  PaintRoller,
  Flame,
  HardHat,
  LayoutGrid,
  Sparkles,
  Truck,
  Trees,
  Package,
  Wheat,
  Factory,
  Utensils,
};

export function CategoryIcon({
  name,
  className = 'h-6 w-6',
}: {
  name: string;
  className?: string;
}) {
  const Icon = ICON_MAP[name as keyof typeof ICON_MAP] || Wrench;
  return <Icon className={className} aria-hidden="true" />;
}
