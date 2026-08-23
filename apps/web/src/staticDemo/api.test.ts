// Part of the ADWAIS project, licensed under the MIT License.
// Copyright (c) 2026 Marmenlind.
// See /LICENSE for license information.
// SPDX-License-Identifier: MIT

import { beforeEach, expect, test } from 'vitest';
import { resetStaticDemoState, resolveStaticDemoRequest } from './api';

beforeEach(resetStaticDemoState);

test('serves populated route fixtures', () => {
  expect(resolveStaticDemoRequest('/api/intranet/feeds?AuthorName=litium') as unknown[]).toHaveLength(3);
  expect(resolveStaticDemoRequest('/api/tenants') as unknown[]).toHaveLength(6);
  expect(resolveStaticDemoRequest('/api/monitors') as unknown[]).toHaveLength(12);
  expect(resolveStaticDemoRequest('/api/financial/accumulated-revenue') as unknown[]).toHaveLength(30);
});

test('applies financial tenant filters locally', () => {
  const all = resolveStaticDemoRequest('/api/financial/kpis') as { currentRevenue: number; activeTenants: number };
  const b2b = resolveStaticDemoRequest('/api/financial/kpis?tenantTypes=B2B') as typeof all;
  const tenant = resolveStaticDemoRequest('/api/financial/kpis?tenantId=t-0') as typeof all;

  expect(b2b.currentRevenue).toBeLessThan(all.currentRevenue);
  expect(b2b.activeTenants).toBeLessThan(all.activeTenants);
  expect(tenant.activeTenants).toBe(1);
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
