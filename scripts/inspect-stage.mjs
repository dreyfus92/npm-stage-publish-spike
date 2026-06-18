#!/usr/bin/env node
// Phase 2: inspect a staged release
// Usage: NPM_TOKEN=npm_... STAGE_ID=<id> node scripts/inspect-stage.mjs

import { writeFile } from 'node:fs/promises';

const token = process.env.NPM_TOKEN;
const stageId = process.env.STAGE_ID;
if (!token) throw new Error('NPM_TOKEN not set');
if (!stageId) throw new Error('STAGE_ID not set');

const headers = { Authorization: `Bearer ${token}` };
const base = 'https://registry.npmjs.org';

// Metadata
const meta = await fetch(`${base}/-/stage/${stageId}`, { headers });
const data = await meta.json();
console.log('Metadata:', JSON.stringify(data, null, 2));

// Tarball
const tb = await fetch(`${base}/-/stage/${stageId}/tarball`, { headers });
if (tb.ok) {
  const buf = Buffer.from(await tb.arrayBuffer());
  const filename = `staged-${stageId}.tgz`;
  await writeFile(filename, buf);
  console.log(`\nTarball saved: ${filename} (${buf.length} bytes)`);
} else {
  console.error('Tarball fetch failed:', tb.status, await tb.text());
}
