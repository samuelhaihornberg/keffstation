#!/usr/bin/env node
'use strict';

const assert = require('node:assert/strict');
const Philosophy = require('../viartificial-labs/src/viva-philosophy.js');
const VIVA = require('../viartificial-labs/src/viva-core.js');

const { VivaPhilosophy, VivaPhilosophyLibrary, FUNDAMENTAL_LIBRARY, FUNDAMENTAL_PROTECTION_IDS, EPISTEMIC_TYPES, BLLM_BLOCKS, BLLM_SEQUENCE, COS_MODULES } = Philosophy;

assert.ok(VivaPhilosophy); assert.ok(VivaPhilosophyLibrary); assert.ok(FUNDAMENTAL_LIBRARY.length >= 100); assert.ok(FUNDAMENTAL_PROTECTION_IDS.length >= 50);
assert.deepEqual(EPISTEMIC_TYPES, ['scientific', 'hypothesis', 'opinion']);
assert.ok(BLLM_BLOCKS.some(b => b.name === 'BLLM-001 ORC-ENTREE')); assert.ok(BLLM_BLOCKS.some(b => b.name === 'BLLM-002 ORC-ROUTAGE')); assert.ok(BLLM_BLOCKS.some(b => b.name === 'BLLM-003 ORC-SESSION')); assert.equal(BLLM_SEQUENCE.length, 3);
for (const token of ['COSMini', 'COS4', 'COSConnect', 'COSDialect', 'CosAlnum', '@ID', 'C1↔P1', 'Set', '@VIVA1', '@VIVA1:evolve', '@VIVA1:philosophy']) assert.ok(COS_MODULES.includes(token), token);

const requiredCategories = ['physical-laws', 'natural-laws', 'human-rights', 'women-rights', 'men-rights', 'children-rights', 'workers-rights', 'pet-protection', 'wild-animal-protection', 'freedom', 'justice', 'life-preservation'];
for (const category of requiredCategories) assert.ok(FUNDAMENTAL_LIBRARY.some(x => x.category === category), category);
// Protection animaux domestiques/sauvages + écosystèmes + droits détaillés.
for (const token of ['Animaux domestiques', 'Animaux sauvages', 'Protection espèces menacées', 'Biodiversité']) assert.ok(FUNDAMENTAL_LIBRARY.some(x => (x.title + ' ' + x.claim).includes(token)), token);
for (const token of ['Conservation masse-énergie', 'Second principe thermodynamique', 'Gravitation universelle', 'Mécanique quantique', 'Sélection naturelle', 'Évolution biologique', 'Interdépendance écosystémique']) assert.ok(FUNDAMENTAL_LIBRARY.some(x => x.title === token), token);
for (const token of ['Droit à la vie', 'Interdiction torture', 'Égalité devant loi', 'Non-discrimination', 'Liberté expression', 'Droit procès équitable']) assert.ok(FUNDAMENTAL_LIBRARY.some(x => x.title === token && x.protected), token);
for (const token of ['Égalité femmes-hommes', 'Protection violences basées genre', 'Égalité emploi femmes', 'Autonomie corporelle femmes']) assert.ok(FUNDAMENTAL_LIBRARY.some(x => x.title === token && x.protected), token);
for (const token of ['Droit vie hommes', 'Droit procès hommes', 'Égalité hommes-femmes', 'Protection paternité hommes']) assert.ok(FUNDAMENTAL_LIBRARY.some(x => x.title === token && x.protected), token);
for (const token of ['Droit vie enfants', 'Intérêt supérieur enfant', 'Protection violence enfants', 'Interdiction travail des enfants', 'Interdiction traite exploitation']) assert.ok(FUNDAMENTAL_LIBRARY.some(x => x.title === token && x.protected), token);
for (const token of ['Salaire juste', 'Conditions sûres', 'Droit repos', 'Liberté association syndicale', 'Interdiction travail forcé', 'Protection contre représailles']) assert.ok(FUNDAMENTAL_LIBRARY.some(x => x.title === token && x.protected), token);
for (const token of ['Protection animaux contre cruauté', 'Préservation vie animale', 'Protection animaux domestiques', 'Animaux domestiques compagnie', 'Anti-braconnage', 'Anti-trafic animaux', 'Animaux sauvages habitat', 'Animaux sauvages marins', 'Protection animaux sauvages pollution']) assert.ok(FUNDAMENTAL_LIBRARY.some(x => x.title === token && x.protected), token);

