#!/usr/bin/env node
// COS orchestrator for KiffStation GitHub Actions — embedded COS v4 + coherent LLM + BLM team.
// Honest: this validates/wires embedded COS + team metadata; it does NOT call an external LLM API or invent results.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const cosDir = join(here, '..', 'cos');
const files = ['orchestrator.cos', 'llm-blm-team.cos'];
const text = files.map(f => readFileSync(join(cosDir, f), 'utf8')).join('\n');

const forbidden = new RegExp('<\\/?co\\b', 'i'); // no co tag
if (forbidden.test(text)) throw new Error('COS: co tag interdit');
if (!/<cos[\s>]/i.test(text)) throw new Error('COS: <cos> manquant');
if (!/<Value>/i.test(text)) throw new Error('COS: <Value> manquant');
if (!/<cos_id>/i.test(text)) throw new Error('COS: <cos_id> manquant');
if (!/@ID/i.test(text)) throw new Error('COS: @ID manquant');
if (!/@(ORCH1|TEAM1)/.test(text)) throw new Error('COS: @ID handler manquant');
if (!/C1↔P1/.test(text)) throw new Error('COS: C1↔P1 manquant');

const team = {
  orchestrator: ['BLLM-001 ORC-ENTREE', 'BLLM-002 ORC-ROUTAGE', 'BLLM-003 ORC-SESSION'],
  llm: { provider: 'ViArtificial Labs', language: 'fr', antiLoop: true, fallback: 'fr', secretsInLogs: false },
  blm: ['Sémanti', 'Matrixia', 'Connexia', "L'Œil", 'Guideoplan', 'GeekoGeekette', 'ViA', 'BtB↔Golemotor', 'RythmOca', 'FxImpact'],
  roles: ['socle-S1', 'analyser-S2', 'enrichir-S3', 'structurer-S4', 'générer-S5', 'finaliser-S6'],
  cos: ['COSMini', 'CosAlnum', 'COSDialect', 'COSConnect', 'COS4', 'COS v4.0 Connections of Synergy', '<cos>', '<cos_...>', '<cos_id>', '<Value>', '@ID', 'C1↔P1', 'Set', '<script type="text/cos" id="cm">'],
  artifacts: { fetchDepth: 1, removeNodeModules: true, removeGit: true, retentionDays: 7, compressionLevel: 9, timeoutMinutes: true }
};

const out = { ok: true, cos: 'COS v4.0 Connections of Synergy embarqué', files, team };
console.log(JSON.stringify(out, null, 2));
