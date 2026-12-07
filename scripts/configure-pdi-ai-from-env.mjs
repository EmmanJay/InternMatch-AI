#!/usr/bin/env node
/**
 * Securely push InternMatch AI Gemini settings from repository-root .env to the shared PDI
 * via ServiceNow Table REST API (NEVER embeds plaintext secrets in now-sdk exec / sys_script_execution_history).
 *
 * Never commit .env. Requires:
 *   INTERNMATCH_GEMINI_API_KEY
 *   PDI_USER (e.g. admin)
 *   PDI_PASSWORD
 *   Optional: INTERNMATCH_GEMINI_MODEL (default: gemini-3.6-flash)
 *   Optional: PDI_URL (default: https://dev488399.service-now.com)
 */
import { readFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const envPath = join(root, '.env');

function loadEnv(path) {
    const out = {};
    const text = readFileSync(path, 'utf8');
    for (const line of text.split('\n')) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const idx = trimmed.indexOf('=');
        if (idx === -1) continue;
        out[trimmed.slice(0, idx).trim()] = trimmed.slice(idx + 1).trim();
    }
    return out;
}

const env = loadEnv(envPath);
const pdiUrl = (env.PDI_URL || 'https://dev488399.service-now.com').replace(/\/+$/, '');
const pdiUser = env.PDI_USER || '';
const pdiPassword = env.PDI_PASSWORD || '';
const apiKey = env.INTERNMATCH_GEMINI_API_KEY || '';
const model = env.INTERNMATCH_GEMINI_MODEL || 'gemini-3.6-flash';

if (!apiKey || !pdiUser || !pdiPassword) {
    console.error('Missing INTERNMATCH_GEMINI_API_KEY, PDI_USER, or PDI_PASSWORD in .env');
    process.exit(1);
}

const authHeader = 'Basic ' + Buffer.from(`${pdiUser}:${pdiPassword}`, 'utf8').toString('base64');

async function upsertProperty(name, value, type) {
    const queryUrl = `${pdiUrl}/api/now/table/sys_properties?sysparm_query=${encodeURIComponent(`name=${name}`)}&sysparm_fields=sys_id&sysparm_limit=1`;
    const findRes = await fetch(queryUrl, {
        headers: { Accept: 'application/json', Authorization: authHeader },
    });
    if (!findRes.ok) {
        throw new Error(`Failed to query sys_properties for ${name} (HTTP ${findRes.status})`);
    }
    const found = await findRes.json();
    const existingId = found?.result?.[0]?.sys_id || '';
    const targetUrl = existingId
        ? `${pdiUrl}/api/now/table/sys_properties/${existingId}`
        : `${pdiUrl}/api/now/table/sys_properties`;
    const method = existingId ? 'PATCH' : 'POST';
    const saveRes = await fetch(targetUrl, {
        method,
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            Authorization: authHeader,
        },
        body: JSON.stringify({ name, value, type }),
    });
    if (!saveRes.ok) {
        throw new Error(`Failed to ${method} sys_properties ${name} (HTTP ${saveRes.status})`);
    }
}

await upsertProperty('x_2320703_internma.gemini_api_key', apiKey, 'password2');
await upsertProperty('x_2320703_internma.gemini_model', model, 'string');
await upsertProperty('x_2320703_internma.ai_enabled', 'true', 'string');
await upsertProperty('x_2320703_internma.ai_force_fail', 'false', 'string');
console.log('InternMatch AI properties configured via Table API (gemini_api_key stored as password2; no execution-history secret exposure).');