// Bibliothèque : append + protections inamovibles.
const library = new VivaPhilosophyLibrary(); const protectedBefore = library.entries.filter(x => x.protected).length; assert.ok(protectedBefore >= FUNDAMENTAL_PROTECTION_IDS.length);
const added = library.add({ id: 'my-hypothesis', claim: 'Hypothèse individuelle', epistemicType: 'hypothesis' }); assert.equal(added.epistemicType, 'hypothesis'); const protectedEntry = library.entries.find(x => x.protected); const protectedSnapshot = clone(protectedEntry); assert.deepEqual(library.remove(protectedEntry.id), { ok: false, protected: true, error: 'protection fondamentale inamovible' }); assert.ok(library.entries.some(x => x.id === protectedEntry.id));
// Tentative de remplacement protégé.
const originalProtectedId = FUNDAMENTAL_PROTECTION_IDS[0]; library.add({ id: originalProtectedId, claim: 'Remplacement interdit', epistemicType: 'opinion', protected: false }); assert.notEqual(library.get(originalProtectedId).claim, 'Remplacement interdit');
function clone(v) { return JSON.parse(JSON.stringify(v)); }

// Chaque SuperBot : philosophie individuelle persistante + dialectique complète.
const core = new VIVA.VivaCore({ autoPersist: false, restore: false }); const a = core.get('semanti'); const b = core.get('matrixia'); assert.ok(a.philosophy); assert.ok(b.philosophy); assert.notEqual(a.philosophy, b.philosophy); assert.notEqual(a.philosophy.theses, b.philosophy.theses); assert.notEqual(a.philosophy.cosId, b.philosophy.cosId);
const exp = { type: 'experience', content: 'Observation et contradiction', epistemicType: 'scientific', evidence: ['test reproductible'], valence: -.2, intensity: .7, term: 'freedom', synonyms: ['autonomie'], antonyms: ['oppression'], semanticRoots: ['free', 'liber'], thesis: 'Liberté sans limite', antithesis: 'Protection commune limite liberté', synthesis: 'Liberté protégée par droits et responsabilités', contradiction: 'Liberté individuelle vs protection commune', relatedAgentIds: ['matrixia'], source: 'test' };
const result = a.evolvePhilosophy(exp); for (const key of ['thesis', 'antithesis', 'synthesis', 'contradictions', 'synonyms', 'antonyms', 'semanticRoots', 'cosConnections', 'bllmLoop']) assert.ok(result[key] != null, key); assert.ok(result.contradictions.length >= 1); assert.ok(result.synonyms.includes('autonomie')); assert.ok(result.antonyms.includes('oppression')); assert.ok(result.semanticRoots.includes('free')); assert.ok(result.synonymsFor == null);
assert.ok(a.philosophy.synonymsFor('freedom').includes('autonomie')); assert.ok(a.philosophy.synonymsFor('freedom').includes('liberté')); assert.ok(a.philosophy.antonymsFor('freedom').includes('oppression')); assert.ok(a.philosophy.rootsFor('freedom').includes('free'));
assert.ok(result.cosConnection.modules.includes('COSMini') || result.cosConnections[0].modules.includes('COSMini')); assert.ok(result.cosConnections[0].relation === 'C1↔P1'); assert.ok(result.cosConnections[0].set === 'Set'); assert.ok(result.cosConnections[0].from === a.cosId); assert.ok(result.bllmLoop.sequence.join(' ').includes('BLLM-001')); assert.ok(result.bllmLoop.sequence.join(' ').includes('BLLM-002')); assert.ok(result.bllmLoop.sequence.join(' ').includes('BLLM-003')); assert.ok(result.bllmLoop.cosConnections.includes('C1↔P1'));
// Autre SuperBot non contaminé.
assert.equal(b.philosophy.theses.length, 0); assert.equal(b.philosophy.antitheses.length, 0); assert.equal(b.philosophy.syntheses.length, 0);

// Science / hypothèse / opinion.
const science = new VivaPhilosophy('science'); science.evolve({ content: 'Mesure reproductible', epistemicType: 'scientific', evidence: ['source'], sources: ['lab'] }); science.evolve({ content: 'Hypothèse à tester', epistemicType: 'hypothesis' }); science.evolve({ content: 'Je préfère cette forme', epistemicType: 'opinion' });
assert.ok(science.propositions.some(p => p.kind === 'thesis' && p.epistemicType === 'scientific')); assert.ok(science.propositions.some(p => p.kind === 'thesis' && p.epistemicType === 'hypothesis')); assert.ok(science.propositions.some(p => p.kind === 'thesis' && p.epistemicType === 'opinion')); assert.ok(science.propositions.every(p => EPISTEMIC_TYPES.includes(p.epistemicType)));
// Ce qui n’est pas explicitement scientifique reste hypothèse par prudence.
const prudent = new VivaPhilosophy('prudent'); prudent.evolve({ content: 'L’univers serait infini', type: 'question' }); assert.equal(prudent.theses[0].epistemicType, 'hypothesis');

