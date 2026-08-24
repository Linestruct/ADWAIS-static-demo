// Part of the ADWAIS project, licensed under the MIT License.
// Copyright (c) 2026 Marmenlind.
// See /LICENSE for license information.
// SPDX-License-Identifier: MIT

import type { BulletinPostResponseDto, CalendarEventDto } from '@types';
import {
  demoAccumulatedRevenue,
  demoAvailability,
  demoBulletinPosts,
  demoCalendarEvents,
  demoCrossSegmentDistribution,
  demoCumulativeGrowthDelta,
  demoDailyRevenueDelta,
  demoEfficiency,
  demoFeedItems,
  demoFetchIntervals,
  demoFinancialKpis,
  demoGlobalConfig,
  demoMonitorAnalytics,
  demoMonitoringProviders,
  demoMonitors,
  demoOrderDistribution,
  demoPortfolioImpact,
  demoRecentJobs,
  demoRecurringJobs,
  demoSystemEvents,
  demoSystemHealth,
  demoTenants,
  demoTransactionDensity,
  demoUser,
  demoUsers,
  demoWeather,
} from './fixtures';

let bulletinPosts = structuredClone(demoBulletinPosts);
let calendarEvents = structuredClone(demoCalendarEvents);
let users = structuredClone(demoUsers);
let globalConfig = structuredClone(demoGlobalConfig);
let fetchIntervals = structuredClone(demoFetchIntervals);

function parseBody(options?: RequestInit) {
  if (typeof options?.body !== 'string' || !options.body) return {};
  return JSON.parse(options.body) as Record<string, unknown>;
}

function withId(pathname: string, prefix: string) {
  return pathname.startsWith(prefix) ? decodeURIComponent(pathname.slice(prefix.length)) : null;
}

function scopedDemoMonitors(searchParams: URLSearchParams) {
  const tenantId = searchParams.get('tenantId');
  const monitorId = Number(searchParams.get('monitorId')) || null;
  const includedTags = searchParams.getAll('tags');
  const excludedTags = searchParams.getAll('excludedTags');
  const excludedStatuses = searchParams.getAll('excludedStatuses').map(status => status.toUpperCase());

  return demoMonitors.filter(monitor => {
    const tags = monitor.tags ?? [];
    return (!tenantId || monitor.tenantId === tenantId)
      && (!monitorId || monitor.id === monitorId)
      && (includedTags.length === 0 || includedTags.some(tag => tags.includes(tag)))
      && !excludedTags.some(tag => tags.includes(tag))
      && !excludedStatuses.includes(monitor.currentStatus.toUpperCase());
  });
}

export function resetStaticDemoState() {
  bulletinPosts = structuredClone(demoBulletinPosts);
  calendarEvents = structuredClone(demoCalendarEvents);
  users = structuredClone(demoUsers);
  globalConfig = structuredClone(demoGlobalConfig);
  fetchIntervals = structuredClone(demoFetchIntervals);
}

