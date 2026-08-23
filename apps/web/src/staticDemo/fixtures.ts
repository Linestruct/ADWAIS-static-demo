// Part of the ADWAIS project, licensed under the MIT License.
// Copyright (c) 2026 Marmenlind.
// See /LICENSE for license information.
// SPDX-License-Identifier: MIT

import type {
  BulletinPostResponseDto,
  CalendarEventDto,
  CrossSegmentDistributionResponse,
  FeedItem,
  GlobalKpi,
  MonitorAnalyticsDto,
  MonitorAvailabilitySeriesResponseDto,
  PortfolioImpactResponse,
  RevenueEfficiencyResponse,
  TenantResponseDto,
  TransactionDensityResponseDto,
  UptimeMonitorDto,
  WeatherDto,
} from '@types';
import {
  MOCK_ACCUMULATED_REVENUE,
  MOCK_CROSS_SEGMENT_DISTRIBUTION,
  MOCK_EFFICIENCY,
  MOCK_PORTFOLIO_IMPACT,
  MOCK_TRANSACTION_DENSITY_RESPONSE,
} from '../utils/mockKioskData';

const now = new Date();
const iso = (days = 0, hours = 0) => {
  const date = new Date(now);
  date.setDate(date.getDate() + days);
  date.setHours(hours, 0, 0, 0);
  return date.toISOString();
};
const dateOnly = (days = 0) => iso(days).slice(0, 10);

export const demoUser = {
  id: 'demo-user',
  name: 'Alex Demo',
  email: 'demo@adwais.local',
  role: 'Admin' as const,
};

export const demoWeather: WeatherDto = {
  location: 'Stockholm',
  temperature: 18.4,
  apparentTemperature: 17.8,
  precipitationProbability: 15,
  precipitation: 0,
  weatherCode: 2,
  fetchedAt: now.toISOString(),
};

export const demoBulletinPosts: BulletinPostResponseDto[] = [
  {
    id: 'bulletin-1',
    title: 'Quarterly all-hands on Thursday',
    body: 'Join us in the auditorium at 15:00 for the quarterly update, customer highlights, and team awards. A recording will be shared afterwards.',
    createdAt: iso(-1, 9),
    updatedAt: null,
    author: { id: 'demo-user', name: 'Alex Demo' },
  },
  {
    id: 'bulletin-2',
    title: 'New wellness benefit is live',
    body: 'The updated wellness allowance is now available. Submit receipts in the employee portal before 15 December.',
    createdAt: iso(-3, 11),
    updatedAt: null,
    author: { id: 'people-team', name: 'People & Culture' },
  },
  {
    id: 'bulletin-3',
    title: 'Office maintenance this weekend',
    body: 'The fourth floor will be closed Saturday morning while the ventilation system is serviced.',
    createdAt: iso(-5, 14),
    updatedAt: null,
    author: { id: 'facilities', name: 'Facilities' },
  },
];

export const demoCalendarEvents: CalendarEventDto[] = [
  {
    id: 'demo-planning',
    title: 'Delivery planning',
    description: 'Review the upcoming release plan and confirm owners for the next milestones.',
    location: 'Focus Room 2',
    startTime: iso(1, 9),
    endTime: iso(1, 10),
    eventType: 'Meeting',
    isRecurring: false,
    recurrence: 'None',
    userId: 'demo-user',
    userName: 'Alex Demo',
  },
  {
    id: 'demo-lunch',
    title: 'Team lunch',
    description: 'Monthly lunch for the product and operations teams.',
    location: 'Atrium',
    startTime: iso(2, 12),
    endTime: iso(2, 13),
    eventType: 'Social',
    isRecurring: false,
    recurrence: 'None',
    userId: 'people-team',
    userName: 'People & Culture',
  },
  {
    id: 'demo-town-hall',
    title: 'Company town hall',
    description: 'Business update followed by an open Q&A.',
    location: 'Auditorium',
    startTime: iso(4, 15),
    endTime: iso(4, 16),
    eventType: 'Meeting',
    isRecurring: true,
    recurrence: 'Monthly',
    userId: 'demo-user',
    userName: 'Alex Demo',
  },
];

const industrySource = { id: 'litium', name: 'Litium Commerce', url: 'https://www.litium.com', isActive: true };
const organizationSource = { id: 'motillo', name: 'Motillo', url: 'https://www.motillo.se', isActive: true };

