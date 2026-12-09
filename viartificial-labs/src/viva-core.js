// src/viva-core.js — VIVA core + connexions Keffstation.
// VIVA : Vie Individuelle Vectorielle Autonome. UMD, sans dépendance obligatoire.
'use strict';

(function (global, factory) {
  var api = factory(global || {});
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (global) {
    global.VivaCore = api.VivaCore;
    global.VIVA = api;
    global.Viva = api;
    global.VivaCoreApi = api;
  }
})(typeof window !== 'undefined' ? window : (typeof global !== 'undefined' ? global : this), function (global) {
  function safeRequire(name) { try { if (typeof require === 'function') return require(name); } catch (e) {} return null; }

  var VIVA = global.VIVA || safeRequire('./viva.js') || {};
  // VIVA Philosophy : bibliothèque fondamentale + dialectique individuelle.
  var VIVA_PHILOSOPHY = global.VivaPhilosophyCore || safeRequire('./viva-philosophy.js') || {};
  var VivaAgent = VIVA.VivaAgent;
  var VivaVector = VIVA.VivaVector;
  var VivaMemory = VIVA.VivaMemory;
  var VivaRelations = VIVA.VivaRelations;
  var VivaLife = VIVA.VivaLife;
  var VivaScheduler = VIVA.VivaScheduler;
  var VivaPersistence = VIVA.VivaPersistence;
  var VivaState = VIVA.VivaState;
  var VivaEvent = VIVA.VivaEvent;
  var VivaInfluence = VIVA.VivaInfluence;
  var VivaCPU = VIVA.VivaCPU;
  var VivaGPU = VIVA.VivaGPU;
  var VivaCore = VIVA.VivaCore;

  function createVivaCore(options) { return new VivaCore(options || {}); }
  function createVivaAgent(spec) { return new VivaAgent(spec || {}); }
  function createScheduler(options) { return new VivaScheduler(options || {}); }
  function createPersistence(options) { return new VivaPersistence(options || {}); }
  function createCPU(options) { return new VivaCPU(options || {}); }
  function createGPU(options) { return new VivaGPU(options || {}); }
  function createEvent(type, payload, sourceId, targets, options) { return new VivaEvent(type, payload, sourceId, targets, options); }

  // Connexions logiques explicites. `probeConnections()` côté VivaCore vérifie
  // aussi les objets réellement présents ; rien n'est déclaré utilisé sans backend.
  var SUPERBOTS = VIVA.SUPERBOT_NAMES || ['Sémanti', 'Matrixia', 'Connexia', 'L\'Œil', 'BtB↔Golemotor', 'Guideoplan', 'GeekoGeekette', 'ViA', 'RythmOca', 'FxImpact', 'LLM', 'BLM'];
  var BLLM = VIVA.BLLM_BLOCKS || [
    { id: 'BLLM-001', name: 'BLLM-001 ORC-ENTREE' },
    { id: 'BLLM-002', name: 'BLLM-002 ORC-ROUTAGE' },
    { id: 'BLLM-003', name: 'BLLM-003 ORC-SESSION' }
  ];
  var BLM = VIVA.BLM_SUPERBOTS || ['Sémanti', 'Matrixia', 'Connexia', 'L\'Œil', 'BtB↔Golemotor'];
  var COS = VIVA.COS_CONNECTIONS || ['COSMini', 'COS4', 'COSConnect', 'COSDialect', 'CosAlnum', '@ID', 'C1↔P1', 'Set'];
  var ENGINES = ['Recyclor', 'Golemotor', 'GoleMotor', 'VivaCPU', 'VivaGPU', 'ViaCPUGPU', 'ViaWebGPUBackend', 'BLLM', 'BLM', 'COS'];

  var api = Object.assign({}, VIVA, {
    VERSION: VIVA.VERSION || '1.0.0',
    NAME: 'VIVA',
    FULL_NAME: 'Vie Individuelle Vectorielle Autonome',
    VivaAgent: VivaAgent,
    VivaVector: VivaVector,
    VivaPhilosophy: VIVA_PHILOSOPHY.VivaPhilosophy,
    VivaPhilosophyLibrary: VIVA_PHILOSOPHY.VivaPhilosophyLibrary,
    VivaPhilosophyCore: VIVA_PHILOSOPHY,
    FUNDAMENTAL_LIBRARY: VIVA_PHILOSOPHY.FUNDAMENTAL_LIBRARY || [],
    FUNDAMENTAL_PROTECTIONS: VIVA_PHILOSOPHY.FUNDAMENTAL_PROTECTIONS || [],
    FUNDAMENTAL_PROTECTION_IDS: VIVA_PHILOSOPHY.FUNDAMENTAL_PROTECTION_IDS || [],
    EPISTEMIC_TYPES: VIVA_PHILOSOPHY.EPISTEMIC_TYPES || ['scientific', 'hypothesis', 'opinion'],
    VivaMemory: VivaMemory,
    VivaRelations: VivaRelations,
    VivaLife: VivaLife,
    VivaScheduler: VivaScheduler,
    VivaPersistence: VivaPersistence,
    VivaState: VivaState,
    VivaEvent: VivaEvent,
    VivaInfluence: VivaInfluence,
    VivaCPU: VivaCPU,
    VivaGPU: VivaGPU,
    VivaCore: VivaCore,
    createVivaCore: createVivaCore,
    create: createVivaCore,
    createVivaAgent: createVivaAgent,
    createScheduler: createScheduler,
    createPersistence: createPersistence,
    createCPU: createCPU,
    createGPU: createGPU,
    createEvent: createEvent,
    SUPERBOTS: SUPERBOTS,
    SuperBots: SUPERBOTS,
    BLLM_BLOCKS: BLLM,
    BLLM: BLLM,
    BLM_SUPERBOTS: BLM,
    BLM: BLM,
    COS_CONNECTIONS: COS,
    ENGINES: ENGINES,
    CONNECTIONS: Object.assign({}, VIVA.CONNECTIONS || {}, { superbots: SUPERBOTS, bllm: BLLM, blm: BLM, cos: COS, recyclor: 'Recyclor', golemotor: 'Golemotor', goleMotor: 'GoleMotor', cpu: 'CPU', gpu: 'GPU', engines: ENGINES, philosophy: 'VIVA Philosophy', philosophicalLibrary: VIVA_PHILOSOPHY.FUNDAMENTAL_LIBRARY || [] }),
    COS_CORE: '<cos id="viva"><Value>@VIVA1...</Value></cos>',
    COS_RULE: '@VIVA1:evolve|param1,param2|cible1,cible2',
    AT_ID: '@VIVA1',
    ID_ALIAS: '@ID',
    C1_P1: 'C1↔P1',
    SET: 'Set',
    COSMINI: 'COSMini',
    COS4: 'COS4',
    COSCONNECT: 'COSConnect',
    COSDIALECT: 'COSDialect',
    COSALNUM: 'CosAlnum'
  });
  api.VIVA = api; api.Viva = api;
  return api;
});
