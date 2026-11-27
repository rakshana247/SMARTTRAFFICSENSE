import { useEffect, useState } from 'react';
import { fetchLiveWeather, fetchRoadConditions } from '../services/weatherService.js';
import CurrentWeatherCard from '../components/weather/CurrentWeatherCard.jsx';
import WeatherWarningsPanel from '../components/weather/WeatherWarningsPanel.jsx';
import RoadConditionsTable from '../components/weather/RoadConditionsTable.jsx';
import RainfallHistoryChart from '../components/weather/RainfallHistoryChart.jsx';

export default function WeatherConditionsPage() {
  const [weather, setWeather] = useState(null);
  const [roadState, setRoadState] = useState({ reports: [], isDemo: true });
  const [loadingWeather, setLoadingWeather] = useState(true);

  const loadWeather = async () => {
    setLoadingWeather(true);
    const res = await fetchLiveWeather();
    setWeather(res);
    setLoadingWeather(false);
  };

  useEffect(() => {
    loadWeather();
    fetchRoadConditions().then(setRoadState);
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-display font-semibold text-slate-100 tracking-tight">
          Weather & Road Conditions
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Live Open-Meteo meteorological data for Chennai paired with road surface and waterlogging
          reports
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7">
          <CurrentWeatherCard
            weather={weather}
            loading={loadingWeather}
            onRefresh={loadWeather}
          />
        </div>
        <div className="xl:col-span-5">
          <WeatherWarningsPanel weather={weather} />
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-6">
          <RainfallHistoryChart
            data={weather?.dailyRainfall || []}
            isLive={Boolean(weather?.isLive)}
          />
        </div>
        <div className="xl:col-span-6">
          <RoadConditionsTable reports={roadState.reports} isDemo={roadState.isDemo} />
        </div>
      </div>
    </div>
  );
}
