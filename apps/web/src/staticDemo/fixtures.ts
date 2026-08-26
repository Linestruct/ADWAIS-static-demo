// Part of the ADWAIS project, licensed under the MIT License.
// Copyright (c) 2026 Marmenlind.
// See /LICENSE for license information.
// SPDX-License-Identifier: MIT

import type {
  BackgroundJobStatusDto,
  BulletinPostResponseDto,
  CalendarEventDto,
  CrossSegmentDistributionResponse,
  FeedItem,
  FetchIntervalsDto,
  GlobalConfigDto,
  GlobalKpi,
  MonitorAnalyticsDto,
  MonitorAvailabilitySeriesResponseDto,
  PortfolioImpactResponse,
  ProviderDescriptor,
  RecurringJobDto,
  RevenueEfficiencyResponse,
  SystemHealthDto,
  TenantResponseDto,
  TransactionDensityResponseDto,
  UptimeMonitorDto,
  UserResponseDto,
  WeatherDto,
} from '@types';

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

export const demoUsers: UserResponseDto[] = [
  demoUser,
  { id: 'demo-user-2', name: 'Maja Lindberg', email: 'maja.lindberg@motillo.se', role: 'Admin' },
  { id: 'demo-user-3', name: 'Erik Sandström', email: 'erik.sandstrom@motillo.se', role: 'Employee' },
  { id: 'demo-user-4', name: 'Nora Berg', email: 'nora.berg@motillo.se', role: 'Employee' },
  { id: 'demo-user-5', name: 'Viktor Holm', email: 'viktor.holm@motillo.se', role: 'Employee' },
  { id: 'demo-user-6', name: 'Sara Nyström', email: 'sara.nystrom@motillo.se', role: 'Employee' },
  { id: 'demo-user-7', name: 'Operations Display', email: null, role: 'Kiosk' },
];

export const demoFetchIntervals: FetchIntervalsDto = {
  latencyFetchIntervalMinutes: 5,
  uptimeFetchIntervalMinutes: 15,
  statusFetchIntervalMinutes: 5,
  orderFetchIntervalMinutes: 10,
  userStatsFetchIntervalMinutes: 60,
  feedFetchIntervalHours: 2,
};

export const demoGlobalConfig: GlobalConfigDto = {
  id: 1,
  lastPolled: new Date(now.getTime() - 2 * 60_000).toISOString(),
  orderFetchEnabled: true,
  monitoringFetchEnabled: true,
  monitoringProvider: 'uptimerobot',
  monitoringProviderSettings: { endpointUrl: 'https://api.uptimerobot.com/v2' },
  monitoringProviderConfiguredSecretKeys: ['apiKey'],
  orderFetchIntervalMinutes: demoFetchIntervals.orderFetchIntervalMinutes,
  uptimeFetchIntervalMinutes: demoFetchIntervals.uptimeFetchIntervalMinutes,
  latencyFetchIntervalMinutes: demoFetchIntervals.latencyFetchIntervalMinutes,
  userStatsFetchIntervalMinutes: demoFetchIntervals.userStatsFetchIntervalMinutes,
  feedFetchIntervalHours: demoFetchIntervals.feedFetchIntervalHours,
  systemEventRetentionDays: 30,
  monitorsCount: 120,
  monitorsLimit: 250,
  activeSubscription: 'Business',
  weatherLocation: 'Stockholm, SE',
  weatherFetchIntervalMinutes: 15,
  reportingTimeZoneId: 'Europe/Stockholm',
};

export const demoMonitoringProviders: ProviderDescriptor[] = [{
  id: 'uptimerobot',
  displayName: 'UptimeRobot',
  settings: [
    { key: 'apiKey', label: 'API Key', inputType: 'password', required: true, placeholder: 'Configured in production' },
    { key: 'endpointUrl', label: 'API Endpoint', inputType: 'text', required: true, placeholder: 'https://api.uptimerobot.com/v2' },
  ],
}];

