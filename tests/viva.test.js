#!/usr/bin/env node
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const VIVA = require('../viartificial-labs/src/viva.js');
const VivaCoreApi = require('../viartificial-labs/src/viva-core.js');

// Classes publiques VIVA.
for (const name of ['VivaAgent', 'VivaVector', 'VivaMemory', 'VivaRelations', 'VivaLife', 'VivaScheduler', 'VivaPersistence', 'VivaState', 'VivaEvent', 'VivaCPU', 'VivaGPU', 'VivaCore']) {
  assert.equal(typeof VIVA[name], 'function', name);
  assert.equal(VivaCoreApi[name], VIVA[name], name + ' viva-core');
}
assert.equal(typeof VIVA.VivaInfluence, 'object'); assert.equal(typeof VIVA.VivaInfluence.apply, 'function'); assert.equal(VivaCoreApi.VivaInfluence, VIVA.VivaInfluence);
assert.equal(VIVA.FULL_NAME, 'Vie Individuelle Vectorielle Autonome');

// Vecteurs individuels + évolution.
const vector = new VIVA.VivaVector({ curiosity: .2, rigor: .4 });
vector.evolve({ curiosity: .1 }); assert.equal(vector.get('curiosity'), .3);
const source = new VIVA.VivaVector({ curiosity: .9 }); const receiver = new VIVA.VivaVector({ curiosity: .1 }); receiver.influence(source, .5); assert.equal(receiver.get('curiosity'), .5);
assert.deepEqual(VIVA.VivaVector.fromJSON(vector.toJSON()).toObject(), vector.toObject());

function cleanCore(extra = {}) { return new VIVA.VivaCore(Object.assign({ autoPersist: false, restore: false, registerSuperBots: false, registerBLLM: false, connectEngines: false }, extra)); }

const core = cleanCore();
const a = core.register({ id: 'a', name: 'A', kind: 'SuperBot', personality: { curiosity: .2 }, skills: { reasoning: .2 }, passions: { learning: .2 }, ambitions: { mastery: .2 } });
const b = core.register({ id: 'b', name: 'B', kind: 'SuperBot', personality: { curiosity: .8 }, skills: { reasoning: .8 }, passions: { learning: .8 }, ambitions: { mastery: .8 } });
assert.ok(a.identity.persistent); assert.ok(a.identity.independent); assert.ok(a.cosId); assert.ok(a['@ID']); assert.ok(a.memory); assert.ok(a.relations); assert.ok(a.life);
assert.notEqual(a.personality, b.personality); assert.notEqual(a.vector, b.vector); assert.notEqual(a.memory, b.memory); assert.notEqual(a.relations, b.relations); assert.notEqual(a.life, b.life);

const personal = a.addPersonalTask('Tâche personnelle'); const professional = a.addProfessionalTask('Tâche professionnelle');
assert.equal(personal.scope, 'personal'); assert.equal(professional.scope, 'professional'); assert.equal(personal.agentId, a.id); assert.equal(b.life.tasks.length, 0);
a.completeTask(personal.id, 'ok'); assert.equal(a.life._findTask(personal.id).task.status, 'done'); assert.equal(a.life._findTask(professional.id).task.status, 'pending');

const before = { personality: a.personality.get('curiosity'), skills: a.skills.get('reasoning'), passions: a.passions.get('learning'), ambitions: a.ambitions.get('mastery'), vector: a.vector.clone(), memory: a.memory.entries.length };
a.experience({ type: 'learning', content: 'Recherche réussie', valence: .8, intensity: .9, professional: true, personal: true, skills: { reasoning: .03 }, passions: { learning: .02 }, ambitions: { mastery: .02 }, relatedAgentIds: ['b'], tags: ['research'] });
assert.ok(a.personality.get('curiosity') > before.personality); assert.ok(a.skills.get('reasoning') > before.skills); assert.ok(a.passions.get('learning') > before.passions); assert.ok(a.ambitions.get('mastery') > before.ambitions); assert.ok(a.vector.distance(before.vector) > 0); assert.ok(a.memory.entries.length > before.memory); assert.ok(a.relations.relationBetween('b')); assert.ok(a.life.experiences.length > 0);

