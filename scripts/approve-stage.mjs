#!/usr/bin/env node
// Phase 2: approve a staged release (requires OTP)
// Usage: NPM_TOKEN=npm_... NPM_OTP=123456 STAGE_ID=<id> node scripts/approve-stage.mjs

const token = process.env.NPM_TOKEN;
const otp = process.env.NPM_OTP;
const stageId = process.env.STAGE_ID;
if (!token) throw new Error('NPM_TOKEN not set');
if (!otp) throw new Error('NPM_OTP not set (6-digit TOTP)');
if (!stageId) throw new Error('STAGE_ID not set');

const res = await fetch(`https://registry.npmjs.org/-/stage/${stageId}/approve`, {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${token}`,
    'npm-otp': otp,
    'Content-Type': 'application/json',
  },
});

const text = await res.text();
console.log('Status:', res.status);
try { console.log(JSON.stringify(JSON.parse(text), null, 2)); }
catch { console.log(text); }

if (res.ok) console.log('\nApproved. Version should be live shortly.');
