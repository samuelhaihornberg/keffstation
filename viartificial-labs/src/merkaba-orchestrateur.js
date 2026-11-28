(function (global) {
  'use strict';
  function branche(polarite) {
    if (polarite === 'positif' || polarite === 'positive' || polarite === 'OUI') return 'OUI';
    if (polarite === 'negatif' || polarite === 'negative' || polarite === 'NON') return 'NON';
    return 'ABSTRAIT';
  }
  function trace(id, decision, polarite, motif) {
    return { noeud: id, decision: decision, branche: branche(polarite), motif: motif || '', ts: Date.now() };
  }
  function analyser(texte) {
    if (global.ViaDetectionLangue && global.ViaDetectionLangue.analyser) return global.ViaDetectionLangue.analyser(texte);
    return { code: 'inconnu', langue: 'langue non identifiée', confiance: 0, direction: 'ltr' };
  }
  function intentionLocale(texte) {
    var s = String(texte || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (/^(salut|bonjour|hello|hi|hey|hola|bonjou)\b/.test(s.trim())) return 'salutation';
    if (/\?$/.test(s.trim())) return 'question';
    if (/(merci|thanks|gracias|mèsi)/.test(s)) return 'remerciement';
    return 'message';
  }
  function journaliser(ctx, entree) {
    ctx.journal.push(entree);
    ctx.branches[entree.noeud] = entree.branche;
    return entree;
  }
  var NOEUDS = [
    {
      id: 'N1-BLM-PLM', nom: 'Nœud 1 — BLM / PLM : matrice logique et intention',
      headThinker: function (ctx) {
        var intention = ctx.etat && ctx.etat.intention ? ctx.etat.intention : intentionLocale(ctx.texte);
        ctx.intention = intention;
        var polarite = /(non|jamais|pas|refus|erreur|bloqu)/i.test(ctx.texte) ? 'negatif' : /(abstrait|hypoth[èe]se|th[eé]orie)/i.test(ctx.texte) ? 'abstrait' : 'positif';
        return journaliser(ctx,trace('N1-BLM-PLM', 'intention:' + intention, polarite, 'extraction'));
      }
    },
    {
      id: 'A-BLM-LLM', nom: 'Orchestrateur A — BLM vers LLM : contexte et langue',
      headThinker: function (ctx) {
        var analyse = analyser(ctx.texte);
        ctx.analyse = analyse;
        if (global.ViaDetectionLangue && global.ViaDetectionLangue.injecter) ctx.messages = global.ViaDetectionLangue.injecter(ctx.messages, ctx.texte);
        else if (ctx.messages && ctx.messages[0] && ctx.messages[0].role === 'system') ctx.messages[0] = { role: 'system', content: (global.ViaDetectionLangue ? global.ViaDetectionLangue.REGLE_ABSOLUE : '') + '\n' + String(ctx.messages[0].content || '') };
        ctx.typage = global.ViaTypageEtat && global.ViaTypageEtat.evaluerPipeline
          ? global.ViaTypageEtat.evaluerPipeline(ctx.messages.map(function (m, i) { return { id: 'msg-' + i, type: 'payload', donnees: m.content, cycle: 'actif', polarite: i === 0 ? 'abstrait' : 'positif', source: 'merkaba-A' }; }))
          : [];
        var critique = ctx.typage.some(function (d) { return d.byteHealth && d.byteHealth.critique; });
        return journaliser(ctx,trace('A-BLM-LLM', 'contexte-assemble:' + analyse.code, critique ? 'negatif' : 'positif', 'langue=' + analyse.langue));
      }
    },
    {
      id: 'N2-BLLM-LLM', nom: 'Nœud 2 — BLLM / LLM : génération brute',
      headThinker: function (ctx, options) {
        var brut = String((options && options.sortieBrute) || '');
        ctx.brut = brut;
        return journaliser(ctx,trace('N2-BLLM-LLM', 'generation-brute:' + brut.length, brut.trim() ? 'positif' : 'negatif', 'sortie source=' + ((options && options.source) || 'inconnue')));
      }
    },
    {
      id: 'B-LLM-SUPERBOTS', nom: 'Orchestrateur B — LLM vers Superbots : filtre compresseur',
      headThinker: function (ctx) {
        var r = global.ViaBlmStreamParser && global.ViaBlmStreamParser.filtrer
          ? global.ViaBlmStreamParser.filtrer(ctx.brut || '', { langue: ctx.analyse && ctx.analyse.code })
          : { texte: ctx.brut || '', suppressions: [] };
        ctx.parse = r;
        return journaliser(ctx,trace('B-LLM-SUPERBOTS', 'flux-compresse:' + r.suppressions.length, r.texte ? 'positif' : 'negatif', 'repetitions=' + r.suppressions.length));
      }
    },
    {
      id: 'N3-SUPERBOTS', nom: 'Nœud 3 — Superbots : persona et routage documentaire',
      headThinker: function (ctx) {
        var bot = ctx.bot || {};
        var texte = ctx.parse && ctx.parse.texte ? ctx.parse.texte : '';
        ctx.routage = {
          superbot: bot.id || 'via',
          persona: String(bot.name || 'ViA') + ' — ' + String(bot.personality || '').slice(0, 160),
          documentaire: /\b(source|document|fiche|biblioth[eè]que|r[eé]f[eé]rence|lien|informatif)\b/i.test(ctx.texte),
          informatif: /\b(comment|pourquoi|qu'est-ce|qu'est|explique|define|what|why|how)\b/i.test(ctx.texte)
        };
        ctx.texteFinal = texte;
        return journaliser(ctx,trace('N3-SUPERBOTS', 'persona:' + ctx.routage.superbot, texte ? 'positif' : 'abstrait', ctx.routage.documentaire ? 'routage-documentaire' : 'routage-direct'));
      }
    },
    {
      id: 'N4-ORCHESTRATEUR-FINAL', nom: 'Nœud 4 — Orchestrateur Final User : dispatch multi-outils',
      headThinker: function (ctx) {
        ctx.outils = ['affichage', 'preview', 'telechargement', 'liens', 'informatif'].map(function (outil) {
          var desc = global.ViaTypageEtat && global.ViaTypageEtat.decrire
            ? global.ViaTypageEtat.decrire({ id: ctx.id + '-' + outil, type: outil === 'liens' ? 'connexion' : 'outil', donnees: ctx.texteFinal, cycle: 'actif', polarite: 'positif', source: 'merkaba-N4' })
            : { id: ctx.id + '-' + outil, type: 'outil', branche: 'OUI' };
          return { outil: outil, branche: desc.branche, byteHealth: desc.byteHealth ? desc.byteHealth.octets : 0 };
        });
        return journaliser(ctx,trace('N4-ORCHESTRATEUR-FINAL', 'dispatch:' + ctx.outils.length, ctx.texteFinal ? 'positif' : 'negatif', 'canaux=' + ctx.outils.map(function (o) { return o.outil; }).join(',')));
      }
    }
  ];
  function executerHead(id, ctx, options) {
    for (var i = 0; i < NOEUDS.length; i++) if (NOEUDS[i].id === id) return NOEUDS[i].headThinker(ctx, options);
    return null;
  }
  function preparer(options) {
    var o = options || {};
    var texte = String(o.texte == null ? '' : o.texte);
    var ctx = {
      id: o.id || ('merkaba-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7)),
      texte: texte, bot: o.bot || null, etat: o.etat || {},
      messages: (o.messages || []).slice(), journal: [], branches: {}, typage: []
    };
    executerHead('N1-BLM-PLM', ctx, o);
    executerHead('A-BLM-LLM', ctx, o);
    return ctx;
  }
  function apresGeneration(ctx, sortieBrute, options) {
    var contexte = ctx || preparer(options || {});
    var o = options || {};
    contexte.brut = String(sortieBrute == null ? '' : sortieBrute);
    executerHead('N2-BLLM-LLM', contexte, { sortieBrute: contexte.brut, source: o.source || 'generation' });
    executerHead('B-LLM-SUPERBOTS', contexte, o);
    executerHead('N3-SUPERBOTS', contexte, o);
    executerHead('N4-ORCHESTRATEUR-FINAL', contexte, o);
    return {
      texte: contexte.texteFinal || '',
      brut: contexte.brut,
      rapport: contexte.parse || { texte: contexte.brut, suppressions: [] },
      routage: contexte.routage || {},
      outils: contexte.outils || [],
      journal: contexte.journal,
      branches: contexte.branches,
      contexte: contexte
    };
  }
  function executer(options) {
    var o = options || {}, ctx = preparer(o);
    return Promise.resolve(o.generer ? o.generer(ctx) : '').then(function (brut) { return apresGeneration(ctx, brut, o); });
  }
  var api = {
    NOEUDS: NOEUDS, branche: branche, executerHead: executerHead,
    preparer: preparer, apresGeneration: apresGeneration, executer: executer
  };
  global.ViaMerkaba = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
