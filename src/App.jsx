import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout.jsx';
import OverviewPage from './pages/OverviewPage.jsx';
import LiveMonitoringPage from './pages/LiveMonitoringPage.jsx';
import CameraManagementPage from './pages/CameraManagementPage.jsx';
import IncidentManagementPage from './pages/IncidentManagementPage.jsx';
import RouteOptimisationPage from './pages/RouteOptimisationPage.jsx';
import WeatherConditionsPage from './pages/WeatherConditionsPage.jsx';
import TrafficAnalyticsPage from './pages/TrafficAnalyticsPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<OverviewPage />} />
          <Route path="/monitoring" element={<LiveMonitoringPage />} />
          <Route path="/cameras" element={<CameraManagementPage />} />
          <Route path="/incidents" element={<IncidentManagementPage />} />
          <Route path="/routing" element={<RouteOptimisationPage />} />
          <Route path="/weather" element={<WeatherConditionsPage />} />
          <Route path="/analytics" element={<TrafficAnalyticsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
