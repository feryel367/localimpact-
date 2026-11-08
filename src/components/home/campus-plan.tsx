import Link from "next/link";
import type { Place } from "@/domain/report/catalog";
import { PLACE_LABELS } from "@/lib/labels";

type Building = { place: Place; x: number; y: number; width: number; height: number };

const BUILDINGS: Building[] = [
  { place: "BLOCK_A", x: 40, y: 40, width: 150, height: 90 },
  { place: "BLOCK_B", x: 40, y: 150, width: 150, height: 90 },
  { place: "AMPHITHEATER", x: 215, y: 40, width: 170, height: 110 },
  { place: "LIBRARY", x: 410, y: 40, width: 200, height: 110 },
  { place: "LABS", x: 215, y: 175, width: 170, height: 75 },
  { place: "CAFETERIA", x: 410, y: 175, width: 85, height: 150 },
  { place: "SPORTS_HALL", x: 510, y: 175, width: 100, height: 150 },
  { place: "RESIDENCE", x: 40, y: 265, width: 150, height: 115 },
  { place: "ENTRANCE", x: 215, y: 270, width: 170, height: 55 },
  { place: "PARKING", x: 215, y: 340, width: 395, height: 40 },
];

const MIN_RADIUS = 7;
const RADIUS_PER_REPORT = 2.5;
const MAX_RADIUS = 18;

function BuildingLink({ building, open }: { building: Building; open: number }) {
  const { place, x, y, width, height } = building;
  const label = PLACE_LABELS[place];
  const centerX = x + width / 2;
  const centerY = y + height / 2;
  const radius = Math.min(MIN_RADIUS + open * RADIUS_PER_REPORT, MAX_RADIUS);

  return (
    <Link
      href={`/reports?place=${place}`}
      prefetch={false}
      aria-label={`${label} : ${open} signalement${open > 1 ? "s" : ""} ouvert${open > 1 ? "s" : ""}`}
      className="group"
    >
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx="6"
        className="fill-card stroke-foreground transition-colors group-hover:fill-volt"
        strokeWidth="2"
      />
      <text x={x + 8} y={y + 16} className="fill-foreground font-mono text-[10.5px]">
        {label}
      </text>
      {open > 0 && (
        <>
          <circle cx={centerX} cy={centerY + 6} r={radius} className="pin-ping fill-signal" />
          <circle cx={centerX} cy={centerY + 6} r={radius} className="fill-signal stroke-foreground" strokeWidth="2" />
          <text
            x={centerX}
            y={centerY + 10.5}
            textAnchor="middle"
            className="fill-foreground font-mono text-[12px] font-medium"
          >
            {open}
          </text>
        </>
      )}
    </Link>
  );
}

export function CampusPlan({ openByPlace }: { openByPlace: Partial<Record<Place, number>> }) {
  return (
    <svg viewBox="0 0 640 420" role="group" aria-label="Plan du campus et signalements ouverts par lieu" className="h-auto w-full">
      <rect x="10" y="10" width="620" height="400" rx="12" className="fill-secondary stroke-foreground" strokeWidth="2" />
      {BUILDINGS.map((building) => (
        <BuildingLink key={building.place} building={building} open={openByPlace[building.place] ?? 0} />
      ))}
    </svg>
  );
}