export const demoRecurringJobs: RecurringJobDto[] = [
  ['monitor-sync', '*/5 * * * *', 4, 1, 'Succeeded', 8.4],
  ['uptime-sync', '*/15 * * * *', 12, 3, 'Succeeded', 14.8],
  ['latency-sync', '*/5 * * * *', 3, 2, 'Succeeded', 11.2],
  ['order-sync', '*/10 * * * *', 8, 2, 'Succeeded', 22.6],
  ['user-stats-sync', '0 * * * *', 47, 13, 'Succeeded', 5.7],
  ['feed-fetch', '0 */2 * * *', 84, 36, 'Succeeded', 3.9],
  ['weather-fetch', '*/15 * * * *', 11, 4, 'Succeeded', 1.1],
].map(([id, cron, nextMinutes, lastMinutes, lastJobState, lastJobDuration]) => ({
  id: String(id),
  cron: String(cron),
  nextExecution: new Date(now.getTime() + Number(nextMinutes) * 60_000).toISOString(),
  lastExecution: new Date(now.getTime() - Number(lastMinutes) * 60_000).toISOString(),
  lastJobState: String(lastJobState),
  lastJobDuration: Number(lastJobDuration),
}));

const recentJobNames = ['Monitor Sync', 'Latency Sync', 'Order Sync', 'Uptime Sync', 'Weather Fetch', 'Feed Fetch'];
export const demoRecentJobs: BackgroundJobStatusDto[] = Array.from({ length: 14 }, (_, index) => ({
  jobId: `demo-job-${String(8421 - index)}`,
  jobName: recentJobNames[index % recentJobNames.length],
  jobArgs: index % 4 === 0 ? `tenantId: ${demoUsers[(index % 5) + 1].id}` : null,
  state: index === 0 ? 'Processing' : index === 9 ? 'Failed' : 'Succeeded',
  createdAt: new Date(now.getTime() - index * 7 * 60_000).toISOString(),
  durationSeconds: index === 0 ? null : Number((2.4 + (index % 6) * 3.7).toFixed(1)),
  exceptionMessage: index === 9 ? 'Provider request timed out. The next scheduled run will retry automatically.' : null,
  tenantName: index % 4 === 0 ? ['CDW', 'Ferguson', 'ASOS', 'Grainger'][Math.floor(index / 4) % 4] : null,
  monitorName: index % 3 === 0 ? 'Customer-facing endpoint' : null,
}));

export const demoSystemEvents = [
  { id: 1, timestamp: new Date(now.getTime() - 40_000).toISOString(), level: 'Info', source: 'FleetSync', message: 'Monitor metadata synchronization completed.', details: '120 monitors processed in 8.4 seconds.' },
  { id: 2, timestamp: new Date(now.getTime() - 3 * 60_000).toISOString(), level: 'Info', source: 'LatencySync', message: 'Latency measurements refreshed.', details: '40 customer-facing endpoints updated across 10 regions.' },
  { id: 3, timestamp: new Date(now.getTime() - 8 * 60_000).toISOString(), level: 'Info', source: 'OrderSync', message: 'Order ingestion completed for 30 tenants.', details: '3,096 transactions added; no duplicates detected.' },
  { id: 4, timestamp: new Date(now.getTime() - 16 * 60_000).toISOString(), level: 'Warning', source: 'UptimeSync', message: 'A provider response was slower than expected.', details: 'The request succeeded on retry after 2.8 seconds.' },
  { id: 5, timestamp: new Date(now.getTime() - 31 * 60_000).toISOString(), level: 'Info', source: 'FeedFetch', message: 'Industry and organization feeds refreshed.', details: '18 articles are available in the intranet feed.' },
  { id: 6, timestamp: new Date(now.getTime() - 54 * 60_000).toISOString(), level: 'Info', source: 'WeatherFetch', message: 'Stockholm weather observation updated.' },
  { id: 7, timestamp: new Date(now.getTime() - 79 * 60_000).toISOString(), level: 'Error', source: 'OrderSync', message: 'One tenant order request timed out.', details: 'The tenant was queued for the next scheduled retry.', tenant: { id: 'demo-tenant-08', name: 'Ferguson' }, tenantId: 'demo-tenant-08' },
  { id: 8, timestamp: new Date(now.getTime() - 2 * 60 * 60_000).toISOString(), level: 'Info', source: 'Retention', message: 'Expired system events removed.', details: 'Events older than 30 days were deleted.' },
  { id: 9, timestamp: new Date(now.getTime() - 3 * 60 * 60_000).toISOString(), level: 'Info', source: 'Scheduler', message: 'Recurring schedules reconciled successfully.' },
];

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

const industrySource = { id: 'litium', name: 'Litium Commerce', url: 'https://www.litium.com/blog', isActive: true };
const organizationSource = { id: 'motillo', name: 'Motillo', url: 'https://www.motillo.com/sv/aktuellt', isActive: true };

