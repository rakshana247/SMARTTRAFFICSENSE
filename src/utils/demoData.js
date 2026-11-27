// Demonstration datasets for Anna Salai, Chennai, India.
// All records here are strictly labeled as sample/demo data and are only used
// when the Python FastAPI backend is not connected or awaiting integration.

export const CHENNAI_CENTER = [13.0524, 80.2508];

export const INITIAL_CAMERAS = [
  {
    id: 'CAM-AS-01',
    name: 'Anna Salai – Gemini Flyover North',
    roadName: 'Anna Salai (Mount Road)',
    location: 'Gemini Circle, Nungambakkam, Chennai',
    lat: 13.0524,
    lng: 80.2508,
    status: 'Online',
    streamEndpoint: '/api/traffic/stream/CAM-AS-01',
    direction: 'Southbound toward Teynampet',
    isDemo: true,
  },
  {
    id: 'CAM-AS-02',
    name: 'Anna Salai – Spencer Plaza Junction',
    roadName: 'Anna Salai (Mount Road)',
    location: 'Thousand Lights East, Chennai',
    lat: 13.0616,
    lng: 80.2608,
    status: 'Online',
    streamEndpoint: '/api/traffic/stream/CAM-AS-02',
    direction: 'Northbound toward LIC',
    isDemo: true,
  },
  {
    id: 'CAM-AS-03',
    name: 'Anna Salai – Saidapet Maraimalai Bridge',
    roadName: 'Anna Salai (Mount Road)',
    location: 'Saidapet, Chennai',
    lat: 13.0213,
    lng: 80.2231,
    status: 'Online',
    streamEndpoint: '/api/traffic/stream/CAM-AS-03',
    direction: 'Bidirectional Adyar Crossing',
    isDemo: true,
  },
  {
    id: 'CAM-AS-04',
    name: 'Anna Salai – Thousand Lights Metro',
    roadName: 'Anna Salai (Mount Road)',
    location: 'Thousand Lights, Chennai',
    lat: 13.0581,
    lng: 80.2572,
    status: 'Maintenance',
    streamEndpoint: '/api/traffic/stream/CAM-AS-04',
    direction: 'Southbound toward Gemini Circle',
    isDemo: true,
  },
  {
    id: 'CAM-AS-05',
    name: 'Kathipara Cloverleaf – Guindy Approach',
    roadName: 'Anna Salai / GST Road',
    location: 'Guindy, Chennai',
    lat: 13.0068,
    lng: 80.2066,
    status: 'Offline',
    streamEndpoint: '/api/traffic/stream/CAM-AS-05',
    direction: 'Eastbound toward Little Mount',
    isDemo: true,
  },
];

export const INITIAL_INCIDENTS = [
  {
    id: 'INC-2026-041',
    category: 'Possible accident',
    severity: 'Critical',
    roadName: 'Anna Salai – Gemini Flyover Ramp',
    cameraId: 'CAM-AS-01',
    detectedAt: '2026-11-27T08:14:00+05:30',
    status: 'Awaiting Confirmation',
    origin: 'AI-Detected',
    confirmed: false,
    description:
      'Computer vision flagged sudden lane stoppage and stationary multi-vehicle cluster near the southbound flyover merge. Collision is unconfirmed and requires operator visual verification.',
    coordinates: [13.0524, 80.2508],
    isDemo: true,
  },
  {
    id: 'INC-2026-040',
    category: 'Stalled vehicle',
    severity: 'High',
    roadName: 'Anna Salai – Saidapet Bridge Approach',
    cameraId: 'CAM-AS-03',
    detectedAt: '2026-11-27T07:52:00+05:30',
    status: 'Confirmed',
    origin: 'Manual Report',
    confirmed: true,
    description:
      'MTC bus mechanical breakdown reported on the left lane approaching Maraimalai Adigal Bridge. Traffic police unit notified for tow dispatch.',
    coordinates: [13.0213, 80.2231],
    isDemo: true,
  },
  {
    id: 'INC-2026-039',
    category: 'Waterlogging',
    severity: 'Medium',
    roadName: 'Anna Salai – Thousand Lights Subway',
    cameraId: 'CAM-AS-04',
    detectedAt: '2026-11-27T06:40:00+05:30',
    status: 'Investigating',
    origin: 'Simulated Demo',
    confirmed: false,
    description:
      'Sample scenario: Standing water accumulation reducing two-wheeler throughput in the service lane during northeast monsoon showers.',
    coordinates: [13.0581, 80.2572],
    isDemo: true,
  },
  {
    id: 'INC-2026-038',
    category: 'Construction',
    severity: 'Low',
    roadName: 'Anna Salai – Nandanam Metro Corridor',
    cameraId: 'CAM-AS-02',
    detectedAt: '2026-11-27T05:30:00+05:30',
    status: 'Confirmed',
    origin: 'Manual Report',
    confirmed: true,
    description:
      'Scheduled utility trenching and barricade restriction occupying outer 2.5m lane between Nandanam Signal and Chamiers Road.',
    coordinates: [13.0318, 80.2405],
    isDemo: true,
  },
  {
    id: 'INC-2026-037',
    category: 'Road obstruction',
    severity: 'Medium',
    roadName: 'Anna Salai – Spencer Plaza Frontage',
    cameraId: 'CAM-AS-02',
    detectedAt: '2026-11-26T22:15:00+05:30',
    status: 'Resolved',
    origin: 'AI-Detected',
    confirmed: true,
    description:
      'Fallen signage barricade cleared by Greater Chennai Corporation crew at 23:05 IST.',
    coordinates: [13.0616, 80.2608],
    isDemo: true,
  },
];

