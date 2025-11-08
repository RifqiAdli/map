import { TransportMode, RouteInfo, Waypoint } from '../types';

const OSRM_BASE = 'https://router.project-osrm.org';

interface OSRMResponse {
  code: string;
  routes: Array<{
    distance: number;
    duration: number;
    geometry: {
      coordinates: [number, number][];
    };
    legs: Array<{
      distance: number;
      duration: number;
      steps: Array<{
        maneuver: {
          instruction?: string;
        };
        name: string;
        distance: number;
        duration: number;
      }>;
    }>;
  }>;
}

export const calculateRoute = async (
  waypoints: Waypoint[],
  mode: TransportMode
): Promise<{ coordinates: [number, number][]; routeInfo: RouteInfo } | null> => {
  const validWaypoints = waypoints.filter((w) => w.location !== null);

  if (validWaypoints.length < 2) {
    throw new Error('At least 2 waypoints are required');
  }

  const coords = validWaypoints
    .map((w) => `${w.location!.lon},${w.location!.lat}`)
    .join(';');

  const profile = mode === 'driving' ? 'driving' : mode === 'cycling' ? 'cycling' : 'foot';

  try {
    const response = await fetch(
      `${OSRM_BASE}/route/v1/${profile}/${coords}?overview=full&geometries=geojson&steps=true`
    );

    if (!response.ok) {
      throw new Error('Failed to calculate route');
    }

    const data: OSRMResponse = await response.json();

    if (data.code !== 'Ok' || !data.routes || data.routes.length === 0) {
      throw new Error('No route found');
    }

    const route = data.routes[0];

    const coordinates: [number, number][] = route.geometry.coordinates.map(
      ([lon, lat]) => [lat, lon]
    );

    const segments = route.legs.map((leg, index) => ({
      distance: leg.distance,
      duration: leg.duration,
      from: validWaypoints[index].location!.display_name.split(',')[0],
      to: validWaypoints[index + 1].location!.display_name.split(',')[0],
    }));

    const instructions: string[] = [];
    route.legs.forEach((leg, legIndex) => {
      instructions.push(
        `Segment ${legIndex + 1}: ${segments[legIndex].from} → ${segments[legIndex].to}`
      );
      leg.steps.forEach((step, stepIndex) => {
        if (stepIndex === leg.steps.length - 1) return;
        const instruction =
          step.maneuver.instruction || `Continue on ${step.name || 'road'}`;
        const distance = (step.distance / 1000).toFixed(2);
        instructions.push(`  ${stepIndex + 1}. ${instruction} (${distance} km)`);
      });
    });

    const routeInfo: RouteInfo = {
      totalDistance: route.distance,
      totalDuration: route.duration,
      segments,
      instructions,
    };

    return { coordinates, routeInfo };
  } catch (error) {
    console.error('Error calculating route:', error);
    throw error;
  }
};