const industryArticles = [
  ['How to integrate ERP with a B2B webshop in 2026', 'A practical guide to architecture, data flows, and implementation choices for reliable ERP and commerce integration.', 'https://www.litium.com/blog/how-to-integrate-erp-with-a-b2b-webshop-in-2026', '2026-08-11T08:00:00.000Z'],
  ['How to Choose a B2B E-Commerce Platform in 2026', 'What manufacturers, wholesalers, and distributors should compare when selecting a platform for complex digital sales.', 'https://www.litium.com/blog/how-to-choose-a-b2b-e-commerce-platform-in-2026', '2026-07-01T08:00:00.000Z'],
  ['How does customer-specific pricing work in B2B e-commerce?', 'An overview of contract pricing, account structures, and real-time ERP data in a modern B2B buying journey.', 'https://www.litium.com/blog', '2026-06-16T08:00:00.000Z'],
  ['What features does an e-commerce platform for wholesalers need?', 'Six capabilities that help wholesalers manage complex pricing, assortments, order flows, and customer self-service.', 'https://www.litium.com/blog/ecommerce-platform-wholesaler-features', '2026-05-26T08:00:00.000Z'],
  ['Digital B2B commerce is no longer a side revenue stream', 'Litium’s 2026 Nordic report shows digital sales becoming central to B2B strategy, with AI emerging as a growth driver.', 'https://www.litium.com/blog/digital-b2b-commerce-is-no-longer-a-side-revenue-stream', '2026-05-04T08:00:00.000Z'],
  ['E-commerce platform for manufacturing: 7 features you actually need', 'A focused checklist for product data, spare parts, account pricing, integrations, and international growth.', 'https://www.litium.com/blog', '2026-04-14T08:00:00.000Z'],
  ['Litium launches packaged e-commerce solution integrated with Monitor ERP', 'A standardized B2B commerce package connects ordering, customer pricing, and order history directly to Monitor ERP.', 'https://www.litium.com/blog/litium-launches-packaged-e-commerce-solution-fully-integrated-with-monitor-erp', '2026-01-29T08:00:00.000Z'],
  ['Agentic commerce: the next step in e-commerce', 'How connected commerce data and AI agents may reshape product discovery, service, and digital buying journeys.', 'https://www.litium.com/blog', '2025-11-17T08:00:00.000Z'],
  ['Digital commerce guides customers toward sustainable choices', 'Transparent product data and digital buying tools can help customers compare sustainability attributes at the point of purchase.', 'https://www.litium.com/blog/digital-commerce-guides-customers-toward-sustainable-choices', '2025-11-03T08:00:00.000Z'],
  ['How to run an effective and profitable B2B ecommerce', 'A guide to customer journeys, account pricing, integrations, scalability, and the operating model behind profitable digital sales.', 'https://www.litium.com/blog/how-to-run-an-effective-and-profitable-b2b-ecommerce', '2025-09-09T08:00:00.000Z'],
] as const;

