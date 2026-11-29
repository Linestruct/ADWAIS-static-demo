// Part of the ADWAIS project, licensed under the MIT License.
// Copyright (c) 2026 Marmenlind.
// See /LICENSE for license information.
// SPDX-License-Identifier: MIT

import { X } from 'lucide-react';
import { createPortal } from 'react-dom';
import { Button } from '../ui/Button';

export function AboutDemoModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  if (!isOpen) return null;
  return createPortal((
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm animate-in fade-in" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="w-full max-w-xl overflow-hidden rounded-3xl bg-surface m3-elevation-4 animate-in zoom-in-95" role="dialog" aria-modal="true" aria-labelledby="about-demo-title">
        <header className="flex items-center justify-between border-b border-outline-variant/40 px-6 py-5">
          <h2 id="about-demo-title" className="text-xl font-bold text-on-surface">About this demo</h2>
          <button onClick={onClose} aria-label="Close about this demo" className="flex h-11 w-11 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tertiary"><X size={20} /></button>
        </header>
        <div className="flex flex-col gap-4 px-6 py-6 text-base leading-relaxed text-on-surface-variant">
          <p>This is an interactive demo of ADWAIS built by Olle Marmenlind.</p>
            <p> Since it's a static version without a real backend attached, some things may not work as expected (or at all). The (fake) financial and fleet-status stats reused to reduce payload size, dont expect them to add up or make sense</p>
          <p>Originally created as an internal platform for <a className="text-brand-btn-primary underline" href="https://motillo.com" target="_blank" rel="noreferrer">Motillo.com</a>.<br/> It serves as an analytics dashboard of client storefronts (Shopify, Litium, etc.), a two-way control of their website monitoring tools (UptimeRobot, Uptime Kuma, etc.), and an intranet (bulletin board, shared calendar, and aggregation of internal and external articles/news).</p>
          <ul className="flex list-disc flex-col gap-2 pl-5">
            <li>Learn more: <a className="text-brand-btn-primary underline" href="https://marmenlind.com/projects/adwais" target="_blank" rel="noreferrer">marmenlind.com/projects/adwais</a></li>
            <li>Source (MIT License): <a className="text-brand-btn-primary underline" href="https://github.com/marmenlind/ADWAIS" target="_blank" rel="noreferrer">github.com/marmenlind/ADWAIS</a></li>
            <li>Contact me: <a className="text-brand-btn-primary underline" href="mailto:olle@marmenlind.com">olle@marmenlind.com</a></li>
          </ul>
        </div>
        <footer className="flex justify-end border-t border-outline-variant/40 px-6 py-4"><Button variant="tonal" color="primary" onClick={onClose}>Close</Button></footer>
      </section>
    </div>
  ), document.body);
}