export function resolveStaticDemoRequest(url: string, options?: RequestInit): unknown {
  const requestUrl = new URL(url, window.location.origin);
  const { pathname, searchParams } = requestUrl;
  const method = (options?.method ?? 'GET').toUpperCase();

  if (pathname === '/api/users/me') return demoUser;
  if (pathname === '/api/weather') return demoWeather;
  if (pathname === '/api/system/health') return demoSystemHealth;
  if (pathname === '/api/SystemEvent') return demoSystemEvents.slice(0, Number(searchParams.get('take')) || 30);
  if (pathname === '/api/system/health/jobs') return demoRecentJobs;
  if (pathname === '/api/system/health/clear-errors' && method === 'POST') return null;
  if (pathname === '/api/financial/orders') return [];

  if (pathname === '/api/users' && method === 'GET') return users;
  if (pathname === '/api/users' && method === 'POST') {
    const body = parseBody(options);
    const email = String(body.email ?? 'new.user@motillo.se');
    const user = {
      id: `demo-user-${Date.now()}`,
      name: email.split('@')[0].split('.').map(part => part.charAt(0).toUpperCase() + part.slice(1)).join(' '),
      email,
      role: String(body.role ?? 'Employee'),
    };
    users = [...users, user];
    return user;
  }

  const userId = withId(pathname, '/api/users/');
  if (userId && method === 'PATCH') {
    const current = users.find(user => user.id === userId);
    if (!current) throw new Error('Demo user not found.');
    const updated = { ...current, ...parseBody(options) };
    users = users.map(user => user.id === userId ? updated : user);
    return updated;
  }
  if (userId && method === 'DELETE') {
    users = users.filter(user => user.id !== userId);
    return null;
  }

  if (pathname === '/api/global-config/intervals') {
    if (method === 'PATCH') fetchIntervals = { ...fetchIntervals, ...parseBody(options) };
    return fetchIntervals;
  }
  if (pathname === '/api/global-config') {
    if (method === 'PATCH') globalConfig = { ...globalConfig, ...parseBody(options) };
    return globalConfig;
  }
  if (pathname === '/api/integrations/monitoring-providers') return demoMonitoringProviders;
  if (pathname === '/api/job/recurring') return demoRecurringJobs;
  if (pathname.startsWith('/api/job/trigger/') && method === 'POST') return null;
  if (pathname === '/api/global-config/feeds/fetch' && method === 'POST') return null;
  if (pathname === '/api/Ingestion/backfill' && method === 'POST') return null;

  if (pathname === '/api/intranet/feeds') {
    const author = searchParams.get('AuthorName');
    return author ? demoFeedItems.filter(item => item.author === author) : demoFeedItems;
  }

  if (pathname === '/api/intranet/bulletin-posts' && method === 'GET') return bulletinPosts;
  if (pathname === '/api/intranet/bulletin-posts' && method === 'POST') {
    const body = parseBody(options);
    const post: BulletinPostResponseDto = {
      id: `demo-bulletin-${Date.now()}`,
      title: String(body.title ?? ''),
      body: String(body.body ?? ''),
      createdAt: new Date().toISOString(),
      updatedAt: null,
      author: { id: demoUser.id, name: demoUser.name },
    };
    bulletinPosts = [post, ...bulletinPosts];
    return post;
  }

  const bulletinId = withId(pathname, '/api/intranet/bulletin-posts/');
  if (bulletinId && method === 'PATCH') {
    const body = parseBody(options);
    const current = bulletinPosts.find(post => post.id === bulletinId);
    if (!current) throw new Error('Demo bulletin post not found.');
    const updated = { ...current, ...body, updatedAt: new Date().toISOString() };
    bulletinPosts = bulletinPosts.map(post => post.id === bulletinId ? updated : post);
    return updated;
  }
  if (bulletinId && method === 'DELETE') {
    bulletinPosts = bulletinPosts.filter(post => post.id !== bulletinId);
    return null;
  }

  if (pathname === '/api/intranet/events' && method === 'GET') {
    const start = searchParams.get('start');
    const end = searchParams.get('end');
    return calendarEvents.filter(event =>
      (!start || new Date(event.endTime ?? 0) >= new Date(start))
      && (!end || new Date(event.startTime ?? 0) <= new Date(end)),
    );
  }
  if (pathname === '/api/intranet/events' && method === 'POST') {
    const event = { ...parseBody(options), id: `demo-event-${Date.now()}`, userId: demoUser.id, userName: demoUser.name } as CalendarEventDto;
    calendarEvents = [...calendarEvents, event];
    return event;
  }

  const eventId = withId(pathname, '/api/intranet/events/');
  if (eventId && method === 'GET') {
    const event = calendarEvents.find(item => item.id === eventId);
    if (!event) throw new Error('Demo calendar event not found.');
    return event;
  }
  if (eventId && method === 'PATCH') {
    const current = calendarEvents.find(event => event.id === eventId);
    if (!current) throw new Error('Demo calendar event not found.');
    const updated = { ...current, ...parseBody(options) };
    calendarEvents = calendarEvents.map(event => event.id === eventId ? updated : event);
    return updated;
  }
  if (eventId && method === 'DELETE') {
    calendarEvents = calendarEvents.filter(event => event.id !== eventId);
    return null;
  }

  if (pathname === '/api/intranet/calendar/token') return { token: 'static-demo-calendar-token' };
  if (pathname === '/api/intranet/calendar/token/regenerate') return { token: `static-demo-${Date.now()}` };
  if (pathname === '/api/intranet/calendar/subscriptions') return method === 'GET' ? [] : parseBody(options);
  if (pathname.startsWith('/api/intranet/calendar/subscriptions/')) return null;

  if (pathname === '/api/tenants') {
    const id = searchParams.get('id');
    return id ? demoTenants.filter(tenant => tenant.id === id) : demoTenants;
  }
  if (pathname === '/api/monitors/unassigned') return [];
  if (pathname === '/api/monitors') return demoMonitors;
  if (pathname === '/api/monitors/analytics') return demoMonitorAnalytics;
  if (pathname === '/api/monitors/availability') {
    const monitorCount = scopedDemoMonitors(searchParams).length;
    return {
      ...demoAvailability,
      points: (demoAvailability.points ?? []).map(point => ({ ...point, monitorCount })),
    };
  }

  const tenantId = searchParams.get('tenantId');
  const tenantTypes = searchParams.getAll('tenantTypes');
  const includedType = (type: unknown) => tenantTypes.length === 0 || tenantTypes.includes(String(type));
  const includedTenant = (tenant: { tenantId: string; type: unknown }) =>
    (!tenantId || tenant.tenantId === tenantId) && includedType(tenant.type);
  const selectedPortfolio = demoPortfolioImpact.tenants.filter(includedTenant);
  const selectedRevenue = selectedPortfolio.reduce((sum, tenant) => sum + tenant.currentRevenue, 0);
  const scale = selectedRevenue / demoFinancialKpis.currentRevenue;

  if (pathname === '/api/financial/kpis') {
    const previousRevenue = selectedPortfolio.reduce((sum, tenant) => sum + tenant.baselineRevenue, 0);
    const transactionVolume = selectedPortfolio.reduce((sum, tenant) => sum + tenant.orderVolume, 0);
    return {
      ...demoFinancialKpis,
      currentRevenue: selectedRevenue,
      previousRevenue,
      revenueGrowthPercentage: previousRevenue ? (selectedRevenue / previousRevenue - 1) * 100 : 0,
      transactionVolume,
      averageOrderValue: transactionVolume ? Math.round(selectedRevenue / transactionVolume) : 0,
      activeTenants: selectedPortfolio.length,
      averageRevenuePerTenant: selectedPortfolio.length ? Math.round(selectedRevenue / selectedPortfolio.length) : 0,
    };
  }
  if (pathname === '/api/financial/accumulated-revenue') {
    return demoAccumulatedRevenue.map(point => ({
      ...point,
      currentRevenue: Math.round((point.currentRevenue ?? 0) * scale),
      previousRevenue: Math.round((point.previousRevenue ?? 0) * scale),
      currentAccumulated: Math.round((point.currentAccumulated ?? 0) * scale),
      previousAccumulated: Math.round((point.previousAccumulated ?? 0) * scale),
    }));
  }
  if (pathname === '/api/financial/portfolio-impact') {
    return { ...demoPortfolioImpact, tenants: selectedPortfolio };
  }
  if (pathname === '/api/financial/revenue-efficiency') {
    return { ...demoEfficiency, tenants: demoEfficiency.tenants.filter(includedTenant) };
  }
  if (pathname === '/api/financial/cross-segment-distribution') {
    return {
      ...demoCrossSegmentDistribution,
      cohorts: demoCrossSegmentDistribution.cohorts.filter(cohort => includedType(cohort.type)),
      tenants: demoCrossSegmentDistribution.tenants.filter(includedTenant),
    };
  }
  if (pathname === '/api/financial/daily-revenue-delta') {
    return demoDailyRevenueDelta.map(point => ({
      ...point,
      netGrowthAddition: Math.round(point.netGrowthAddition * scale),
    }));
  }
  if (pathname === '/api/financial/cumulative-growth-delta') {
    return demoCumulativeGrowthDelta.map(point => ({
      ...point,
      currentCumulative: Math.round(point.currentCumulative * scale),
      previousCumulative: Math.round(point.previousCumulative * scale),
      cumulativeGrowthDelta: Math.round(point.cumulativeGrowthDelta * scale),
    }));
  }
  if (pathname === '/api/financial/order-distribution') return demoOrderDistribution;
  if (pathname === '/api/financial/transaction-density') {
    const points = demoTransactionDensity.points.map(point => ({
      ...point,
      count: Math.round(point.count * scale),
      totalRevenue: Math.round(point.totalRevenue * scale),
    }));
    return {
      ...demoTransactionDensity,
      points,
      totalCount: points.reduce((sum, point) => sum + point.count, 0),
      minCount: Math.min(...points.map(point => point.count)),
      maxCount: Math.max(...points.map(point => point.count)),
      averageCountPerBucket: points.reduce((sum, point) => sum + point.count, 0) / points.length,
    };
  }

  throw new Error(`Static demo has no local response for ${method} ${pathname}.`);
}