const organizationArticles = [
  ['Litium vs Norce: Vilken e-handelsplattform passar er bäst?', 'En jämförelse av arkitektur, B2B-funktionalitet, produktinformation, driftmodell och total ägandekostnad.', 'https://www.motillo.com/sv/aktuellt/litium-vs-norce-vilken-e-handelsplattform-passar-er-bast', '2026-07-10T08:00:00.000Z', 'https://cdn.sanity.io/images/g4p5g1n1/production/7e511050aed6c25d2acc8dd453bb641e2145db75-1672x941.png?auto=format&fit=max&q=75&w=1600'],
  ['Introduktion till Norce – en headless-plattform för B2B och B2C', 'Norce Commerce förklaras från API-first-arkitektur och inbyggd prissättning till målgrupp, integrationer och förvaltning.', 'https://www.motillo.com/sv/aktuellt/introduktion-till-norce-en-headless-plattform-anpassad-for-b2b-och-b2c', '2026-07-10T07:00:00.000Z', 'https://cdn.sanity.io/images/g4p5g1n1/production/37fa8fba7e18056eb923a30a329679d0309f97f3-2560x1707.jpg?auto=format&fit=max&q=75&w=1600'],
  ['Introduktion till Litium – e-handelsplattformen för B2B och B2C', 'En genomgång av Litiums integrerade e-handel, CMS och PIM samt hur plattformen implementeras med solution partners.', 'https://www.motillo.com/sv/aktuellt/litium-ehandelsplattform', '2026-07-01T08:00:00.000Z', 'https://cdn.sanity.io/images/g4p5g1n1/production/69d9aa01821872f977d69af3ca84cf70e32fb62a-3700x2287.jpg?auto=format&fit=max&q=75&w=1600'],
  ['MedusaJS vs Shopify: open source-flexibilitet eller färdig SaaS?', 'Motillo jämför kostnad, flexibilitet, ägandeskap och tekniskt djup mellan en öppen commerce-motor och en färdig SaaS-plattform.', 'https://www.motillo.com/sv/aktuellt', '2026-07-18T08:00:00.000Z', 'https://cdn.sanity.io/images/g4p5g1n1/production/37fa8fba7e18056eb923a30a329679d0309f97f3-2560x1707.jpg?auto=format&fit=max&q=75&w=1600'],
  ['Så kan kund och utvecklingspartner samverka med AI-utveckling', 'AI-verktyg förändrar hur idéer prototypas och levereras, men gemensamma mål, kvalitetskrav och ansvar är fortfarande avgörande.', 'https://www.motillo.com/sv/aktuellt', '2026-06-12T08:00:00.000Z', 'https://cdn.sanity.io/images/g4p5g1n1/production/69d9aa01821872f977d69af3ca84cf70e32fb62a-3700x2287.jpg?auto=format&fit=max&q=75&w=1600'],
  ['Två strategier för vidareutveckling av er e-handel', 'Jämn kapacitet och fokuserade initiativ jämförs som två sätt att prioritera löpande förbättring efter lansering.', 'https://www.motillo.com/sv/aktuellt/tva-olika-strategier-for-vidareutveckling-av-er-e-handel', '2025-07-01T08:00:00.000Z', 'https://cdn.sanity.io/images/g4p5g1n1/production/8cdf24ad8eb80f87a5346d74225ae8fdb64f5816-1036x739.webp?auto=format&fit=max&q=75&w=1600'],
  ['GPSR – ny lagstiftning för tryggare produkter i e-handeln', 'Vad e-handlare behöver tänka på kring produktsäkerhet, leverantörsinformation och tydlig dokumentation enligt GPSR.', 'https://www.motillo.com/sv/aktuellt/gpsr-ny-lagstiftning-for-tryggare-produkter-i-e-handeln', '2024-12-19T08:00:00.000Z', 'https://cdn.sanity.io/images/g4p5g1n1/production/8cdf24ad8eb80f87a5346d74225ae8fdb64f5816-1036x739.webp?auto=format&fit=max&q=75&w=1600'],
  ['WCAG – vad innebär det för dig som e-handlare?', 'Tillgänglig struktur, robust kod och tydligt innehåll förbättrar köpupplevelsen och hjälper e-handlare att möta nya krav.', 'https://www.motillo.com/sv/aktuellt/wcag-vad-innebar-det-for-dig-som-e-handlare', '2024-06-25T08:00:00.000Z', 'https://cdn.sanity.io/images/g4p5g1n1/production/8cdf24ad8eb80f87a5346d74225ae8fdb64f5816-1036x739.webp?auto=format&fit=max&q=75&w=1600'],
] as const;

export const demoFeedItems: FeedItem[] = [
  ...industryArticles.map(([title, content, link, publishDate], index) => ({
    id: `industry-${index + 1}`, feedSourceId: 'litium', feedSource: industrySource,
    title, content, link, publishDate, author: 'litium', imageUrl: null,
  })),
  ...organizationArticles.map(([title, content, link, publishDate, imageUrl], index) => ({
    id: `organization-${index + 1}`, feedSourceId: 'motillo', feedSource: organizationSource,
    title, content, link, publishDate, author: 'motillo', imageUrl,
  })),
];

