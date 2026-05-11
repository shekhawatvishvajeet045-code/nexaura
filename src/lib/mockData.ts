// ===== MOCK ENVIRONMENTAL DATA =====

export const aqiData24h = [
  { time: '00:00', value: 38 }, { time: '01:00', value: 35 },
  { time: '02:00', value: 32 }, { time: '03:00', value: 30 },
  { time: '04:00', value: 28 }, { time: '05:00', value: 31 },
  { time: '06:00', value: 36 }, { time: '07:00', value: 45 },
  { time: '08:00', value: 52 }, { time: '09:00', value: 48 },
  { time: '10:00', value: 44 }, { time: '11:00', value: 42 },
  { time: '12:00', value: 46 }, { time: '13:00', value: 50 },
  { time: '14:00', value: 47 }, { time: '15:00', value: 43 },
  { time: '16:00', value: 49 }, { time: '17:00', value: 55 },
  { time: '18:00', value: 58 }, { time: '19:00', value: 52 },
  { time: '20:00', value: 46 }, { time: '21:00', value: 42 },
  { time: '22:00', value: 39 }, { time: '23:00', value: 36 },
]

export const pollutionWeekly = [
  { zone: 'Zone A', pm25: 12, pm10: 28, no2: 18 },
  { zone: 'Zone B', pm25: 22, pm10: 35, no2: 25 },
  { zone: 'Zone C', pm25: 8, pm10: 15, no2: 12 },
  { zone: 'Zone D', pm25: 31, pm10: 48, no2: 35 },
  { zone: 'Zone E', pm25: 15, pm10: 22, no2: 20 },
  { zone: 'Zone F', pm25: 18, pm10: 30, no2: 22 },
]

export const sensorNodes = [
  { id: 'N-001', x: 15, y: 25, aqi: 42, status: 'active', type: 'air' },
  { id: 'N-002', x: 35, y: 18, aqi: 38, status: 'active', type: 'noise' },
  { id: 'N-003', x: 55, y: 40, aqi: 55, status: 'active', type: 'air' },
  { id: 'N-004', x: 72, y: 30, aqi: 28, status: 'active', type: 'temp' },
  { id: 'N-005', x: 25, y: 60, aqi: 45, status: 'active', type: 'air' },
  { id: 'N-006', x: 45, y: 55, aqi: 62, status: 'warning', type: 'pollution' },
  { id: 'N-007', x: 65, y: 65, aqi: 35, status: 'active', type: 'noise' },
  { id: 'N-008', x: 80, y: 50, aqi: 48, status: 'active', type: 'air' },
  { id: 'N-009', x: 20, y: 80, aqi: 32, status: 'active', type: 'temp' },
  { id: 'N-010', x: 50, y: 75, aqi: 41, status: 'active', type: 'air' },
  { id: 'N-011', x: 85, y: 20, aqi: 58, status: 'warning', type: 'pollution' },
  { id: 'N-012', x: 40, y: 85, aqi: 29, status: 'active', type: 'noise' },
]

export const liveStats = {
  aqi: { value: 42, label: 'Air Quality Index', status: 'Good', color: '#00F5D4' },
  noise: { value: 38, label: 'Noise Level', unit: 'dB', status: 'Quiet', color: '#B9A7FF' },
  pollution: { value: 15, label: 'Pollution Score', max: 100, status: 'Low', color: '#00F5D4' },
  temperature: { value: 24.5, label: 'Temperature', unit: '°C', status: 'Normal', color: '#B9A7FF' },
}

export const networkStats = {
  totalNodes: 12847,
  activeContributors: 3291,
  dataPointsToday: 847293,
  verifiedRecords: 2847103,
  totalStaked: 45200000,
  rewardsDistributed: 12800000,
  uptime: 99.97,
  latency: 42,
}

export const tokenomics = {
  stats: [
    { label: 'Total Nodes', value: '12847', prefix: '', suffix: '' },
    { label: 'Contributors', value: '3291', prefix: '', suffix: '' },
    { label: 'Total Staked', value: '45', prefix: '$', suffix: 'M' },
    { label: 'Rewards Distributed', value: '12.8', prefix: '$', suffix: 'M' },
  ]
}

export const tokenEconomy = {
  tokenName: '$NAURA',
  totalSupply: '1,000,000,000',
  circulatingSupply: '247,500,000',
  stakingAPY: '12.4%',
  contributorRewards: '35%',
  ecosystemFund: '25%',
  teamAllocation: '15%',
  communityIncentives: '25%',
}

export const useCases = [
  {
    title: 'Smart Cities',
    description: 'Enable urban planners with real-time hyperlocal environmental intelligence for better infrastructure decisions.',
    icon: 'Building2',
    stat: '2,400+',
    statLabel: 'Cities Connected',
  },
  {
    title: 'Climate Startups',
    description: 'Access verified environmental datasets via API to power climate-tech innovations and research.',
    icon: 'Leaf',
    stat: '180+',
    statLabel: 'Startups Powered',
  },
  {
    title: 'Real Estate Intelligence',
    description: 'Environmental scoring for properties — air quality, noise pollution, and sustainability metrics.',
    icon: 'Home',
    stat: '50K+',
    statLabel: 'Properties Scored',
  },
  {
    title: 'Government Monitoring',
    description: 'Tamper-proof environmental compliance data for regulatory frameworks and ESG reporting.',
    icon: 'Shield',
    stat: '45',
    statLabel: 'Agencies Using',
  },
]

export const howItWorks = [
  {
    step: 1,
    title: 'Collect',
    subtitle: 'Data Acquisition',
    description: 'IoT sensors and contributors submit real-time environmental data — air quality, noise, temperature, and pollution levels.',
    icon: 'Satellite',
  },
  {
    step: 2,
    title: 'Verify',
    subtitle: 'AI Validation',
    description: 'Advanced AI models authenticate data integrity, detect anomalies, and filter out manipulated or duplicate submissions.',
    icon: 'BrainCircuit',
  },
  {
    step: 3,
    title: 'Monetize',
    subtitle: 'Data Economy',
    description: 'Verified data becomes accessible through APIs and dashboards. Contributors earn $NAURA tokens for valid submissions.',
    icon: 'Coins',
  },
]

export const pipelineSteps = [
  { id: 'sensor', label: 'IoT Sensors', sublabel: 'Data Collection', icon: 'Radio' },
  { id: 'ai', label: 'AI Engine', sublabel: 'Verification', icon: 'BrainCircuit' },
  { id: 'chain', label: 'Blockchain', sublabel: 'On-Chain Storage', icon: 'Link' },
  { id: 'api', label: 'API Gateway', sublabel: 'Data Distribution', icon: 'Globe' },
]