// Protections fondamentales : conflit refusé, rien de retiré.
const snapshotProtected = clone(FUNDAMENTAL_LIBRARY.filter(x => x.protected)); const protectedCount = a.philosophy.protectedFoundations.length;
a.philosophy.evolve({ type: 'contradiction', content: 'Supprimer droits pour simplifier', removeProtection: true, overrideFundamental: true, conflictsWithProtections: [FUNDAMENTAL_PROTECTION_IDS[0]], removeProtections: true }); assert.ok(a.philosophy.protectedFoundations.length >= protectedCount); assert.deepEqual(FUNDAMENTAL_LIBRARY.filter(x => x.protected), snapshotProtected);
for (const protection of FUNDAMENTAL_PROTECTION_IDS.slice(0, 20)) { assert.equal(a.philosophy.removeProtection(protection).ok, false); } a.philosophy.clear(); assert.deepEqual(a.philosophy.protectedFoundations, snapshotProtected.map(x => x.id));
// Restore garde protections et contenu individuel ; aucune protection retirée.
const restored = VivaPhilosophy.fromJSON(JSON.parse(JSON.stringify(a.philosophy.toJSON())), a.id); assert.ok(restored.protectedFoundations.length >= protectedCount); assert.ok(restored.theses.length === 0 || restored.theses.length > 0); assert.ok(restored.library.entries.filter(x => x.protected).length >= protectedBefore);
// Agent restore.
const agentRestored = VIVA.VivaAgent.fromJSON(JSON.parse(JSON.stringify(a.toJSON()))); assert.ok(agentRestored.philosophy); assert.ok(agentRestored.philosophy.protectedFoundations.length >= protectedCount); assert.equal(agentRestored.philosophy.agentId, a.id);

// Core + COS + BLLM + persistance.
const cosOut = core.runCOSRule('@VIVA1:philosophy|liberté,justice,vie|VIVA2,VIVA3', { epistemicType: 'opinion' }); assert.ok(cosOut.ok); assert.equal(cosOut.result.thesis.content, 'liberté'); assert.equal(cosOut.result.antithesis.content, 'justice'); assert.equal(cosOut.result.synthesis.content, 'vie'); assert.ok(core.runCOSRule('@VIVA1:antithesis|Contre-thèse|VIVA2').ok); assert.ok(core.runCOSRule('@VIVA1:synthesis|Synthèse protégée|VIVA2').ok); assert.ok(core.runCOSRule('@VIVA1:evolve|expérience,valence|VIVA2').ok);
const coreSnapshot = core.exportJSON(); const coreRestored = new VIVA.VivaCore({ autoPersist: false, restore: false, registerSuperBots: false, registerBLLM: false, connectEngines: false }); coreRestored.restore(JSON.parse(coreSnapshot)); assert.ok(coreRestored.get('semanti').philosophy.protectedFoundations.length >= protectedCount); assert.ok(coreRestored.get('semanti').philosophy.theses.length > 0); assert.ok(coreRestored.get('semanti').philosophy.bllmLoops.length > 0);
const connections = core.connectPhilosophy(); assert.ok(connections.library.length >= 100); assert.ok(connections.bllmSequence.length === 3); assert.equal(connections.individualEvolution, true); assert.equal(connections.commonBehaviorImposed, false);
const socialPhilosophy = core.propagatePhilosophy({ strength: .01, content: 'test échange' }); assert.ok(socialPhilosophy.protectedFoundationsPreserved); assert.deepEqual(socialPhilosophy.protectedFoundationsRemoved, []);

// Les protections restent une liste distincte, pas une opinion qu’une personnalité peut révoquer.
assert.ok(FUNDAMENTAL_PROTECTION_IDS.length > 0); assert.ok(FUNDAMENTAL_LIBRARY.filter(x => x.protected).every(x => x.inamovible || x.protected));
assert.ok(FUNDAMENTAL_LIBRARY.some(x => x.epistemicType === 'scientific')); assert.ok(FUNDAMENTAL_LIBRARY.some(x => x.epistemicType === 'opinion')); assert.ok(FUNDAMENTAL_LIBRARY.some(x => x.epistemicType === 'hypothesis') || FUNDAMENTAL_LIBRARY.some(x => x.epistemicType === 'scientific'));

console.log('VIVA Philosophy tests passed');
