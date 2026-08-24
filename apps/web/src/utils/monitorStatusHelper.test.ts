// Part of the ADWAIS project, licensed under the MIT License.
// Copyright (c) 2026 Marmenlind.
// See /LICENSE for license information.
// SPDX-License-Identifier: MIT

import { describe, expect, it } from 'vitest';
import { getMonitorStatus, normalizeStatus } from './monitorStatusHelper';

describe('monitor status helpers', () => {
  it('renders an explicit degraded status as degraded', () => {
    expect(normalizeStatus('DEGRADED')).toBe('DEGRADED');
    expect(getMonitorStatus('DEGRADED', null, 420)).toBe('degraded');
  });
});