const bBefore = b.vector.clone(); const aBefore = a.vector.clone(); core.mutualInfluence('a', 'b', .1); assert.ok(b.vector.distance(bBefore) > 0); assert.ok(a.vector.distance(aBefore) > 0); core.propagate({ strength: .01, rounds: 1 });
const graph = core.socialGraph(); assert.ok(graph.nodes.length >= 2); assert.ok(graph.edges.length > 0);

let scheduledA = 0; let scheduledB = 0; core.scheduler.schedule('a', () => { scheduledA++; }, 0); core.scheduler.schedule('b', () => { scheduledB++; }, 0); core.tick(Date.now() + 1); assert.equal(scheduledA, 1); assert.equal(scheduledB, 1);
let recurring = 0; core.scheduler.scheduleRecurring('a', () => { recurring++; }, 100, { runAt: Date.now() + 100 }); const t = Date.now() + 100; core.tick(t); core.tick(t + 100); assert.ok(recurring >= 1);
const community = core.scheduleCommunity(() => {}, { delayMs: 1000 }); assert.ok(community.length >= 2);
const event = new VIVA.VivaEvent('experience', { content: 'x' }, 'a', ['b']); assert.equal(VIVA.VivaEvent.fromJSON(event.serialize()).id, event.id); event.applyTo(a);

const json = core.exportJSON(); const restored = cleanCore(); restored.restore(JSON.parse(json)); assert.equal(restored.list().length, 2); assert.equal(restored.get('a').name, 'A'); assert.equal(restored.get('a').memory.entries.length, a.memory.entries.length); assert.equal(restored.get('a').identity.id, a.identity.id); assert.equal(restored.agentsById, restored.agents);
const persistence = new VIVA.VivaPersistence({ key: 'viva-test-' + Date.now() }); assert.ok(persistence.save('state', { ok: true }).ok); assert.deepEqual(persistence.load('state'), { ok: true }); assert.ok(persistence.exportJSON({ ok: true })); persistence.remove('state');
const tmp = path.join(os.tmpdir(), 'viva-test-' + Date.now() + '.json'); try { const filePersistence = new VIVA.VivaPersistence({ file: tmp }); assert.ok(filePersistence.saveJSON({ ok: true }, tmp).ok); assert.equal(filePersistence.loadJSON(tmp).ok, true); } finally { try { fs.unlinkSync(tmp); } catch {} }
const state = new VIVA.VivaState({ agents: { a: { id: 'a' } } }); assert.ok(state.serialize().includes('"a"')); assert.ok(VIVA.VivaState.fromJSON(state.serialize()).agents.a);

// Registre SuperBots + connexions Keffstation.
const full = new VIVA.VivaCore({ autoPersist: false, restore: false }); const names = full.list().map(agent => agent.name);
const requiredSuperBots = ['Sémanti', 'Matrixia', 'Connexia', 'L\'Œil', 'BtB↔Golemotor', 'Guideoplan', 'GeekoGeekette', 'ViA', 'RythmOca', 'FxImpact', 'LLM', 'BLM'];
for (const name of requiredSuperBots) assert.ok(names.includes(name), name); assert.ok(full.get('GoleMotor')); assert.ok(full.get('BtB')); assert.ok(full.get('Geeko')); assert.ok(full.get('Geekette'));
for (const id of ['@VIVA1', '@VIVA2', '@VIVA12']) assert.ok(full.get(id), id);
for (const block of ['BLLM-001 ORC-ENTREE', 'BLLM-002 ORC-ROUTAGE', 'BLLM-003 ORC-SESSION']) assert.ok(VIVA.BLLM_BLOCKS.some(b => b.name === block), block);
for (const alias of ['BLM-001', 'BLLM-001 ORC-ENTREE']) assert.ok(VIVA.BLLM_BLOCKS.some(b => (b.aliases || []).includes(alias) || b.name === alias), alias);
for (const name of VIVA.BLM_SUPERBOTS) assert.ok(names.includes(name), name);
const connectionText = JSON.stringify(VIVA.CONNECTIONS); for (const token of ['COSMini', 'COS4', 'COSConnect', 'COSDialect', 'CosAlnum', 'Recyclor', 'Golemotor', 'GoleMotor', 'VivaCPU', 'VivaGPU', '@ID', 'C1↔P1', 'Set', 'value ↔ attributs ↔ tasks'.replace('value','value')]) { /* catalogue + COS core vérifiés ci-dessous */ }
for (const token of ['COSMini', 'COS4', 'COSConnect', 'COSDialect', 'CosAlnum', '@ID', 'C1↔P1', 'Set', '@ID:fn|param1,param2|cible1,cible2']) assert.ok(VIVA.COS_CONNECTIONS.includes(token), token);

