import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { fetchOverviewSummary } from '../services/trafficService.js';
import { fetchCameras } from '../services/cameraService.js';
import { fetchIncidents } from '../services/incidentService.js';
import { fetchLiveWeather } from '../services/weatherService.js';
import KpiGrid from '../components/dashboard/KpiGrid.jsx';
import TrafficDensityChart from '../components/dashboard/TrafficDensityChart.jsx';
import VehicleDistributionChart from '../components/dashboard/VehicleDistributionChart.jsx';
import RecentIncidentsPanel from '../components/dashboard/RecentIncidentsPanel.jsx';
import CameraStatusSummary from '../components/dashboard/CameraStatusSummary.jsx';
import RoadCongestionSummary from '../components/dashboard/RoadCongestionSummary.jsx';
import WeatherSummaryCard from '../components/dashboard/WeatherSummaryCard.jsx';
import QuickOperationsPanel from '../components/dashboard/QuickOperationsPanel.jsx';

export default function OverviewPage() {
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState(null);
  const [camerasState, setCamerasState] = useState({ cameras: [], isDemo: true });
  const [incidentsState, setIncidentsState] = useState({ incidents: [], isDemo: true });
  const [weather, setWeather] = useState(null);

  const loadAll = async () => {
    setLoading(true);
    const [ovRes, camRes, incRes, wxRes] = await Promise.all([
      fetchOverviewSummary(),
      fetchCameras(),
      fetchIncidents(),
      fetchLiveWeather(),
    ]);
    setOverview(ovRes);
    setCamerasState(camRes);
    setIncidentsState(incRes);
    setWeather(wxRes);
    setLoading(false);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const isDemo = Boolean(overview?.isDemo ?? true);
  const data = overview?.data;

  // Reflect live camera/incident counts if modified locally
  const onlineCams = camerasState.cameras.filter((c) => c.status === 'Online').length;
  const openIncidents = incidentsState.incidents.filter((i) => i.status !== 'Resolved').length;
  const mergedMetrics = data?.metrics
    ? {
        ...data.metrics,
        activeCameras: onlineCams,
        totalCameras: camerasState.cameras.length,
        activeIncidents: openIncidents,
      }
    : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-display font-semibold text-slate-100 tracking-tight">
            Traffic Operations Overview
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Anna Salai Arterial Corridor · Chennai, India · Real-time telemetry & demonstration state
          </p>
        </div>

        <button
          type="button"
          onClick={loadAll}
          disabled={loading}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium border border-slate-700 bg-[#0F172A] text-slate-200 rounded-md hover:bg-slate-800 disabled:opacity-50 transition-colors cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-sky-400 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Console</span>
        </button>
      </div>

      <KpiGrid metrics={mergedMetrics} isDemo={isDemo} />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7">
          <TrafficDensityChart data={data?.densitySeries || []} isDemo={isDemo} />
        </div>
        <div className="xl:col-span-5">
          <VehicleDistributionChart data={data?.vehicleDistribution || []} isDemo={isDemo} />
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7">
          <RoadCongestionSummary roads={data?.roadCongestion || []} isDemo={isDemo} />
        </div>
        <div className="xl:col-span-5 space-y-5">
          <WeatherSummaryCard weather={weather} />
          <CameraStatusSummary cameras={camerasState.cameras} isDemo={camerasState.isDemo} />
        </div>
      </div>

      <RecentIncidentsPanel incidents={incidentsState.incidents} isDemo={incidentsState.isDemo} />

      <QuickOperationsPanel />
    </div>
  );
}
