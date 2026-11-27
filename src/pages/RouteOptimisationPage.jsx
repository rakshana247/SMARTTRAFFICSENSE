import { useEffect, useState } from 'react';
import { CHENNAI_JUNCTIONS } from '../utils/demoData.js';
import { fetchCameras } from '../services/cameraService.js';
import { calculateRoutes } from '../services/routingService.js';
import RouteMap from '../components/routing/RouteMap.jsx';
import RouteSelectorPanel from '../components/routing/RouteSelectorPanel.jsx';
import RouteComparisonList from '../components/routing/RouteComparisonList.jsx';
import DataSourceTag from '../components/common/DataSourceTag.jsx';

export default function RouteOptimisationPage() {
  const [originId, setOriginId] = useState('spencer');
  const [destinationId, setDestinationId] = useState('saidapet');
  const [cameras, setCameras] = useState([]);
  const [routeResult, setRouteResult] = useState(null);
  const [selectedRouteId, setSelectedRouteId] = useState('');
  const [loading, setLoading] = useState(false);
  const [validationError, setValidationError] = useState('');

  const runCalculation = async (orig, dest) => {
    if (orig === dest) {
      setValidationError('Origin and destination junctions must be different.');
      return;
    }
    setValidationError('');
    setLoading(true);
    const res = await calculateRoutes(orig, dest);
    setRouteResult(res);
    if (res.routes.length > 0) {
      setSelectedRouteId(res.routes[0].id);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCameras().then((res) => setCameras(res.cameras));
    runCalculation('spencer', 'saidapet');
  }, []);

  const handleSwap = () => {
    const nextOrigin = destinationId;
    const nextDest = originId;
    setOriginId(nextOrigin);
    setDestinationId(nextDest);
    runCalculation(nextOrigin, nextDest);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-xl font-display font-semibold text-slate-100 tracking-tight">
              Route Optimisation & Corridor Map
            </h1>
            <DataSourceTag
              type={routeResult?.isDemo === false ? 'live' : 'demo'}
              label={
                routeResult?.isDemo === false
                  ? 'OSMnx + NetworkX Live'
                  : 'OpenStreetMap Base · Geometric Demo Routes'
              }
            />
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Interactive Leaflet + OpenStreetMap corridor view for Anna Salai, Chennai
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-4 space-y-5">
          <RouteSelectorPanel
            junctions={CHENNAI_JUNCTIONS}
            originId={originId}
            destinationId={destinationId}
            onChangeOrigin={setOriginId}
            onChangeDestination={setDestinationId}
            onSwap={handleSwap}
            onCalculate={() => runCalculation(originId, destinationId)}
            loading={loading}
            validationError={validationError}
          />

          <RouteComparisonList
            routes={routeResult?.routes || []}
            selectedRouteId={selectedRouteId}
            onSelectRoute={setSelectedRouteId}
            isDemo={routeResult?.isDemo ?? true}
          />
        </div>

        <div className="xl:col-span-8 space-y-3">
          <RouteMap
            origin={routeResult?.origin}
            destination={routeResult?.destination}
            routes={routeResult?.routes || []}
            selectedRouteId={selectedRouteId}
            cameras={cameras}
            onSelectRoute={setSelectedRouteId}
          />
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 px-1">
            <span>
              Markers: Green = Origin · Red = Destination · Ring Nodes = Corridor Cameras
            </span>
            <span className="font-mono">Tiles: OpenStreetMap · Engine: OSMnx + NetworkX</span>
          </div>
        </div>
      </div>
    </div>
  );
}
