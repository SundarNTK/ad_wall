import type { ComponentType } from "react";
import { BrickWall, Car, ChefHat, Droplets, Flame, Hammer, PaintRoller, Snowflake, Sparkles, Sprout, Wrench, Zap } from "lucide-react";

export type TradeIcon = ComponentType<{ className?: string; strokeWidth?: number }>;
export const TRADE_ICONS: Record<string, TradeIcon> = { Droplets, Zap, Hammer, PaintRoller, BrickWall, Snowflake, Wrench, Car, Flame, Sprout, ChefHat, Sparkles };
