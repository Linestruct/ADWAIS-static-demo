// Part of the ADWAIS project, licensed under the MIT License.
// Copyright (c) 2026 Marmenlind.
// See /LICENSE for license information.
// SPDX-License-Identifier: MIT

import { beforeEach, expect, test } from 'vitest';
import { resetStaticDemoState, resolveStaticDemoRequest } from './api';
import { demoMonitorAnalytics, demoPortfolioImpact, demoTenants, demoTransactionDensity } from './fixtures';

beforeEach(resetStaticDemoState);

test('serves populated route fixtures', () => {
  expect(resolveStaticDemoRequest('/api/intranet/feeds?AuthorName=litium') as unknown[]).toHaveLength(10);
  expect(resolveStaticDemoRequest('/api/intranet/feeds?AuthorName=motillo') as unknown[]).toHaveLength(8);
  expect(resolveStaticDemoRequest('/api/tenants') as unknown[]).toHaveLength(30);
  expect(resolveStaticDemoRequest('/api/monitors') as unknown[]).toHaveLength(120);
  expect(resolveStaticDemoRequest('/api/financial/accumulated-revenue') as unknown[]).toHaveLength(30);
});

test('serves populated settings fixtures', () => {
  expect((resolveStaticDemoRequest('/api/users') as unknown[]).length).toBeGreaterThanOrEqual(7);
  expect((resolveStaticDemoRequest('/api/SystemEvent?take=30') as unknown[]).length).toBeGreaterThanOrEqual(8);
  expect(resolveStaticDemoRequest('/api/monitors/unassigned')).toEqual([]);
  expect(resolveStaticDemoRequest('/api/global-config')).toEqual(expect.objectContaining({
    monitoringProvider: 'uptimerobot',
    reportingTimeZoneId: 'Europe/Stockholm',
  }));
  expect(resolveStaticDemoRequest('/api/global-config/intervals')).toEqual(expect.objectContaining({
    latencyFetchIntervalMinutes: 5,
    orderFetchIntervalMinutes: 10,
  }));
  expect((resolveStaticDemoRequest('/api/integrations/monitoring-providers') as unknown[]).length).toBeGreaterThan(0);
  expect((resolveStaticDemoRequest('/api/job/recurring') as unknown[]).length).toBeGreaterThanOrEqual(6);
  expect((resolveStaticDemoRequest('/api/system/health/jobs') as unknown[]).length).toBeGreaterThanOrEqual(10);
});

test('simulates settings writes in browser memory', () => {
  resolveStaticDemoRequest('/api/global-config/intervals', {
    method: 'PATCH',
    body: JSON.stringify({ latencyFetchIntervalMinutes: 8 }),
  });
  expect(resolveStaticDemoRequest('/api/global-config/intervals')).toEqual(
    expect.objectContaining({ latencyFetchIntervalMinutes: 8 }),
  );

  const created = resolveStaticDemoRequest('/api/users', {
    method: 'POST',
    body: JSON.stringify({ email: 'linnea.svensson@motillo.se', role: 'Employee' }),
  }) as { id: string };
  expect(resolveStaticDemoRequest('/api/users')).toEqual(
    expect.arrayContaining([expect.objectContaining({ id: created.id, name: 'Linnea Svensson' })]),
  );
});

test('applies financial tenant filters locally', () => {
  const all = resolveStaticDemoRequest('/api/financial/kpis') as { currentRevenue: number; activeTenants: number };
  const b2b = resolveStaticDemoRequest('/api/financial/kpis?tenantTypes=B2B') as typeof all;
  const tenant = resolveStaticDemoRequest(`/api/financial/kpis?tenantId=${demoTenants[0].id}`) as typeof all;

  expect(b2b.currentRevenue).toBeLessThan(all.currentRevenue);
  expect(b2b.activeTenants).toBeLessThan(all.activeTenants);
  expect(tenant.activeTenants).toBe(1);
  expect((resolveStaticDemoRequest(`/api/financial/portfolio-impact?tenantId=${demoTenants[0].id}`) as { tenants: unknown[] }).tenants).toHaveLength(1);
});

test('derives financial quality tiers and order thresholds locally', () => {
  const allDensity = resolveStaticDemoRequest('/api/financial/transaction-density') as {
    totalCount: number;
    sampleQuality: string;
  };
  const tenantDensity = resolveStaticDemoRequest(`/api/financial/transaction-density?tenantId=${demoTenants[0].id}`) as {
    totalCount: number;
    sampleQuality: string;
  };
  expect(tenantDensity.totalCount).toBeLessThan(allDensity.totalCount);
  expect(tenantDensity.sampleQuality).not.toBe(allDensity.sampleQuality);

  const bins = resolveStaticDemoRequest('/api/financial/order-distribution') as {
    orderCount: number;
    cumulativePercentage: number;
    kdeDensity: number;
  }[];
  const lastBin = bins[bins.length - 1];
  expect(bins.reduce((sum, bin) => sum + bin.orderCount, 0)).toBeGreaterThan(100);
  const peakIndex = bins.reduce((peak, bin, index) => bin.orderCount > bins[peak].orderCount ? index : peak, 0);
  expect(peakIndex).toBeGreaterThan(0);
  expect(peakIndex).toBeLessThan(bins.length - 1);
  expect(bins[0].orderCount).toBeLessThan(bins[peakIndex].orderCount);
  expect(bins[peakIndex].orderCount).toBeGreaterThan(lastBin?.orderCount ?? 0);
  expect(bins.some(bin => bin.kdeDensity > 0)).toBe(true);
  expect(lastBin?.cumulativePercentage).toBe(100);
  expect(bins.every((bin, index) => index === 0 || bin.cumulativePercentage >= bins[index - 1].cumulativePercentage)).toBe(true);
});

