import { useEffect, useMemo, useState } from 'react';
import { fetchAnalyticsData } from '../services/trafficService.js';
import { fetchIncidents } from '../services/incidentService.js';
import AnalyticsFilters from '../components/analytics/AnalyticsFilters.jsx';
import DetectionHistoryChart from '../components/analytics/DetectionHistoryChart.jsx';
import DensityTrendChart from '../components/analytics/DensityTrendChart.jsx';
import CategoryBreakdownChart from '../components/analytics/CategoryBreakdownChart.jsx';
import RoadCongestionChart from '../components/analytics/RoadCongestionChart.jsx';
import HourlyPatternChart from '../components/analytics/HourlyPatternChart.jsx';
import IncidentHistoryTable from '../components/analytics/IncidentHistoryTable.jsx';
import DataSourceTag from '../components/common/DataSourceTag.jsx';
import { downloadCsv, formatNumber } from '../utils/formatters.js';

export default function TrafficAnalyticsPage() {
  const [range, setRange] = useState('7d');
  const [corridor, setCorridor] = useState('all');
  const [analytics, setAnalytics] = useState(null);
  const [incidentsState, setIncidentsState] = useState({ incidents: [], isDemo: true });

  useEffect(() => {
    fetchAnalyticsData(range).then(setAnalytics);
    fetchIncidents().then(setIncidentsState);
  }, [range]);

  const isDemo = Boolean(analytics?.isDemo ?? true);
  const data = analytics?.data;

  const filteredRoadCongestion = useMemo(() => {
    const list = data?.roadCongestion || [];
    if (corridor === 'all') return list;
    return list.filter((r) => r.road.toLowerCase().includes(corridor));
  }, [data, corridor]);

  const summaryStats = useMemo(() => {
    const history = data?.history || [];
    const totalVehicles = history.reduce((acc, d) => acc + d.totalVehicles, 0);
    const meanDensity =
      history.length > 0
        ? Math.round(history.reduce((acc, d) => acc + d.avgDensity, 0) / history.length)
        : 0;
    const peakDay =
      history.length > 0
        ? history.reduce((max, d) => (d.totalVehicles > max.totalVehicles ? d : max), history[0])
        : null;

    return {
      totalVehicles,
      meanDensity,
      peakDayLabel: peakDay ? `${peakDay.date} (${formatNumber(peakDay.totalVehicles)})` : '—',
      loggedIncidents: incidentsState.incidents.length,
    };
  }, [data, incidentsState.incidents]);

  const handleExportCsv = () => {
    const rows = (data?.history || []).map((row) => [
      row.date,
      row.totalVehicles,
      row.cars,
      row.motorcycles,
      row.buses,
      row.trucks,
      `${row.avgDensity}%`,
    ]);
    downloadCsv(
      `trafficsense-analytics-${range}.csv`,
      ['Date', 'Total Vehicles', 'Cars', 'Motorcycles', 'Buses', 'Trucks', 'Avg Density'],
      rows
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-xl font-display font-semibold text-slate-100 tracking-tight">
              Traffic Analytics & Historical Trends
            </h1>
            <DataSourceTag
              type={isDemo ? 'demo' : 'live'}
              label={isDemo ? 'Sample SQLite Dataset · Awaiting FastAPI' : 'FastAPI Analytics'}
            />
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Vehicle classification trends, hourly demand curves, and corridor congestion breakdown
          </p>
        </div>
      </div>

      <AnalyticsFilters
        range={range}
        onChangeRange={setRange}
        corridor={corridor}
        onChangeCorridor={setCorridor}
        onExportCsv={handleExportCsv}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-[#0F172A] border border-slate-800 rounded-md p-4">
          <div className="text-xs text-slate-400">Cumulative Vehicles ({range})</div>
          <div className="text-xl font-mono font-semibold tabular-nums text-sky-400 mt-2">
            {formatNumber(summaryStats.totalVehicles)}
          </div>
        </div>
        <div className="bg-[#0F172A] border border-slate-800 rounded-md p-4">
          <div className="text-xs text-slate-400">Mean Corridor Density</div>
          <div className="text-xl font-mono font-semibold tabular-nums text-cyan-400 mt-2">
            {summaryStats.meanDensity}%
          </div>
        </div>
        <div className="bg-[#0F172A] border border-slate-800 rounded-md p-4">
          <div className="text-xs text-slate-400">Peak Volume Day</div>
          <div className="text-xl font-mono font-semibold tabular-nums text-slate-100 mt-2">
            {summaryStats.peakDayLabel}
          </div>
        </div>
        <div className="bg-[#0F172A] border border-slate-800 rounded-md p-4">
          <div className="text-xs text-slate-400">Recorded Incidents</div>
          <div className="text-xl font-mono font-semibold tabular-nums text-amber-400 mt-2">
            {formatNumber(summaryStats.loggedIncidents)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7">
          <DetectionHistoryChart data={data?.history || []} isDemo={isDemo} />
        </div>
        <div className="xl:col-span-5">
          <DensityTrendChart data={data?.history || []} isDemo={isDemo} />
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-4">
          <CategoryBreakdownChart data={data?.vehicleDistribution || []} isDemo={isDemo} />
        </div>
        <div className="xl:col-span-8">
          <RoadCongestionChart data={filteredRoadCongestion} isDemo={isDemo} />
        </div>
      </div>

      <HourlyPatternChart data={data?.hourlyDensity || []} isDemo={isDemo} />

      <IncidentHistoryTable
        incidents={incidentsState.incidents}
        isDemo={incidentsState.isDemo}
      />
    </div>
  );
}
