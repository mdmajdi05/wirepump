import {
  Activity,
  Cable,
  CircleDot,
  Cog,
  Cpu,
  Droplets,
  Factory,
  Filter,
  Flame,
  Gauge,
  Package,
  Plane,
  Radio,
  Settings,
  ShieldCheck,
  Ship,
  SlidersHorizontal,
  Thermometer,
  Wind,
  Wrench,
  Zap,
} from "lucide-react";

interface CategoryIconProps {
  categoryOrIcon: string;
  className?: string;
  strokeWidth?: number;
}

export default function CategoryIcon({
  categoryOrIcon,
  className = "h-5 w-5",
  strokeWidth = 1.5,
}: CategoryIconProps) {
  const key = (categoryOrIcon || "").toLowerCase();

  if (key.includes("plane") || key.includes("aircraft") || key.includes("aviation") || key.includes("airframe")) {
    return <Plane className={className} strokeWidth={strokeWidth} />;
  }
  if (key.includes("thermo") || key.includes("heat") || key.includes("thermal")) {
    return <Thermometer className={className} strokeWidth={strokeWidth} />;
  }
  if (key.includes("filter") || key.includes("seal") || key.includes("consumable")) {
    return <Filter className={className} strokeWidth={strokeWidth} />;
  }
  if (key.includes("compress") || key.includes("wind") || key.includes("air data") || key.includes("altimeter")) {
    return <Wind className={className} strokeWidth={strokeWidth} />;
  }
  if (key.includes("antenna") || key.includes("radio") || key.includes("rf") || key.includes("radar") || key.includes("transponder")) {
    return <Radio className={className} strokeWidth={strokeWidth} />;
  }
  if (key.includes("zap") || key.includes("turbine") || key.includes("power") || key.includes("motor") || key.includes("electric")) {
    return <Zap className={className} strokeWidth={strokeWidth} />;
  }
  if (key.includes("droplet") || key.includes("fuel") || key.includes("pump") || key.includes("hydraulic") || key.includes("pipe") || key.includes("piping") || key.includes("fitting") || key.includes("oil")) {
    return <Droplets className={className} strokeWidth={strokeWidth} />;
  }
  if (key.includes("cable") || key.includes("wire") || key.includes("harness")) {
    return <Cable className={className} strokeWidth={strokeWidth} />;
  }
  if (key.includes("cpu") || key.includes("avionics") || key.includes("electronic") || key.includes("automation") || key.includes("control") || key.includes("plc")) {
    return <Cpu className={className} strokeWidth={strokeWidth} />;
  }
  if (key.includes("slider") || key.includes("valve") || key.includes("actuator")) {
    return <SlidersHorizontal className={className} strokeWidth={strokeWidth} />;
  }
  if (key.includes("cog") || key.includes("bearing") || key.includes("transmission") || key.includes("gear")) {
    return <Cog className={className} strokeWidth={strokeWidth} />;
  }
  if (key.includes("gauge") || key.includes("sensor") || key.includes("instrument") || key.includes("test") || key.includes("analyzer")) {
    return <Gauge className={className} strokeWidth={strokeWidth} />;
  }
  if (key.includes("flame")) {
    return <Flame className={className} strokeWidth={strokeWidth} />;
  }
  if (key.includes("ship") || key.includes("marine")) {
    return <Ship className={className} strokeWidth={strokeWidth} />;
  }
  if (key.includes("factory") || key.includes("industrial")) {
    return <Factory className={className} strokeWidth={strokeWidth} />;
  }
  if (key.includes("shield") || key.includes("defense")) {
    return <ShieldCheck className={className} strokeWidth={strokeWidth} />;
  }
  if (key.includes("wrench")) {
    return <Wrench className={className} strokeWidth={strokeWidth} />;
  }
  if (key.includes("settings")) {
    return <Settings className={className} strokeWidth={strokeWidth} />;
  }
  if (key.includes("circle")) {
    return <CircleDot className={className} strokeWidth={strokeWidth} />;
  }
  if (key.includes("activity")) {
    return <Activity className={className} strokeWidth={strokeWidth} />;
  }

  return <Package className={className} strokeWidth={strokeWidth} />;
}