test('uses distinct density periods and tenant order profiles', () => {
  const tenantId = demoTenants[0].id;
  const auto = resolveStaticDemoRequest(`/api/financial/transaction-density?period=Auto&tenantId=${tenantId}`) as { effectivePeriod: string; totalCount: number; sampleQuality: string };
  const short = resolveStaticDemoRequest(`/api/financial/transaction-density?period=T30&tenantId=${tenantId}`) as { totalCount: number };
  const long = resolveStaticDemoRequest(`/api/financial/transaction-density?period=T365&tenantId=${tenantId}`) as { totalCount: number };
  expect(['T30', 'T90', 'T180', 'T365']).toContain(auto.effectivePeriod);
  expect(auto.sampleQuality).not.toBe('Sparse');
  expect(long.totalCount).toBeGreaterThan(short.totalCount);

  const firstProfile = resolveStaticDemoRequest(`/api/financial/order-distribution?tenantId=${demoTenants[0].id}`) as { orderCount: number }[];
  const secondProfile = resolveStaticDemoRequest(`/api/financial/order-distribution?tenantId=${demoTenants[1].id}`) as { orderCount: number }[];
  expect(firstProfile.map(bin => bin.orderCount)).not.toEqual(secondProfile.map(bin => bin.orderCount));
});

test('allows cumulative growth delta to move with daily performance', () => {
  const points = resolveStaticDemoRequest('/api/financial/cumulative-growth-delta') as { cumulativeGrowthDelta: number }[];
  expect(points.some(point => point.cumulativeGrowthDelta < 0)).toBe(true);
  expect(points.some((point, index) => index > 0 && point.cumulativeGrowthDelta < points[index - 1].cumulativeGrowthDelta)).toBe(true);
  expect(points.some((point, index) => index > 0 && point.cumulativeGrowthDelta > points[index - 1].cumulativeGrowthDelta)).toBe(true);
});

test('varies transaction density across days and intraday periods', () => {
  const points = demoTransactionDensity.points;
  const weekdaysAtLunch = points.filter(point => point.hour === 12).map(point => point.count);
  const mondayProfile = points.filter(point => point.dayOfWeek === 1).map(point => point.count);
  expect(new Set(weekdaysAtLunch).size).toBeGreaterThan(1);
  expect(new Set(mondayProfile).size).toBeGreaterThan(4);
});

test('uses UUID tenant IDs and real domains across financial fixtures', () => {
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  expect(demoTenants.every(tenant => uuid.test(tenant.id))).toBe(true);
  expect(demoPortfolioImpact.tenants).toHaveLength(demoTenants.length);
  expect(demoPortfolioImpact.tenants.every(tenant => tenant.orderProviderEndpoint?.startsWith('https://'))).toBe(true);
});

test('keeps the latency percentile band close to the plotted average', () => {
  expect(demoMonitorAnalytics.latencyPoints.every(point =>
    point.average !== null
    && point.p10 !== null
    && point.p90 !== null
    && point.p10 <= point.average
    && point.p90 >= point.average
    && point.average - point.p10 <= 30
    && point.p90 - point.average <= 40,
  )).toBe(true);
});

test('uses a realistic fleet availability baseline and scoped monitor count', () => {
  const availability = resolveStaticDemoRequest(
    '/api/monitors/availability?excludedTags=TEST&excludedTags=DEV&excludedTags=Mixed',
  ) as typeof import('./fixtures').demoAvailability;

  expect(availability.averageUptimePercentage).toBeGreaterThanOrEqual(99.95);
  const points = availability.points ?? [];
  expect(points.filter(point => (point.uptimePercentage ?? 0) < 99.95)).toHaveLength(2);
  expect(points.filter(point => (point.uptimePercentage ?? 0) < 99.9)).toHaveLength(1);
  expect(points.every(point => point.monitorCount === 40)).toBe(true);
});

test('limits demo monitor statuses to actionable fleet states', () => {
  const monitors = resolveStaticDemoRequest('/api/monitors') as { currentStatus: string }[];
  expect(new Set(monitors.map(monitor => monitor.currentStatus))).toEqual(new Set(['UP', 'DEGRADED', 'DOWN']));
});

test('supplies images for every organization article', () => {
  const items = resolveStaticDemoRequest('/api/intranet/feeds?AuthorName=motillo') as { imageUrl?: string | null }[];
  expect(items.every(item => item.imageUrl?.startsWith('https://cdn.sanity.io/'))).toBe(true);
});

test('simulates bulletin writes in browser memory', () => {
  const created = resolveStaticDemoRequest('/api/intranet/bulletin-posts', {
    method: 'POST',
    body: JSON.stringify({ title: 'Demo update', body: 'Saved locally.' }),
  }) as { id: string };

  expect(resolveStaticDemoRequest('/api/intranet/bulletin-posts')).toEqual(
    expect.arrayContaining([expect.objectContaining({ id: created.id, title: 'Demo update' })]),
  );

  resolveStaticDemoRequest(`/api/intranet/bulletin-posts/${created.id}`, { method: 'DELETE' });
  expect(resolveStaticDemoRequest('/api/intranet/bulletin-posts')).not.toEqual(
    expect.arrayContaining([expect.objectContaining({ id: created.id })]),
  );
});
