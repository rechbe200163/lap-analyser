import { Json } from '@/core/database.types';
import { Point } from '@/track-outline/track-outline';

interface RawPoint {
  x: number;
  z: number;
}

function isRawPoint(v: unknown): v is RawPoint {
  return (
    typeof v === 'object' &&
    v !== null &&
    typeof (v as RawPoint).x === 'number' &&
    typeof (v as RawPoint).z === 'number'
  );
}

export function parseOutline(json: Json | null): Point[] {
  if (!Array.isArray(json)) return [];
  const items: unknown[] = json;
  return items.filter(isRawPoint).map((p) => ({ x: p.x, y: p.z }));
}
