// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Builds data/world-dots.json: the land of a world map as a grid of dots, for
// the tracker map (src/places.js). Made from Natural Earth's 1:110m land
// (public domain, naturalearthdata.com). Run once: node scripts/build-world-dots.mjs

import { writeFileSync } from 'node:fs';
import { GRID } from '../src/places.js';

const SOURCE = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_110m_land.geojson';
const land = await (await fetch(SOURCE)).json();

// Ray casting: is the point inside the ring?
function inRing([x, y], ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
const polygons = land.features.flatMap((f) => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates));
const onLand = (pt) => polygons.some(([outer, ...holes]) => inRing(pt, outer) && !holes.some((h) => inRing(pt, h)));

const dots = [];
for (let row = 0; row < GRID.rows; row++) {
  for (let col = 0; col < GRID.cols; col++) {
    const lon = GRID.west + (col + 0.5) * GRID.step;
    const lat = GRID.north - (row + 0.5) * GRID.step;
    if (onLand([lon, lat])) dots.push(col, row);
  }
}
writeFileSync('data/world-dots.json', JSON.stringify({ ...GRID, dots }) + '\n');
console.log(`${dots.length / 2} land dots`);