export const DEMO_OVERVIEW_METRICS = {
  totalVehiclesDetected: 14820,
  activeCameras: 3,
  totalCameras: 5,
  congestionAlerts: 4,
  activeIncidents: 4,
  avgEstimatedSpeedKmh: 24.6,
  overallCondition: 'Moderate Congestion',
  sourceNote: 'Sample Demonstration Data · Pending FastAPI / SQLite stream',
};

export const DEMO_TRAFFIC_DENSITY_SERIES = [
  { time: '00:00', densityIndex: 18, vehicles: 210, avgSpeed: 46 },
  { time: '03:00', densityIndex: 12, vehicles: 140, avgSpeed: 51 },
  { time: '06:00', densityIndex: 34, vehicles: 540, avgSpeed: 38 },
  { time: '08:00', densityIndex: 76, vehicles: 1420, avgSpeed: 21 },
  { time: '10:00', densityIndex: 84, vehicles: 1680, avgSpeed: 18 },
  { time: '12:00', densityIndex: 62, vehicles: 1190, avgSpeed: 27 },
  { time: '14:00', densityIndex: 58, vehicles: 1110, avgSpeed: 29 },
  { time: '16:00', densityIndex: 71, vehicles: 1380, avgSpeed: 23 },
  { time: '18:00', densityIndex: 91, vehicles: 1890, avgSpeed: 15 },
  { time: '20:00', densityIndex: 69, vehicles: 1310, avgSpeed: 24 },
  { time: '22:00', densityIndex: 38, vehicles: 690, avgSpeed: 36 },
];

export const DEMO_VEHICLE_DISTRIBUTION = [
  { category: 'Cars', count: 5420, share: 36.6, color: '#38BDF8' },
  { category: 'Motorcycles', count: 7210, share: 48.7, color: '#06B6D4' },
  { category: 'Buses', count: 1280, share: 8.6, color: '#F59E0B' },
  { category: 'Trucks', count: 910, share: 6.1, color: '#64748B' },
];

export const DEMO_ROAD_CONGESTION = [
  {
    road: 'Anna Salai – Gemini Circle',
    density: 82,
    avgSpeed: 18,
    status: 'Severe',
    vehiclesPerHour: 1840,
  },
  {
    road: 'Anna Salai – Saidapet Bridge',
    density: 74,
    avgSpeed: 22,
    status: 'High',
    vehiclesPerHour: 1620,
  },
  {
    road: 'Anna Salai – Spencer Plaza',
    density: 63,
    avgSpeed: 26,
    status: 'Moderate',
    vehiclesPerHour: 1390,
  },
  {
    road: 'Anna Salai – Nandanam',
    density: 54,
    avgSpeed: 31,
    status: 'Moderate',
    vehiclesPerHour: 1180,
  },
  {
    road: 'Guindy – Kathipara Approach',
    density: 41,
    avgSpeed: 37,
    status: 'Normal',
    vehiclesPerHour: 940,
  },
];

export const DEMO_DETECTION_SCHEMA_SAMPLE = {
  cameraId: 'CAM-AS-01',
  jobId: 'DEMO-JOB-SCHEMA',
  status: 'Sample Placeholder (FastAPI Disconnected)',
  fps: 0,
  congestionLevel: 'High (Sample)',
  counts: {
    cars: 42,
    motorcycles: 68,
    buses: 7,
    trucks: 4,
  },
};

