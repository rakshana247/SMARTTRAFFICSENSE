
import { apiRequest } from './api.js';

import {
  DEMO_RAINFALL_HISTORY,
  DEMO_ROAD_CONDITIONS,
} from '../utils/demoData.js';

import { formatWeatherCode } from '../utils/formatters.js';

const CHENNAI_LAT = 13.0827;
const CHENNAI_LON = 80.2707;

export async function fetchLiveWeather() {
  const openMeteoUrl =
    `https://api.open-meteo.com/v1/forecast?latitude=${CHENNAI_LAT}&longitude=${CHENNAI_LON}` +
    '&current=temperature_2m,relative_humidity_2m,precipitation,rain,weather_code,wind_speed_10m' +
    '&daily=precipitation_sum,temperature_2m_max,temperature_2m_min' +
    '&timezone=Asia%2FKolkata&past_days=5&forecast_days=2';

  try {
    const response = await fetch(openMeteoUrl);

    if (!response.ok) {
      throw new Error(`Open-Meteo HTTP ${response.status}`);
    }

    const json = await response.json();
    const current = json.current || {};
    const daily = json.daily || {};

    const dailyRainfall = (daily.time || []).map((dateStr, index) => ({
      day: new Date(`${dateStr}T00:00:00`).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
      }),
      rainfallMm: Number(daily.precipitation_sum?.[index] ?? 0),
      tempMax: Number(daily.temperature_2m_max?.[index] ?? 0),
    }));

    return {
      source: 'Open-Meteo Live API',
      isLive: true,
      fetchedAt: new Date().toISOString(),

      current: {
        temperatureC: current.temperature_2m ?? null,
        humidityPct: current.relative_humidity_2m ?? null,
        precipitationMm: current.precipitation ?? 0,
        rainMm: current.rain ?? 0,
        windSpeedKmh: current.wind_speed_10m ?? null,
        weatherCode: current.weather_code ?? 0,
        conditionLabel: formatWeatherCode(current.weather_code ?? 0),
      },

      dailyRainfall,
    };
  } catch (err) {
    return {
      source: 'Open-Meteo Unavailable',
      isLive: false,
      error: err.message,
      fetchedAt: new Date().toISOString(),
      current: null,
      dailyRainfall: DEMO_RAINFALL_HISTORY,
    };
  }
}

export async function fetchRoadConditions(
  latitude = CHENNAI_LAT,
  longitude = CHENNAI_LON
) {
  try {
    const data = await apiRequest(
      `/api/weather/road-conditions?latitude=${latitude}&longitude=${longitude}`
    );

    return {
      connected: true,
      isDemo: false,
      reports: data,
    };
  } catch (err) {
    return {
      connected: false,
      isDemo: true,
      error: err.message,
      reports: DEMO_ROAD_CONDITIONS,
    };
  }
}