const demoTenantProfiles = [
  ['W.W. Grainger', 'B2B', 'https://www.grainger.com', 9_000, 18, 1.10],
  ['Fastenal', 'B2B', 'https://www.fastenal.com', 7_000, 24, 1.08],
  ['Thermo Fisher Scientific', 'B2B', 'https://www.thermofisher.com', 30_000, 8, 1.04],
  ['Siemens AG', 'B2B', 'https://www.siemens.com', 38_000, 7, 1.03],
  ['Caterpillar', 'B2B', 'https://parts.cat.com', 24_000, 9, 1.06],
  ['CDW Corporation', 'B2B', 'https://www.cdw.com', 15_000, 20, 1.16],
  ['Ferguson', 'B2B', 'https://www.ferguson.com', 12_000, 22, 1.08],
  ['MSC Industrial Supply', 'B2B', 'https://www.mscdirect.com', 8_500, 25, 1.09],
  ['BASF', 'B2B', 'https://www.basf.com', 45_000, 6, 1.02],
  ['Schneider Electric', 'B2B', 'https://www.se.com', 22_000, 12, 1.05],
  ['ASOS', 'B2C', 'https://www.asos.com', 700, 320, 1.85],
  ['H&M', 'B2C', 'https://www.hm.com', 600, 430, 1.75],
  ['Sephora', 'B2C', 'https://www.sephora.com', 900, 280, 1.70],
  ['Chewy', 'B2C', 'https://www.chewy.com', 1_000, 245, 1.25],
  ['Wayfair', 'B2C', 'https://www.wayfair.com', 2_500, 125, 1.65],
  ['Zalando', 'B2C', 'https://www.zalando.com', 850, 260, 1.80],
  ['Decathlon', 'B2C', 'https://www.decathlon.com', 1_100, 185, 1.55],
  ['Uniqlo', 'B2C', 'https://www.uniqlo.com', 650, 235, 1.65],
  ['IKEA', 'B2C', 'https://www.ikea.com', 2_200, 155, 1.55],
  ['Lululemon', 'B2C', 'https://www.lululemon.com', 1_400, 115, 1.60],
  ['Nike', 'Mixed', 'https://www.nike.com', 1_300, 225, 1.85],
  ['Apple', 'Mixed', 'https://www.apple.com', 7_000, 95, 2.05],
  ['Dell Technologies', 'Mixed', 'https://www.dell.com', 9_000, 78, 1.75],
  ['Bosch', 'Mixed', 'https://www.bosch.com', 3_500, 105, 1.45],
  ['LEGO', 'Mixed', 'https://www.lego.com', 1_000, 185, 2.30],
  ['Sony', 'Mixed', 'https://www.sony.com', 5_000, 82, 1.90],
  ['DJI', 'Mixed', 'https://www.dji.com', 7_500, 58, 1.80],
  ['Stanley Black & Decker', 'Mixed', 'https://www.stanleyblackanddecker.com', 3_000, 72, 1.50],
  ["L'Oréal", 'Mixed', 'https://www.loreal.com', 1_400, 215, 1.65],
  ['Sennheiser', 'Mixed', 'https://www.sennheiser.com', 4_500, 75, 1.55],
] as const;

const tenantGrowth = [12.4, 7.8, 4.1, -3.2, 9.7, 15.6, 6.2, -5.8, 2.9, 11.3, 18.4, 13.1, 8.6, 5.4, -7.2, 16.9, 10.8, 3.6, 14.2, -2.1, 21.5, 17.2, 8.9, -4.7, 24.1, 6.8, 12.7, -8.4, 19.6, 4.9];
const tenantUuid = (index: number) => `00000000-0000-4000-8000-${String(index + 1).padStart(12, '0')}`;

export const demoTenants: TenantResponseDto[] = demoTenantProfiles.map(([name, type, endpointUrl], index) => ({
  id: tenantUuid(index),
  name,
  type,
  orderProvider: 'Demo',
  orderProviderSettings: { endpointUrl },
  orderProviderConfiguredSecretKeys: [],
  imageUrl: null,
  currentlyFetching: false,
  fetchedFrom: iso(-30),
  fetchedUntil: now.toISOString(),
  lastPolled: new Date(now.getTime() - (index + 2) * 60_000).toISOString(),
  orderFetchingEnabled: true,
  monitorCount: 4,
  lastSyncError: null,
  hasOrderProviderSettings: true,
}));

