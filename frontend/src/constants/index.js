export const ALERT_STATUSES = {
  ACTIVE: 'active',
  ACKNOWLEDGED: 'acknowledged',
  RESOLVED: 'resolved',
}

export const ALERT_SEVERITIES = {
  CRITICAL: 'critical',
  WARNING: 'warning',
  INFO: 'info',
}

export const SENSOR_TYPES = {
  CPU: 'cpu',
  MEMORY: 'memory',
  DISK: 'disk',
  NETWORK: 'network',
  TEMPERATURE: 'temperature',
  POWER: 'power',
}

export const TIME_RANGES = {
  HOUR_24: { label: 'Last 24 Hours', value: 24 },
  DAYS_7: { label: 'Last 7 Days', value: 168 },
  DAYS_30: { label: 'Last 30 Days', value: 720 },
  CUSTOM: { label: 'Custom Range', value: 'custom' },
}
