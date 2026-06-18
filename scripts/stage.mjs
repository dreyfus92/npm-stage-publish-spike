#!/usr/bin/env node
// Phase 2: stage via npm Registry API
// Mirrors exactly what libnpmpublish does with stage:true
// Usage: NPM_TOKEN=npm_... node scripts/stage.mjs

import pack from 'libnpmpack';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const token = process.env.NPM_TOKEN;
if (!token) throw new Error('NPM_TOKEN not set');

const manifest = JSON.parse(readFileSync('./package.json', 'utf8'));
const { name, version } = manifest;

const tarball = await pack('.');
// npm tarball filename convention: strip leading @ and replace / with -
const tarballName = `${name.replace(/^@/, '').replace('/', '-')}-${version}.tgz`;
const escapedName = name.replace('/', '%2F');
const shasum = createHash('sha1').update(tarball).digest('hex');
const tarballUrl = `https://registry.npmjs.org/${escapedName}/-/${tarballName}`;

const body = {
  _id: name,
  name,
  'dist-tags': { latest: version },
  versions: {
    [version]: {
      ...manifest,
      _id: `${name}@${version}`,
      dist: { shasum, tarball: tarballUrl },
    },
  },
  _attachments: {
    [tarballName]: {
      content_type: 'application/octet-stream',
      data: tarball.toString('base64'),
      length: tarball.length,
    },
  },
};

console.log(`Staging ${name}@${version}...`);
const res = await fetch(`https://registry.npmjs.org/-/stage/package/${escapedName}`, {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify(body),
});

const data = await res.json();
console.log('Status:', res.status);
console.log(JSON.stringify(data, null, 2));
if (data.stageId) console.log('\nSTAGE_ID:', data.stageId);