export const CHENNAI_JUNCTIONS = [
  { id: 'spencer', name: 'Spencer Plaza (Anna Salai)', lat: 13.0616, lng: 80.2608 },
  { id: 'thousand_lights', name: 'Thousand Lights Metro', lat: 13.0581, lng: 80.2572 },
  { id: 'gemini', name: 'Gemini Circle Flyover', lat: 13.0524, lng: 80.2508 },
  { id: 'teynampet', name: 'Teynampet Signal', lat: 13.0445, lng: 80.2484 },
  { id: 'nandanam', name: 'Nandanam Junction', lat: 13.0318, lng: 80.2405 },
  { id: 'saidapet', name: 'Saidapet Bridge', lat: 13.0213, lng: 80.2231 },
  { id: 'guindy', name: 'Guindy Kathipara Cloverleaf', lat: 13.0068, lng: 80.2066 },
  { id: 'royapettah', name: 'Royapettah High Road (Bypass)', lat: 13.0545, lng: 80.2644 },
  { id: 'sardar_patel', name: 'Sardar Patel Road – Adyar', lat: 13.0085, lng: 80.2355 },
];

export const DEMO_ROAD_CONDITIONS = [
  {
    id: 'RC-01',
    roadName: 'Anna Salai – Thousand Lights Subway',
    condition: 'Surface Waterlogging',
    waterDepthCm: 12,
    passability: 'Caution',
    reportedBy: 'Sample Field Sensor',
    updatedAt: '2026-11-27T07:45:00+05:30',
    isDemo: true,
  },
  {
    id: 'RC-02',
    roadName: 'Anna Salai – Gemini Flyover',
    condition: 'Wet Carriageway',
    waterDepthCm: 2,
    passability: 'Passable',
    reportedBy: 'Sample Field Sensor',
    updatedAt: '2026-11-27T08:05:00+05:30',
    isDemo: true,
  },
  {
    id: 'RC-03',
    roadName: 'Saidapet – Little Mount Service Lane',
    condition: 'Drainage Overflow',
    waterDepthCm: 18,
    passability: 'Restricted',
    reportedBy: 'Sample Municipal Log',
    updatedAt: '2026-11-27T06:55:00+05:30',
    isDemo: true,
  },
  {
    id: 'RC-04',
    roadName: 'Nandanam – Chamiers Road Merge',
    condition: 'Clear / Damp',
    waterDepthCm: 0,
    passability: 'Passable',
    reportedBy: 'Sample Field Sensor',
    updatedAt: '2026-11-27T08:20:00+05:30',
    isDemo: true,
  },
];

export const DEMO_RAINFALL_HISTORY = [
  { day: 'Nov 21', rainfallMm: 4.2, waterloggingReports: 1 },
  { day: 'Nov 22', rainfallMm: 14.8, waterloggingReports: 3 },
  { day: 'Nov 23', rainfallMm: 28.5, waterloggingReports: 6 },
  { day: 'Nov 24', rainfallMm: 9.1, waterloggingReports: 2 },
  { day: 'Nov 25', rainfallMm: 2.0, waterloggingReports: 0 },
  { day: 'Nov 26', rainfallMm: 19.4, waterloggingReports: 4 },
  { day: 'Nov 27', rainfallMm: 11.6, waterloggingReports: 2 },
];

export const DEMO_ANALYTICS_HISTORY = [
  { date: 'Nov 21', totalVehicles: 13450, cars: 4920, motorcycles: 6510, buses: 1190, trucks: 830, avgDensity: 61 },
  { date: 'Nov 22', totalVehicles: 14120, cars: 5180, motorcycles: 6890, buses: 1210, trucks: 840, avgDensity: 66 },
  { date: 'Nov 23', totalVehicles: 12980, cars: 4760, motorcycles: 6210, buses: 1180, trucks: 830, avgDensity: 59 },
  { date: 'Nov 24', totalVehicles: 11240, cars: 4210, motorcycles: 5320, buses: 1020, trucks: 690, avgDensity: 48 },
  { date: 'Nov 25', totalVehicles: 15090, cars: 5540, motorcycles: 7340, buses: 1290, trucks: 920, avgDensity: 73 },
  { date: 'Nov 26', totalVehicles: 15620, cars: 5710, motorcycles: 7620, buses: 1340, trucks: 950, avgDensity: 77 },
  { date: 'Nov 27', totalVehicles: 14820, cars: 5420, motorcycles: 7210, buses: 1280, trucks: 910, avgDensity: 71 },
];
