import { useState } from 'react';
import {
  Car,
  Bike,
  PersonStanding,
  Plus,
  Trash2,
  Navigation,
  Loader2,
  MapPin,
  ChevronDown,
  ChevronUp,
  Clock,
  Route as RouteIcon,
} from 'lucide-react';
import { Waypoint, TransportMode, RouteInfo } from '../types';
import { LocationSearch } from './LocationSearch';

interface RoutePanelProps {
  waypoints: Waypoint[];
  onWaypointChange: (id: string, query: string) => void;
  onWaypointSelect: (id: string, location: any) => void;
  onWaypointClear: (id: string) => void;
  onAddWaypoint: () => void;
  onRemoveWaypoint: (id: string) => void;
  transportMode: TransportMode;
  onTransportModeChange: (mode: TransportMode) => void;
  onCalculateRoute: () => void;
  onUseMyLocation: (id: string) => void;
  isCalculating: boolean;
  routeInfo: RouteInfo | null;
}

export const RoutePanel = ({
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
}: RoutePanelProps) => {
  const [showInstructions, setShowInstructions] = useState(false);

  const formatDistance = (meters: number) => {
    if (meters < 1000) return `${Math.round(meters)} m`;
    return `${(meters / 1000).toFixed(2)} km`;
  };

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const canCalculate = waypoints.filter((w) => w.location !== null).length >= 2;

  return (
    <div className="absolute top-6 left-6 w-96 max-h-[calc(100vh-3rem)] overflow-y-auto bg-gradient-to-br from-slate-900/90 to-slate-800/90 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/10 z-[1000]">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center">
            <RouteIcon className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Route Planner</h1>
            <p className="text-xs text-gray-300">OpenStreetMap Routing</p>
          </div>
        </div>

        <div className="mb-6">
          <label className="text-xs text-gray-300 mb-2 block">Transport Mode</label>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => onTransportModeChange('driving')}
              className={`p-3 rounded-xl flex flex-col items-center gap-1 transition-all ${
                transportMode === 'driving'
                  ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/50'
                  : 'bg-white/5 text-gray-300 hover:bg-white/10'
              }`}
            >
              <Car className="w-5 h-5" />
              <span className="text-xs font-medium">Car</span>
            </button>
            <button
              onClick={() => onTransportModeChange('cycling')}
              className={`p-3 rounded-xl flex flex-col items-center gap-1 transition-all ${
                transportMode === 'cycling'
                  ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/50'
                  : 'bg-white/5 text-gray-300 hover:bg-white/10'
              }`}
            >
              <Bike className="w-5 h-5" />
              <span className="text-xs font-medium">Bike</span>
            </button>
            <button
              onClick={() => onTransportModeChange('foot')}
              className={`p-3 rounded-xl flex flex-col items-center gap-1 transition-all ${
                transportMode === 'foot'
                  ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/50'
                  : 'bg-white/5 text-gray-300 hover:bg-white/10'
              }`}
            >
              <PersonStanding className="w-5 h-5" />
              <span className="text-xs font-medium">Walk</span>
            </button>
          </div>
        </div>

        <div className="space-y-3 mb-4">
          {waypoints.map((waypoint, index) => (
            <div key={waypoint.id} className="relative">
              <LocationSearch
                value={waypoint.query}
                onChange={(query) => onWaypointChange(waypoint.id, query)}
                onSelect={(location) => onWaypointSelect(waypoint.id, location)}
                onClear={() => onWaypointClear(waypoint.id)}
                placeholder={
                  index === 0
                    ? 'Starting point'
                    : index === waypoints.length - 1
                    ? 'Destination'
                    : `Waypoint ${index + 1}`
                }
                index={index}
              />
              <div className="absolute -right-12 top-1/2 -translate-y-1/2 flex gap-1">
                <button
                  onClick={() => onUseMyLocation(waypoint.id)}
                  className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 hover:text-cyan-400 transition-all"
                  title="Use my location"
                >
                  <Navigation className="w-4 h-4" />
                </button>
                {waypoints.length > 2 && (
                  <button
                    onClick={() => onRemoveWaypoint(waypoint.id)}
                    className="p-2 rounded-lg bg-white/5 hover:bg-red-500/20 text-gray-300 hover:text-red-400 transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {waypoints.length < 10 && (
          <button
            onClick={onAddWaypoint}
            className="w-full py-3 mb-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 hover:text-white transition-all flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span className="text-sm font-medium">Add Waypoint</span>
          </button>
        )}

        <button
          onClick={onCalculateRoute}
          disabled={!canCalculate || isCalculating}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 disabled:from-gray-600 disabled:to-gray-700 text-white font-medium transition-all shadow-lg disabled:shadow-none flex items-center justify-center gap-2 disabled:cursor-not-allowed"
        >
          {isCalculating ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Calculating...
            </>
          ) : (
            <>
              <RouteIcon className="w-5 h-5" />
              Calculate Route
            </>
          )}
        </button>

        {routeInfo && (
          <div className="mt-6 p-4 bg-white/5 rounded-xl border border-white/10">
            <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-cyan-400" />
              Route Summary
            </h3>

            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-white/5 p-3 rounded-lg">
                <div className="text-xs text-gray-300 mb-1">Total Distance</div>
                <div className="text-lg font-bold text-white">
                  {formatDistance(routeInfo.totalDistance)}
                </div>
              </div>
              <div className="bg-white/5 p-3 rounded-lg">
                <div className="text-xs text-gray-300 mb-1 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  Duration
                </div>
                <div className="text-lg font-bold text-white">
                  {formatDuration(routeInfo.totalDuration)}
                </div>
              </div>
            </div>

            <div className="space-y-2 mb-3">
              {routeInfo.segments.map((segment, index) => (
                <div
                  key={index}
                  className="bg-white/5 p-2 rounded-lg text-xs flex justify-between items-center"
                >
                  <span className="text-gray-300">
                    {segment.from} → {segment.to}
                  </span>
                  <span className="text-white font-medium">
                    {formatDistance(segment.distance)}
                  </span>
                </div>
              ))}
            </div>

            <button
              onClick={() => setShowInstructions(!showInstructions)}
              className="w-full py-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white transition-all flex items-center justify-center gap-2 text-sm"
            >
              {showInstructions ? (
                <>
                  <ChevronUp className="w-4 h-4" />
                  Hide Instructions
                </>
              ) : (
                <>
                  <ChevronDown className="w-4 h-4" />
                  Show Turn-by-Turn
                </>
              )}
            </button>

            {showInstructions && (
              <div className="mt-3 space-y-1 max-h-64 overflow-y-auto">
                {routeInfo.instructions.map((instruction, index) => (
                  <div
                    key={index}
                    className={`text-xs py-2 px-3 rounded ${
                      instruction.startsWith('Segment')
                        ? 'bg-cyan-500/20 text-white font-semibold'
                        : 'bg-white/5 text-gray-300 pl-6'
                    }`}
                  >
                    {instruction}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
