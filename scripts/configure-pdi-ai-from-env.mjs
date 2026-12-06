#!/usr/bin/env node
/**
 * Push InternMatch AI Gemini settings from repository-root .env to the shared PDI.
 * Never commit .env. Requires INTERNMATCH_GEMINI_API_KEY plus now-sdk auth alias internmatch-pdi.
 */
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const envPath = join(root, '.env');
const appDir = join(root, 'servicenow-app');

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
const apiKey = env.INTERNMATCH_GEMINI_API_KEY || '';
const model = env.INTERNMATCH_GEMINI_MODEL || 'gemini-3.6-flash';

if (!apiKey) {
    console.error('Missing INTERNMATCH_GEMINI_API_KEY in .env');
    process.exit(1);
}

const tempDir = mkdtempSync(join(tmpdir(), 'im-ai-bootstrap-'));
const scriptPath = join(tempDir, 'bootstrap_ai_properties.js');
const body = `(function () {
    function upsert(name, value, type) {
        var gr = new GlideRecord('sys_properties');
        gr.addQuery('name', name);
        gr.query();
        if (gr.next()) {
            gr.setValue('value', value);
            gr.setValue('type', type);
            gr.update();
            return;
        }
        gr.initialize();
        gr.setValue('name', name);
        gr.setValue('value', value);
        gr.setValue('type', type);
        gr.insert();
    }
    upsert('x_2320703_internma.gemini_api_key', ${JSON.stringify(apiKey)}, 'password2');
    upsert('x_2320703_internma.gemini_model', ${JSON.stringify(model)}, 'string');
    upsert('x_2320703_internma.ai_enabled', 'true', 'string');
    upsert('x_2320703_internma.ai_force_fail', 'false', 'string');
    gs.print('InternMatch AI properties configured (gemini_api_key stored as password2).');
})();`;

writeFileSync(scriptPath, body, 'utf8');
try {
    execSync(
        `npx now-sdk exec --scope global --reason "Configure InternMatch Gemini scoped properties" --file "${scriptPath}" -a internmatch-pdi`,
        { cwd: appDir, stdio: 'inherit' }
    );
} finally {
    rmSync(tempDir, { recursive: true, force: true });
}