export const demoFeedItems: FeedItem[] = [
  {
    id: 'industry-1',
    feedSourceId: 'litium',
    feedSource: industrySource,
    title: 'Commerce teams put real-time operations at the center',
    content: 'Modern commerce operations increasingly combine sales, availability, and service signals in one shared view.',
    link: 'https://www.litium.com',
    publishDate: iso(-1, 8),
    author: 'litium',
    imageUrl: null,
  },
  {
    id: 'industry-2',
    feedSourceId: 'litium',
    feedSource: industrySource,
    title: 'Five practical ways to improve B2B customer journeys',
    content: 'Clear account data, faster ordering, and transparent delivery information remain the highest-impact improvements.',
    link: 'https://www.litium.com',
    publishDate: iso(-2, 10),
    author: 'litium',
    imageUrl: null,
  },
  {
    id: 'industry-3',
    feedSourceId: 'litium',
    feedSource: industrySource,
    title: 'Retail outlook: steady growth across digital channels',
    content: 'Retailers are balancing measured growth with a renewed focus on margin and operational resilience.',
    link: 'https://www.litium.com',
    publishDate: iso(-4, 13),
    author: 'litium',
    imageUrl: null,
  },
  {
    id: 'organization-1',
    feedSourceId: 'motillo',
    feedSource: organizationSource,
    title: 'ADWAIS dashboard rollout reaches the next milestone',
    content: 'The operations dashboard now brings portfolio, fleet, and internal updates into one consistent workspace. The next phase focuses on richer comparisons and faster incident triage.',
    link: 'https://www.motillo.se',
    publishDate: iso(-1, 12),
    author: 'motillo',
    imageUrl: null,
  },
  {
    id: 'organization-2',
    feedSourceId: 'motillo',
    feedSource: organizationSource,
    title: 'Welcome to our newest commerce specialists',
    content: 'Three new colleagues have joined the delivery team in Stockholm. Say hello when you see them at the next Friday breakfast.',
    link: 'https://www.motillo.se',
    publishDate: iso(-3, 9),
    author: 'motillo',
    imageUrl: null,
  },
  {
    id: 'organization-3',
    feedSourceId: 'motillo',
    feedSource: organizationSource,
    title: 'Customer experience guild shares its autumn program',
    content: 'The guild will host short monthly sessions on accessibility, analytics, and service design. Everyone is welcome.',
    link: 'https://www.motillo.se',
    publishDate: iso(-6, 14),
    author: 'motillo',
    imageUrl: null,
  },
];

const tenantNames = ['Nordic Nest', 'Atlas Tools', 'Green Market', 'Fjord Living', 'Urban Trail', 'Scandia Pro'];
const tenantTypes = ['B2C', 'B2B', 'Mixed', 'B2C', 'Mixed', 'B2B'] as const;

export const demoTenants: TenantResponseDto[] = tenantNames.map((name, index) => ({
  id: `t-${index}`,
  name,
  type: tenantTypes[index],
  orderProvider: 'Litium',
  orderProviderSettings: { endpointUrl: `https://${name.toLowerCase().replace(/ /g, '-')}.example` },
  orderProviderConfiguredSecretKeys: [],
  imageUrl: null,
  currentlyFetching: false,
  fetchedFrom: iso(-30),
  fetchedUntil: now.toISOString(),
  lastPolled: new Date(now.getTime() - (index + 2) * 60_000).toISOString(),
  orderFetchingEnabled: true,
  monitorCount: 2,
  lastSyncError: null,
  hasOrderProviderSettings: true,
}));

const monitorStatuses = ['UP', 'UP', 'UP', 'DEGRADED', 'UP', 'DOWN'] as const;

export const demoMonitors: UptimeMonitorDto[] = demoTenants.flatMap((tenant, tenantIndex) =>
  ['Storefront', 'Checkout'].map((label, monitorIndex) => {
    const index = tenantIndex * 2 + monitorIndex;
    return {
      id: index + 1,
      tenantId: tenant.id,
      tenantName: tenant.name,
      type: label === 'Storefront' ? 'Website' : 'API',
      name: `${tenant.name} - ${label}`,
      url: `${tenant.orderProviderSettings?.endpointUrl}/${label.toLowerCase()}`,
      updateInterval: 60,
      latencyDegradedFloor: 450,
      uptimeSla: 99.9,
      currentUptimePercentage: index === 11 ? 98.72 : 99.91 + (index % 4) * 0.02,
      currentLatency: index === 7 ? 612 : 115 + index * 19,
      uptimeMonitorEnabled: true,
      currentStatus: monitorStatuses[tenantIndex],
      lastUpdate: new Date(now.getTime() - (index + 1) * 15_000).toISOString(),
      lastUptimeUpdate: new Date(now.getTime() - 90_000).toISOString(),
      lastLatencyUpdate: new Date(now.getTime() - 45_000).toISOString(),
      createdDate: iso(-180),
      lastSyncError: null,
      tags: [tenantTypes[tenantIndex], label === 'Storefront' ? 'customer-facing' : 'checkout'],
      tenantBaseUrl: tenant.orderProviderSettings?.endpointUrl ?? null,
      tenantImageUrl: null,
      httpMethod: 'GET',
      timeoutSeconds: 10,
      sslExpiresAt: iso(120),
      domainExpiresAt: iso(240),
      monitoredRegions: ['eu-north', 'eu-west'],
      currentStateDurationSeconds: 3600 + index * 300,
      latestIncident: null,
    } satisfies UptimeMonitorDto;
  }),
);