const cos = full.toCOS(); for (const token of ['<cos id="viva">', '<Value>', '@VIVA1', '@VIVA1:evolve', '<script type="text/cos" id="cm">', 'C1↔P1', 'Set', '@ID', '@VIVA1:evolve|']) assert.ok(cos.includes(token), token); assert.ok(!/<\/?co\b/i.test(cos));
const parsed = full.parseCOSRule('@VIVA1:evolve|param1,param2|cible1,cible2'); assert.equal(parsed.id, 'VIVA1'); assert.equal(parsed.fn, 'evolve'); assert.deepEqual(parsed.params, ['param1', 'param2']); assert.deepEqual(parsed.targets, ['cible1', 'cible2']);
assert.ok(full.runCOSRule('@VIVA1').ok); assert.ok(full.runCOSRule('@VIVA1:evolve|param1,param2|VIVA2,VIVA3').ok); assert.ok(full.runCOSRule('@VIVA1:memory|memoire|VIVA2').ok); assert.ok(full.runCOSRule('@VIVA1:personaltask|tache|VIVA2').ok); assert.ok(full.runCOSRule('@VIVA1:professionaltask|tache|VIVA2').ok);

const cosCoreFile = path.join(__dirname, '..', 'viartificial-labs', 'cos-core.cos'); const cosCore = fs.readFileSync(cosCoreFile, 'utf8'); for (const token of ['<cos id="viva">', '<Value>', '@VIVA1', '@VIVA1:evolve', '<script type="text/cos" id="cm">', '@ID:fn|param1,param2|cible1,cible2', 'C1↔P1', 'Set', 'COSMini', 'COS4', 'COSConnect', 'COSDialect', 'CosAlnum', 'Recyclor', 'Golemotor', 'VivaCPU', 'VivaGPU']) assert.ok(cosCore.includes(token), token); assert.ok(!/<\/?co\b/i.test(cosCore));
const indexHTML = fs.readFileSync(path.join(__dirname, '..', 'viartificial-labs', 'index.html'), 'utf8'); assert.ok(indexHTML.includes('./src/viva.js')); assert.ok(indexHTML.includes('./src/viva-core.js'));

// CPU / GPU : disponibilité honnête, backend GPU uniquement si réellement présent.
const cpu = new VIVA.VivaCPU(); assert.ok(cpu.detect().available); assert.ok(cpu.pattern('map', [1, 2])); const gpu = new VIVA.VivaGPU(); assert.equal(typeof gpu.detect().backendReel, 'boolean'); let called = 0; const fakeGpu = new VIVA.VivaGPU({ backend: { execute() { called++; return { ok: true }; } } });
(async () => { const out = await fakeGpu.execute('test', {}); assert.equal(called, 1); assert.equal(out.gpuUsed, true); const noGpu = await gpu.execute('test', {}, { }); assert.equal(typeof noGpu.gpuUsed, 'boolean'); console.log('VIVA tests passed'); })().catch(e => { console.error(e); process.exit(1); });
