import {
  Activity,
  Cable,
  CircleDot,
  Cog,
  Cpu,
  Droplets,
  Factory,
  Flame,
  Gauge,
  Package,
  Plane,
  Settings,
  ShieldCheck,
  Ship,
  SlidersHorizontal,
  Wrench,
  Zap,
} from "lucide-react";

interface CategoryIconProps {
  categoryOrIcon: string;
  className?: string;
}

export default function CategoryIcon({
  categoryOrIcon,
  className = "h-5 w-5",
}: CategoryIconProps) {
  const key = (categoryOrIcon || "").toLowerCase();

  if (key.includes("plane") || key.includes("aircraft") || key.includes("aviation")) {
    return <Plane className={className} />;
  }
  if (key.includes("zap") || key.includes("turbine") || key.includes("power")) {
    return <Zap className={className} />;
  }
  if (key.includes("droplet") || key.includes("fuel") || key.includes("pump") || key.includes("hydraulic")) {
    return <Droplets className={className} />;
  }
  if (key.includes("cable") || key.includes("wire") || key.includes("harness")) {
    return <Cable className={className} />;
  }
  if (key.includes("cpu") || key.includes("avionics") || key.includes("electronic")) {
    return <Cpu className={className} />;
  }
  if (key.includes("slider") || key.includes("valve") || key.includes("actuator")) {
    return <SlidersHorizontal className={className} />;
  }
  if (key.includes("cog") || key.includes("bearing") || key.includes("transmission")) {
    return <Cog className={className} />;
  }
  if (key.includes("gauge") || key.includes("sensor") || key.includes("instrument")) {
    return <Gauge className={className} />;
  }
  if (key.includes("flame") || key.includes("oil")) {
    return <Flame className={className} />;
  }
  if (key.includes("ship") || key.includes("marine")) {
    return <Ship className={className} />;
  }
  if (key.includes("factory") || key.includes("industrial")) {
    return <Factory className={className} />;
  }
  if (key.includes("shield") || key.includes("defense")) {
    return <ShieldCheck className={className} />;
  }
  if (key.includes("wrench")) {
    return <Wrench className={className} />;
  }
  if (key.includes("settings")) {
    return <Settings className={className} />;
  }
  if (key.includes("circle")) {
    return <CircleDot className={className} />;
  }
  if (key.includes("activity")) {
    return <Activity className={className} />;
  }

  return <Package className={className} />;
}
