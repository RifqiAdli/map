import { useState, useEffect } from 'react';
import { MapPin, Navigation, Plus, X, Locate, Layers } from 'lucide-react';

// Types
interface Location {
  lat: number;
  lon: number;
  display_name: string;
}

interface Waypoint {
  id: string;
  location: Location | null;
  query: string;
}

type TransportMode = 'driving' | 'walking' | 'cycling';
type MapLayer = 'street' | 'satellite' | 'terrain' | 'dark';

interface RouteInfo {
  distance: string;
  duration: string;
  instructions?: Array<{ location: [number, number], instruction: string, distance: string, roadName?: string }>;
}

// Map Layers Configuration
const MAP_LAYERS = {
  street: {
    name: 'Street',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '© OpenStreetMap contributors'
  },
  satellite: {
    name: 'Satellite',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: '© Esri'
  },
  terrain: {
    name: 'Terrain',
    url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    attribution: '© OpenTopoMap'
  },
  dark: {
    name: 'Dark',
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution: '© CartoDB'
  }
};

// Leaflet Hook
function useMap(elementId: string, initialLayer: MapLayer = 'street') {
  const [map, setMap] = useState<any>(null);
  const [markers, setMarkers] = useState<any[]>([]);
  const [routePolyline, setRoutePolyline] = useState<any>(null);
  const [tileLayer, setTileLayer] = useState<any>(null);
  const [instructionMarkers, setInstructionMarkers] = useState<any[]>([]);

  useEffect(() => {
    const L = (window as any).L;
    if (!L) return;

    const mapInstance = L.map(elementId).setView([51.505, -0.09], 13);
    
    const layer = L.tileLayer(MAP_LAYERS[initialLayer].url, {
      attribution: MAP_LAYERS[initialLayer].attribution,
      maxZoom: 19,
    }).addTo(mapInstance);

    setMap(mapInstance);
    setTileLayer(layer);

    return () => {
      mapInstance.remove();
    };
  }, [elementId]);

  const changeMapLayer = (layerType: MapLayer) => {
    if (!map || !tileLayer) return;
    
    const L = (window as any).L;
    map.removeLayer(tileLayer);
    
    const newLayer = L.tileLayer(MAP_LAYERS[layerType].url, {
      attribution: MAP_LAYERS[layerType].attribution,
      maxZoom: 19,
    }).addTo(map);
    
    setTileLayer(newLayer);
  };

  const addMarker = (lat: number, lon: number, index: number, total: number) => {
    if (!map) return;

    const L = (window as any).L;
    let markerColor = '#3b82f6';
    if (index === 0) markerColor = '#10b981';
    if (index === total - 1) markerColor = '#ef4444';

    const markerIcon = L.divIcon({
      className: 'custom-marker',
      html: `<div style="background-color: ${markerColor}; width: 30px; height: 30px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); border: 3px solid white; box-shadow: 0 2px 5px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center;">
        <span style="transform: rotate(45deg); color: white; font-weight: bold; font-size: 14px;">${index + 1}</span>
      </div>`,
      iconSize: [30, 30],
      iconAnchor: [15, 30],
    });

    const marker = L.marker([lat, lon], { icon: markerIcon }).addTo(map);
    setMarkers((prev) => [...prev, marker]);
  };

  const clearMarkers = () => {
    markers.forEach((marker) => marker.remove());
    setMarkers([]);
  };

  const addInstructionMarkers = (instructions: Array<{ location: [number, number], instruction: string, distance: string, roadName?: string, index: number }>) => {
    if (!map) return;
    
    const L = (window as any).L;
    
    // Clear previous instruction markers
    instructionMarkers.forEach((marker) => marker.remove());
    const newMarkers: any[] = [];

    instructions.forEach((inst) => {
      const icon = L.divIcon({
        className: 'instruction-marker',
        html: `<div style="background-color: #f59e0b; width: 24px; height: 24px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center;">
          <span style="color: white; font-weight: bold; font-size: 11px;">${inst.index + 1}</span>
        </div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });

      const popupContent = `
        <div style="min-width: 200px; padding: 8px;">
          <div style="background: #f59e0b; color: white; padding: 6px 8px; margin: -8px -8px 8px -8px; font-weight: bold; border-radius: 4px 4px 0 0;">
            Step ${inst.index + 1}
          </div>
          <div style="font-size: 14px; margin-bottom: 8px; font-weight: 500;">
            ${inst.instruction}
          </div>
          ${inst.roadName ? `<div style="color: #3b82f6; font-size: 13px; margin-bottom: 6px;">
            📍 ${inst.roadName}
          </div>` : ''}
          <div style="color: #6b7280; font-size: 12px; display: flex; align-items: center; gap: 4px;">
            <span>📏</span>
            <span>${inst.distance}</span>
          </div>
        </div>
      `;

      const marker = L.marker(inst.location, { icon })
        .bindPopup(popupContent, {
          closeButton: true,
          maxWidth: 280,
          className: 'instruction-popup'
        })
        .addTo(map);
      
      newMarkers.push(marker);
    });

    setInstructionMarkers(newMarkers);
  };

  const clearInstructionMarkers = () => {
    instructionMarkers.forEach((marker) => marker.remove());
    setInstructionMarkers([]);
  };

  const drawRoute = (coordinates: [number, number][]) => {
    if (!map) return;

    const L = (window as any).L;
    if (routePolyline) {
      routePolyline.remove();
    }

    const polyline = L.polyline(coordinates, {
      color: '#3b82f6',
      weight: 5,
      opacity: 0.7,
    }).addTo(map);

    setRoutePolyline(polyline);
    map.fitBounds(polyline.getBounds(), { padding: [50, 50] });
  };

  const clearRoute = () => {
    if (routePolyline) {
      routePolyline.remove();
      setRoutePolyline(null);
    }
    clearInstructionMarkers();
  };

  const fitBounds = (bounds: [[number, number], [number, number]]) => {
    if (!map) return;
    map.fitBounds(bounds, { padding: [50, 50] });
  };

  return { addMarker, clearMarkers, drawRoute, clearRoute, fitBounds, changeMapLayer, addInstructionMarkers, clearInstructionMarkers };
}

// Nominatim Service
async function searchLocation(query: string): Promise<Location[]> {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5`
    );
    const data = await response.json();
    return data.map((item: any) => ({
      lat: parseFloat(item.lat),
      lon: parseFloat(item.lon),
      display_name: item.display_name,
    }));
  } catch (error) {
    console.error('Error searching location:', error);
    return [];
  }
}

async function reverseGeocode(lat: number, lon: number): Promise<string> {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`
    );
    const data = await response.json();
    return data.display_name || 'Unknown location';
  } catch (error) {
    console.error('Error reverse geocoding:', error);
    return 'Unknown location';
  }
}

// Routing Service
async function calculateRoute(waypoints: Waypoint[], mode: TransportMode) {
  const validWaypoints = waypoints.filter((w) => w.location !== null);
  if (validWaypoints.length < 2) return null;

  const coordinates = validWaypoints
    .map((w) => `${w.location!.lon},${w.location!.lat}`)
    .join(';');

  const profile = mode === 'driving' ? 'car' : mode === 'cycling' ? 'bike' : 'foot';

  try {
    const response = await fetch(
      `https://router.project-osrm.org/route/v1/${profile}/${coordinates}?overview=full&geometries=geojson&steps=true&alternatives=false`
    );
    const data = await response.json();

    if (data.code !== 'Ok' || !data.routes || data.routes.length === 0) {
      throw new Error('No route found');
    }

    const route = data.routes[0];
    const coords = route.geometry.coordinates.map((c: number[]) => [c[1], c[0]]);

    const distance = (route.distance / 1000).toFixed(2);
    const duration = Math.round(route.duration / 60);

    // Extract turn-by-turn instructions with locations
    const instructions: Array<{ location: [number, number], instruction: string, distance: string, roadName?: string }> = [];
    
    if (route.legs && route.legs.length > 0) {
      route.legs.forEach((leg: any) => {
        if (leg.steps && leg.steps.length > 0) {
          leg.steps.forEach((step: any) => {
            if (step.maneuver) {
              // Format the maneuver type
              const maneuverType = step.maneuver.type;
              const modifier = step.maneuver.modifier;
              const roadName = step.name || step.ref || '';
              
              // Create readable instruction
              let instruction = '';
              
              if (maneuverType === 'depart') {
                instruction = 'Head';
                if (modifier) instruction += ` ${modifier}`;
              } else if (maneuverType === 'arrive') {
                instruction = 'Arrive at destination';
              } else if (maneuverType === 'turn') {
                instruction = `Turn ${modifier || ''}`;
              } else if (maneuverType === 'merge') {
                instruction = `Merge ${modifier || ''}`;
              } else if (maneuverType === 'fork') {
                instruction = `Take the ${modifier || ''} fork`;
              } else if (maneuverType === 'end of road') {
                instruction = `At end of road, turn ${modifier || ''}`;
              } else if (maneuverType === 'continue') {
                instruction = 'Continue';
                if (modifier) instruction += ` ${modifier}`;
              } else if (maneuverType === 'roundabout') {
                instruction = `Enter roundabout and take exit`;
              } else if (maneuverType === 'rotary') {
                instruction = `Enter rotary and take exit`;
              } else if (maneuverType === 'new name') {
                instruction = 'Continue';
              } else {
                instruction = maneuverType;
                if (modifier) instruction += ` ${modifier}`;
              }
              
              // Format distance
              const distanceMeters = step.distance || 0;
              let distanceStr = '';
              if (distanceMeters >= 1000) {
                distanceStr = `${(distanceMeters / 1000).toFixed(2)} km`;
              } else {
                distanceStr = `${Math.round(distanceMeters)} m`;
              }
              
              if (step.maneuver.location) {
                instructions.push({
                  location: [step.maneuver.location[1], step.maneuver.location[0]], // lat, lon
                  instruction: instruction,
                  distance: distanceStr,
                  roadName: roadName || undefined
                });
              }
            }
          });
        }
      });
    }

    console.log('Instructions found:', instructions.length); // Debug

    return {
      coordinates: coords,
      routeInfo: {
        distance: `${distance} km`,
        duration: `${duration} min`,
        instructions: instructions.length > 0 ? instructions : undefined,
      },
    };
  } catch (error) {
    console.error('Error calculating route:', error);
    throw error;
  }
}

// WaypointInput Component
function WaypointInput({
  waypoint,
  index,
  total,
  onQueryChange,
  onSelect,
  onClear,
  onRemove,
  onUseLocation,
}: any) {
  const [suggestions, setSuggestions] = useState<Location[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    const searchLocations = async () => {
      if (waypoint.query.length < 3) {
        setSuggestions([]);
        return;
      }

      setIsSearching(true);
      const results = await searchLocation(waypoint.query);
      setSuggestions(results);
      setIsSearching(false);
    };

    const timeoutId = setTimeout(searchLocations, 300);
    return () => clearTimeout(timeoutId);
  }, [waypoint.query]);

  const markerColor =
    index === 0 ? 'bg-green-500' : index === total - 1 ? 'bg-red-500' : 'bg-blue-500';

  return (
    <div className="relative mb-3">
      <div className="flex items-center gap-2">
        <div className={`w-8 h-8 ${markerColor} rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0`}>
          {index + 1}
        </div>
        <div className="flex-1 relative">
          <input
            type="text"
            value={waypoint.query}
            onChange={(e) => {
              onQueryChange(waypoint.id, e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            placeholder={index === 0 ? 'Starting point' : index === total - 1 ? 'Destination' : 'Waypoint'}
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute z-50 w-full mt-1 bg-white border rounded-lg shadow-lg max-h-48 overflow-y-auto">
              {suggestions.map((location, idx) => (
                <div
                  key={idx}
                  onClick={() => {
                    onSelect(waypoint.id, location);
                    setShowSuggestions(false);
                    setSuggestions([]);
                  }}
                  className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm"
                >
                  {location.display_name}
                </div>
              ))}
            </div>
          )}
        </div>
        <button
          onClick={() => onUseLocation(waypoint.id)}
          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
          title="Use my location"
        >
          <Locate className="w-5 h-5" />
        </button>
        {waypoint.location && (
          <button
            onClick={() => onClear(waypoint.id)}
            className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        )}
        {total > 2 && (
          <button
            onClick={() => onRemove(waypoint.id)}
            className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );
}

// MapLayerSelector Component
function MapLayerSelector({ currentLayer, onLayerChange }: { currentLayer: MapLayer; onLayerChange: (layer: MapLayer) => void }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-3 bg-gray-50 rounded-lg hover:bg-gray-100 flex items-center justify-between gap-2 border"
        title="Change map style"
      >
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-gray-600" />
          <span className="text-sm font-medium text-gray-700">{MAP_LAYERS[currentLayer].name}</span>
        </div>
        <svg className={`w-4 h-4 text-gray-600 transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      
      {isOpen && (
        <>
          <div 
            className="fixed inset-0 z-40" 
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute top-full mt-2 left-0 right-0 bg-white rounded-lg shadow-xl border z-50">
            {(Object.keys(MAP_LAYERS) as MapLayer[]).map((layerKey) => (
              <button
                key={layerKey}
                onClick={() => {
                  onLayerChange(layerKey);
                  setIsOpen(false);
                }}
                className={`w-full px-4 py-3 text-left hover:bg-gray-100 first:rounded-t-lg last:rounded-b-lg transition-colors ${
                  currentLayer === layerKey ? 'bg-blue-50 text-blue-600 font-medium' : 'text-gray-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  {currentLayer === layerKey && (
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  )}
                  <span>{MAP_LAYERS[layerKey].name}</span>
                </div>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// RoutePanel Component
function RoutePanel({
  waypoints,
  onWaypointChange,
  onWaypointSelect,
  onWaypointClear,
  onAddWaypoint,
  onRemoveWaypoint,
  transportMode,
  onTransportModeChange,
  onCalculateRoute,
  onUseMyLocation,
  isCalculating,
  routeInfo,
  currentLayer,
  onLayerChange,
}: any) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Mobile Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="md:hidden fixed top-4 left-4 z-20 bg-blue-600 text-white p-3 rounded-full shadow-xl"
      >
        {isOpen ? <X className="w-6 h-6" /> : <Navigation className="w-6 h-6" />}
      </button>

      {/* Panel */}
      <div className={`
        fixed md:absolute top-0 left-0 bg-white shadow-xl p-4 z-10
        md:top-4 md:left-4 md:rounded-xl md:w-96 md:max-h-[calc(100vh-2rem)]
        w-full h-full overflow-y-auto
        transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <Navigation className="w-6 h-6 text-blue-600" />
            <h1 className="text-xl font-bold text-gray-800">Route Planner</h1>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="md:hidden p-2 hover:bg-gray-100 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mb-4">
          {waypoints.map((waypoint: Waypoint, index: number) => (
            <WaypointInput
              key={waypoint.id}
              waypoint={waypoint}
              index={index}
              total={waypoints.length}
              onQueryChange={onWaypointChange}
              onSelect={onWaypointSelect}
              onClear={onWaypointClear}
              onRemove={onRemoveWaypoint}
              onUseLocation={onUseMyLocation}
            />
          ))}
        </div>

        {waypoints.length < 10 && (
          <button
            onClick={onAddWaypoint}
            className="w-full mb-4 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 flex items-center justify-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Add Waypoint
          </button>
        )}

        <div className="space-y-3 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Transport Mode</label>
            <div className="grid grid-cols-3 gap-2">
              {(['driving', 'walking', 'cycling'] as TransportMode[]).map((mode) => (
                <button
                  key={mode}
                  onClick={() => onTransportModeChange(mode)}
                  className={`px-3 py-2 rounded-lg font-medium transition-colors text-sm ${
                    transportMode === mode
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {mode.charAt(0).toUpperCase() + mode.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Map Style</label>
            <MapLayerSelector currentLayer={currentLayer} onLayerChange={onLayerChange} />
          </div>

          <button
            onClick={() => {
              onCalculateRoute();
              setIsOpen(false); // Close panel on mobile after calculating
            }}
            disabled={isCalculating || waypoints.filter((w: Waypoint) => w.location).length < 2}
            className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed font-medium transition-colors"
          >
            {isCalculating ? 'Calculating...' : 'Calculate Route'}
          </button>
        </div>

        {routeInfo && (
          <div className="mt-4 space-y-3">
            <div className="p-4 bg-green-50 rounded-lg border border-green-200">
              <h3 className="font-semibold text-green-800 mb-2">Route Information</h3>
              <div className="text-sm text-green-700 space-y-1">
                <p className="flex justify-between">
                  <span>Distance:</span>
                  <span className="font-medium">{routeInfo.distance}</span>
                </p>
                <p className="flex justify-between">
                  <span>Duration:</span>
                  <span className="font-medium">{routeInfo.duration}</span>
                </p>
              </div>
            </div>

            {routeInfo.instructions && routeInfo.instructions.length > 0 && (
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <h3 className="font-semibold text-blue-800 mb-3 flex items-center gap-2">
                  <Navigation className="w-4 h-4" />
                  Turn-by-Turn Directions
                </h3>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {routeInfo.instructions.map((inst, index) => (
                    <div key={index} className="flex gap-3 text-sm bg-white p-3 rounded-lg border border-blue-100">
                      <div className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center font-medium text-xs">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <p className="text-blue-900 font-medium mb-1">{inst.instruction}</p>
                        {inst.roadName && (
                          <p className="text-blue-600 text-xs mb-1">📍 {inst.roadName}</p>
                        )}
                        <p className="text-gray-500 text-xs">📏 {inst.distance}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Overlay for mobile */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="md:hidden fixed inset-0 bg-black bg-opacity-50 z-[9]"
        />
      )}
    </>
  );
}

// Main App Component
function App() {
  const [waypoints, setWaypoints] = useState<Waypoint[]>([
    { id: '1', location: null, query: '' },
    { id: '2', location: null, query: '' },
  ]);
  const [transportMode, setTransportMode] = useState<TransportMode>('driving');
  const [currentLayer, setCurrentLayer] = useState<MapLayer>('street');
  const [isCalculating, setIsCalculating] = useState(false);
  const [routeInfo, setRouteInfo] = useState<RouteInfo | null>(null);

  const { addMarker, clearMarkers, drawRoute, clearRoute, fitBounds, changeMapLayer, addInstructionMarkers, clearInstructionMarkers } = useMap('map', currentLayer);

  useEffect(() => {
    updateMarkers();
  }, [waypoints]);

  const updateMarkers = () => {
    clearMarkers();
    const validWaypoints = waypoints.filter((w) => w.location !== null);

    if (validWaypoints.length === 0) return;

    validWaypoints.forEach((waypoint, index) => {
      const loc = waypoint.location!;
      addMarker(loc.lat, loc.lon, index, validWaypoints.length);
    });

    if (validWaypoints.length > 1) {
      const bounds: [[number, number], [number, number]] = [
        [
          Math.min(...validWaypoints.map((w) => w.location!.lat)),
          Math.min(...validWaypoints.map((w) => w.location!.lon)),
        ],
        [
          Math.max(...validWaypoints.map((w) => w.location!.lat)),
          Math.max(...validWaypoints.map((w) => w.location!.lon)),
        ],
      ];
      fitBounds(bounds);
    }
  };

  const handleLayerChange = (layer: MapLayer) => {
    setCurrentLayer(layer);
    changeMapLayer(layer);
  };

  const handleWaypointChange = (id: string, query: string) => {
    setWaypoints((prev) =>
      prev.map((w) => (w.id === id ? { ...w, query } : w))
    );
  };

  const handleWaypointSelect = (id: string, location: Location) => {
    setWaypoints((prev) =>
      prev.map((w) =>
        w.id === id ? { ...w, location, query: location.display_name } : w
      )
    );
  };

  const handleWaypointClear = (id: string) => {
    setWaypoints((prev) =>
      prev.map((w) => (w.id === id ? { ...w, location: null, query: '' } : w))
    );
    clearRoute();
    setRouteInfo(null);
  };

  const handleAddWaypoint = () => {
    if (waypoints.length >= 10) return;
    setWaypoints((prev) => [
      ...prev,
      { id: Date.now().toString(), location: null, query: '' },
    ]);
  };

  const handleRemoveWaypoint = (id: string) => {
    if (waypoints.length <= 2) return;
    setWaypoints((prev) => prev.filter((w) => w.id !== id));
    clearRoute();
    setRouteInfo(null);
  };

  const handleUseMyLocation = async (id: string) => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        const displayName = await reverseGeocode(latitude, longitude);

        const location: Location = {
          lat: latitude,
          lon: longitude,
          display_name: displayName,
        };

        handleWaypointSelect(id, location);
      },
      (error) => {
        console.error('Error getting location:', error);
        alert('Unable to get your location');
      }
    );
  };

  const handleCalculateRoute = async () => {
    try {
      setIsCalculating(true);
      clearRoute();
      setRouteInfo(null);

      const result = await calculateRoute(waypoints, transportMode);

      if (result) {
        drawRoute(result.coordinates);
        setRouteInfo(result.routeInfo);
        
        // Add instruction markers to the map
        if (result.routeInfo.instructions && result.routeInfo.instructions.length > 0) {
          const instructionsWithIndex = result.routeInfo.instructions.map((inst, index) => ({
            ...inst,
            index
          }));
          addInstructionMarkers(instructionsWithIndex);
        }
      }
    } catch (error) {
      console.error('Error calculating route:', error);
      alert('Failed to calculate route. Please try again.');
    } finally {
      setIsCalculating(false);
    }
  };

  return (
    <>
      <link
        rel="stylesheet"
        href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.css"
      />
      <script src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.js"></script>
      
      <div className="relative w-full h-screen">
        <div id="map" className="absolute inset-0 z-0" />
        <RoutePanel
          waypoints={waypoints}
          onWaypointChange={handleWaypointChange}
          onWaypointSelect={handleWaypointSelect}
          onWaypointClear={handleWaypointClear}
          onAddWaypoint={handleAddWaypoint}
          onRemoveWaypoint={handleRemoveWaypoint}
          transportMode={transportMode}
          onTransportModeChange={setTransportMode}
          onCalculateRoute={handleCalculateRoute}
          onUseMyLocation={handleUseMyLocation}
          isCalculating={isCalculating}
          routeInfo={routeInfo}
          currentLayer={currentLayer}
          onLayerChange={handleLayerChange}
        />
      </div>
    </>
  );
}

export default App;