export const demoMonitors: UptimeMonitorDto[] = demoTenants.flatMap((tenant, tenantIndex) =>
  [tenant.type === 'B2B' ? 'Procurement portal' : 'Online store', tenant.type === 'B2B' ? 'Account sign-in' : tenant.type === 'B2C' ? 'Checkout journey' : 'Partner portal', 'Test storefront', 'Development API'].map((label, monitorIndex) => {
    const index = tenantIndex * 4 + monitorIndex;
    const status = index % 47 === 0 ? 'DOWN' : index % 29 === 0 ? 'DEGRADED' : 'UP';
    const baseUrl = tenant.orderProviderSettings?.endpointUrl ?? '';
    return {
      id: index + 1,
      tenantId: tenant.id,
      tenantName: tenant.name,
      type: 'Http',
      name: label,
      url: monitorIndex === 0 ? baseUrl : `${baseUrl}/${monitorIndex === 3 ? 'health' : label.toLowerCase().replace(/ /g, '-')}`,
      updateInterval: 300,
      latencyDegradedFloor: 420,
      uptimeSla: 99.9,
      currentUptimePercentage: status === 'DOWN' ? 98.72 : status === 'DEGRADED' ? 99.62 : 99.94 + (index % 5) * 0.01,
      currentLatency: status === 'DOWN' ? 680 : status === 'DEGRADED' ? 510 : 105 + (index * 17) % 245,
      uptimeMonitorEnabled: true,
      currentStatus: status,
      lastUpdate: new Date(now.getTime() - (index + 1) * 15_000).toISOString(),
      lastUptimeUpdate: new Date(now.getTime() - 90_000).toISOString(),
      lastLatencyUpdate: new Date(now.getTime() - 45_000).toISOString(),
      createdDate: iso(-180),
      lastSyncError: null,
      tags: [tenant.type, monitorIndex < 2 ? 'CUSTOMER-FACING' : monitorIndex === 2 ? 'TEST' : 'DEV'],
      tenantBaseUrl: baseUrl,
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
  latencyPoints: Array.from({ length: 30 }, (_, index) => {
    const average = Math.round(210 + Math.sin(index / 3) * 42 + index * 1.3);
    return {
      timestamp: iso(index - 29, 12),
      average,
      previousAverage: Math.round(226 + Math.sin((index + 2) / 3) * 38),
      p10: average - 24 - (index % 6),
      p90: average + 32 + (index % 8),
      currentState: 'Observed',
      previousState: 'Observed',
    };
  }),
  kpis: {
    averageUptime: 99.98,
    previousAverageUptime: 99.976,
    uptimeGrowthPercentage: 0.004,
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
  averageUptimePercentage: 99.98,
  lowestUptimePercentage: 99.872,
  points: Array.from({ length: 30 }, (_, index) => ({
    date: dateOnly(index - 29),
    endDate: dateOnly(index - 28),
    uptimePercentage: index === 8
      ? 99.932
      : index === 22
        ? 99.872
        : Number((99.972 + (index % 6) * 0.005).toFixed(3)),
    lowestMonitorUptimePercentage: index === 8
      ? 98.61
      : index === 22
        ? 97.84
        : Number((99.91 + (index % 5) * 0.017).toFixed(3)),
    monitorCount: demoMonitors.length,
    isPartial: index === 29,
  })),
};

const tenantMetrics = demoTenantProfiles.map(([name, type, endpoint, medianAov, dailyVolume, seasonalMultiplier], index) => {
  const orderVolume = dailyVolume * 30;
  const averageOrderValue = Math.round(medianAov * seasonalMultiplier);
  const currentRevenue = averageOrderValue * orderVolume;
  const growthPercentage = tenantGrowth[index];
  const previousRevenue = Math.round(currentRevenue / (1 + growthPercentage / 100));
  return { id: tenantUuid(index), name, type, endpoint, orderVolume, averageOrderValue, currentRevenue, previousRevenue, growthPercentage };
});

const totalCurrentRevenue = tenantMetrics.reduce((sum, tenant) => sum + tenant.currentRevenue, 0);
const totalPreviousRevenue = tenantMetrics.reduce((sum, tenant) => sum + tenant.previousRevenue, 0);
const totalOrderVolume = tenantMetrics.reduce((sum, tenant) => sum + tenant.orderVolume, 0);
const portfolioShare = (revenue: number) => revenue / totalCurrentRevenue * 100;

export const demoFinancialKpis: GlobalKpi = {
  currentRevenue: totalCurrentRevenue,
  previousRevenue: totalPreviousRevenue,
  revenueGrowthPercentage: (totalCurrentRevenue / totalPreviousRevenue - 1) * 100,
  transactionVolume: totalOrderVolume,
  volumeGrowthPercentage: 8.63,
  averageOrderValue: Math.round(totalCurrentRevenue / totalOrderVolume),
  aovGrowthPercentage: 4.71,
  activeTenants: demoTenants.length,
  activeTenantsGrowthPercentage: 0,
  averageRevenuePerTenant: Math.round(totalCurrentRevenue / demoTenants.length),
  arptGrowthPercentage: 6.42,
};

export const demoPortfolioImpact: PortfolioImpactResponse = {
  globalGrowthPercentage: demoFinancialKpis.revenueGrowthPercentage,
  medianBaselineRevenue: 7_500_000,
  medianPortfolioShare: 2.4,
  tenants: tenantMetrics.map((tenant, index) => ({
    tenantId: tenant.id,
    tenantName: tenant.name,
    type: tenant.type,
    baselineRevenue: tenant.previousRevenue,
    growthPercentage: tenant.growthPercentage,
    currentRevenue: tenant.currentRevenue,
    orderVolume: tenant.orderVolume,
    volumeGrowthPercentage: tenant.growthPercentage - 2.4 + (index % 4),
    portfolioSharePercentage: portfolioShare(tenant.currentRevenue),
    orderProviderEndpoint: tenant.endpoint,
  })),
};

export const demoEfficiency: RevenueEfficiencyResponse = {
  globalAverageOrderValue: demoFinancialKpis.averageOrderValue,
  medianOrderVolume: 4_650,
  medianPortfolioShare: 2.4,
  tenants: tenantMetrics.map(tenant => ({
    tenantId: tenant.id,
    tenantName: tenant.name,
    type: tenant.type,
    averageOrderValue: tenant.averageOrderValue,
    orderVolume: tenant.orderVolume,
    portfolioSharePercentage: portfolioShare(tenant.currentRevenue),
    growthVelocity: tenant.growthPercentage,
    orderProviderEndpoint: tenant.endpoint,
  })),
};

const percentile = (index: number) => Math.round((index + 1) / tenantMetrics.length * 100);
export const demoCrossSegmentDistribution: CrossSegmentDistributionResponse = {
  cohorts: [
    { type: 'B2B', tenantCount: 10, medianAov: 19_650, q1Aov: 11_200, q3Aov: 30_800, medianVolume: 540, q1Volume: 240, q3Volume: 750, medianRevenue: 10_611_000, q1Revenue: 4_920_000, q3Revenue: 21_870_000 },
    { type: 'B2C', tenantCount: 10, medianAov: 1_330, q1Aov: 940, q3Aov: 2_360, medianVolume: 7_200, q1Volume: 4_650, q3Volume: 8_400, medianRevenue: 9_576_000, q1Revenue: 5_160_000, q3Revenue: 13_020_000 },
    { type: 'Mixed', tenantCount: 10, medianAov: 7_150, q1Aov: 4_350, q3Aov: 13_130, medianVolume: 2_655, q1Volume: 2_250, q3Volume: 5_550, medianRevenue: 18_983_000, q1Revenue: 10_440_000, q3Revenue: 31_500_000 },
  ],
  tenants: tenantMetrics.map(tenant => ({
    tenantId: tenant.id,
    tenantName: tenant.name,
    type: tenant.type,
    averageOrderValue: tenant.averageOrderValue,
    orderVolume: tenant.orderVolume,
    periodRevenue: tenant.currentRevenue,
    portfolioSharePercentage: portfolioShare(tenant.currentRevenue),
    aovPercentileRank: percentile([...tenantMetrics].sort((a, b) => a.averageOrderValue - b.averageOrderValue).findIndex(item => item.id === tenant.id)),
    volumePercentileRank: percentile([...tenantMetrics].sort((a, b) => a.orderVolume - b.orderVolume).findIndex(item => item.id === tenant.id)),
    revenuePercentileRank: percentile([...tenantMetrics].sort((a, b) => a.currentRevenue - b.currentRevenue).findIndex(item => item.id === tenant.id)),
    orderProviderEndpoint: tenant.endpoint,
  })),
};

export function buildDemoAccumulatedRevenue(totalRevenue: number, growthPercentage: number, profileIndex = 0) {
  let currentAccumulated = 0;
  let previousAccumulated = 0;
  const phase = [0, 0.9, 1.6, 2.4][profileIndex % 4];
  const factors = Array.from({ length: 30 }, (_, index) => 0.82 + Math.sin((index + 1) / 4 + phase) * 0.16 + Math.sin((index + phase) / 2.1) * 0.07 + (index % 7 >= 5 ? 0.18 : 0));
  const factorTotal = factors.reduce((sum, factor) => sum + factor, 0);
  return factors.map((dayFactor, index) => {
    const currentRevenue = Math.round(totalRevenue * dayFactor / factorTotal);
    const comparisonFactor = 1 + growthPercentage / 100 + Math.sin((index + phase) / 2.8) * 0.2 + Math.cos((index + phase) / 4) * 0.06;
    const previousRevenue = Math.round(currentRevenue / comparisonFactor);
    currentAccumulated += currentRevenue;
    previousAccumulated += previousRevenue;
    return {
      timestamp: iso(index - 29, 12),
      currentRevenue,
      currentRevenueB2C: Math.round(currentRevenue * 0.34),
      currentRevenueB2B: Math.round(currentRevenue * 0.31),
      currentRevenueMixed: Math.round(currentRevenue * 0.35),
      previousRevenue,
      currentAccumulated,
      previousAccumulated,
    };
  });
}

export const demoAccumulatedRevenue = buildDemoAccumulatedRevenue(totalCurrentRevenue, demoFinancialKpis.revenueGrowthPercentage);

const transactionDensityPoints = Array.from({ length: 7 * 24 }, (_, index) => {
  const dayOfWeek = Math.floor(index / 24) + 1;
  const hour = index % 24;
  const dayFactor = [0.86, 1.04, 1.12, 0.98, 1.08, 0.72, 0.62][dayOfWeek - 1];
  const morningPeak = Math.exp(-((hour - (8.5 + (dayOfWeek % 3) * 0.5)) ** 2) / 7);
  const lunchPeak = Math.exp(-((hour - (12 + (dayOfWeek % 2))) ** 2) / 5);
  const afternoonPulse = Math.exp(-((hour - (15.5 - (dayOfWeek % 3) * 0.5)) ** 2) / 10);
  const eveningPeak = Math.exp(-((hour - (18.5 + (dayOfWeek % 2))) ** 2) / 12);
  const count = Math.round((12 + morningPeak * 92 + lunchPeak * 42 + afternoonPulse * 28 + eveningPeak * 118) * dayFactor);
  return { dayOfWeek, hour, count, totalRevenue: Math.round(count * demoFinancialKpis.averageOrderValue) };
});

export const demoTransactionDensity: TransactionDensityResponseDto = {
  points: transactionDensityPoints,
  totalCount: transactionDensityPoints.reduce((sum, point) => sum + point.count, 0),
  minCount: Math.min(...transactionDensityPoints.map(point => point.count)),
  maxCount: Math.max(...transactionDensityPoints.map(point => point.count)),
  averageCountPerBucket: transactionDensityPoints.reduce((sum, point) => sum + point.count, 0) / transactionDensityPoints.length,
  sampleQuality: 'Stable',
  requestedPeriod: 'Auto',
  effectivePeriod: 'T30',
  timeZoneId: 'Europe/Stockholm',
  periodStart: iso(-30),
  periodEnd: now.toISOString(),
};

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

// AOV is typically unimodal with a right tail, not a steadily declining curve.
const demoOrderCounts = [180, 268, 348, 316, 244, 174, 112, 68, 40, 23, 12, 6];
const demoOrderTotal = demoOrderCounts.reduce((sum, count) => sum + count, 0);
const demoDensity = demoOrderCounts.map((count, index) => Math.round(
  count * 0.6 + (demoOrderCounts[index - 1] ?? count) * 0.2 + (demoOrderCounts[index + 1] ?? count) * 0.2,
));
let demoOrderCumulative = 0;

export const demoOrderDistribution = demoOrderCounts.map((orderCount, index) => {
  demoOrderCumulative += orderCount;
  return {
    binLabel: `${index * 500}-${(index + 1) * 500}`,
    minValue: index * 500,
    maxValue: (index + 1) * 500,
    orderCount,
    cumulativePercentage: Number((demoOrderCumulative / demoOrderTotal * 100).toFixed(1)),
    kdeDensity: demoDensity[index],
  };
});

export const demoSystemHealth: SystemHealthDto = {
  databaseStatus: 'Healthy',
  hangfire: { status: 'Healthy', failedCount: 1, processingCount: 1, enqueuedCount: 0, scheduledCount: 7 },
  sync: { status: 'Healthy', tenantsWithErrorsCount: 0, monitorsWithErrorsCount: 0, feedsWithErrorsCount: 0, globalSyncError: null },
  lastLitiumSync: new Date(now.getTime() - 2 * 60_000).toISOString(),
  lastFleetUpdate: new Date(now.getTime() - 45_000).toISOString(),
  lastFleetUptimeUpdate: new Date(now.getTime() - 70_000).toISOString(),
  lastFleetLatencyUpdate: new Date(now.getTime() - 35_000).toISOString(),
};