export const demoMonitorAnalytics: MonitorAnalyticsDto = {
  globalAverageLatency: 224,
  latencyPoints: Array.from({ length: 30 }, (_, index) => ({
    timestamp: iso(index - 29, 12),
    average: Math.round(210 + Math.sin(index / 3) * 48 + index * 1.5),
    previousAverage: Math.round(226 + Math.sin((index + 2) / 3) * 44),
    p10: Math.round(125 + Math.sin(index / 4) * 20),
    p90: Math.round(390 + Math.sin(index / 2.5) * 70),
    currentState: 'Observed',
    previousState: 'Observed',
  })),
  kpis: {
    averageUptime: 99.87,
    previousAverageUptime: 99.81,
    uptimeGrowthPercentage: 0.06,
    averageLatency: 224,
    previousAverageLatency: 247,
    latencyGrowthPercentage: -9.31,
    highestLatency: 612,
    previousHighestLatency: 680,
    highestLatencyGrowthPercentage: -10,
    lowestLatency: 94,
    previousLowestLatency: 102,
    lowestLatencyGrowthPercentage: -7.84,
  },
};

export const demoAvailability: MonitorAvailabilitySeriesResponseDto = {
  periodStart: dateOnly(-29),
  periodEnd: dateOnly(),
  averageUptimePercentage: 99.87,
  lowestUptimePercentage: 98.72,
  points: Array.from({ length: 30 }, (_, index) => ({
    date: dateOnly(index - 29),
    endDate: dateOnly(index - 28),
    uptimePercentage: index === 22 ? 98.72 : Number((99.82 + (index % 5) * 0.04).toFixed(2)),
    lowestMonitorUptimePercentage: index === 22 ? 96.4 : Number((99.35 + (index % 4) * 0.12).toFixed(2)),
    monitorCount: demoMonitors.length,
    isPartial: index === 29,
  })),
};

export const demoFinancialKpis: GlobalKpi = {
  currentRevenue: 28_640_000,
  previousRevenue: 25_180_000,
  revenueGrowthPercentage: 13.74,
  transactionVolume: 48_920,
  volumeGrowthPercentage: 8.63,
  averageOrderValue: 585,
  aovGrowthPercentage: 4.71,
  activeTenants: demoTenants.length,
  activeTenantsGrowthPercentage: 20,
  averageRevenuePerTenant: 4_773_333,
  arptGrowthPercentage: 6.42,
};

export const demoAccumulatedRevenue = MOCK_ACCUMULATED_REVENUE;
export const demoPortfolioImpact = MOCK_PORTFOLIO_IMPACT as PortfolioImpactResponse;
export const demoEfficiency = MOCK_EFFICIENCY as RevenueEfficiencyResponse;
export const demoCrossSegmentDistribution = MOCK_CROSS_SEGMENT_DISTRIBUTION as CrossSegmentDistributionResponse;
export const demoTransactionDensity = MOCK_TRANSACTION_DENSITY_RESPONSE as TransactionDensityResponseDto;

export const demoDailyRevenueDelta = demoAccumulatedRevenue.map(point => ({
  timestamp: point.timestamp,
  netGrowthAddition: (point.currentRevenue ?? 0) - (point.previousRevenue ?? 0),
}));

export const demoCumulativeGrowthDelta = demoAccumulatedRevenue.map(point => ({
  timestamp: point.timestamp,
  currentCumulative: point.currentAccumulated,
  previousCumulative: point.previousAccumulated,
  cumulativeGrowthDelta: (point.currentAccumulated ?? 0) - (point.previousAccumulated ?? 0),
}));

export const demoOrderDistribution = Array.from({ length: 12 }, (_, index) => ({
  binLabel: `${index * 500}-${(index + 1) * 500}`,
  minValue: index * 500,
  maxValue: (index + 1) * 500,
  orderCount: Math.max(14, Math.round(980 * Math.exp(-index / 3.2))),
  cumulativePercentage: Math.min(100, Math.round((index + 1) / 12 * 1000) / 10),
  kdeDensity: Number((0.9 * Math.exp(-index / 3)).toFixed(3)),
}));

export const demoSystemHealth = {
  databaseStatus: 'Healthy',
  hangfire: { status: 'Healthy', failedJobs: 0, processingJobs: 2, scheduledJobs: 4 },
  sync: { status: 'Healthy', globalSyncError: null },
  lastLitiumSync: new Date(now.getTime() - 2 * 60_000).toISOString(),
  lastFleetUpdate: new Date(now.getTime() - 45_000).toISOString(),
  lastFleetUptimeUpdate: new Date(now.getTime() - 70_000).toISOString(),
  lastFleetLatencyUpdate: new Date(now.getTime() - 35_000).toISOString(),
};
