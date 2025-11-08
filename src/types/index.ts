export interface Location {
  lat: number;
  lon: number;
  display_name: string;
}

export interface Waypoint {
  id: string;
  location: Location | null;
  query: string;
}

export interface RouteSegment {
  distance: number;
  duration: number;
  from: string;
  to: string;
}

export interface RouteInfo {
  totalDistance: number;
  totalDuration: number;
  segments: RouteSegment[];
  instructions: string[];
}

export type TransportMode = 'driving' | 'cycling' | 'foot';
