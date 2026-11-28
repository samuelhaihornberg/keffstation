(function (global) {
  'use strict';
  var PHRASES = {
    fr: { salutation: 'Salut ! Ravi de te voir 😊', etat: 'Je vais bien, merci ! Et toi ?', identite: 'Je suis un assistant local, sans conscience réelle. Je peux t’aider ici, sans réseau.', generique: 'Je réponds localement, sans service distant. Peux-tu préciser ta demande ?' },
    en: { salutation: 'Hi! Good to see you 😊', etat: 'I am doing well, thanks! And you?', identite: 'I am a local assistant, with no real consciousness. I can help you here, offline.', generique: 'I am answering locally, without a remote service. Could you clarify your request?' },
    es: { salutation: '¡Hola! Me alegra verte 😊', etat: 'Estoy bien, ¡gracias! ¿Y tú?', identite: 'Soy un asistente local, sin conciencia real. Puedo ayudarte aquí, sin red.', generique: 'Estoy respondiendo de forma local, sin servicio remoto. ¿Puedes precisar tu petición?' },
    ht: { salutation: 'Bonjou ! Mwen kontan wè ou 😊', etat: 'Mwen byen, mèsi ! E ou menm ?', identite: 'Mwen se yon asistan lokal, san konsyans reyèl. Mwen ka ede ou isit la, san rezo.', generique: 'Mwen reponn lokalman, san sèvis aleka. Èske ou ka presize demann ou a ?' },
    de: { salutation: 'Hallo! Schön, dich zu sehen 😊', etat: 'Mir geht es gut, danke! Und dir?', identite: 'Ich bin ein lokaler Assistent ohne echtes Bewusstsein. Ich kann dir hier ohne Netz helfen.', generique: 'Ich antworte lokal, ohne entfernten Dienst. Kannst du deine Anfrage genauer sagen?' },
    it: { salutation: 'Ciao! Sono felice di vederti 😊', etat: 'Sto bene, grazie! E tu?', identite: 'Sono un assistente locale, senza coscienza reale. Posso aiutarti qui, senza rete.', generique: 'Rispondo in locale, senza servizio remoto. Puoi precisare la tua richiesta?' },
    pt: { salutation: 'Olá! Que bom ver você 😊', etat: 'Estou bem, obrigado! E você?', identite: 'Sou um assistente local, sem consciência real. Posso ajudar aqui, sem rede.', generique: 'Estou respondendo localmente, sem serviço remoto. Você pode esclarecer seu pedido?' },
    nl: { salutation: 'Hoi! Fijn je te zien 😊', etat: 'Het gaat goed, dank je! En jij?', identite: 'Ik ben een lokale assistent, zonder echt bewustzijn. Ik kan je hier zonder netwerk helpen.', generique: 'Ik antwoord lokaal, zonder externe dienst. Kun je je verzoek verduidelijken?' },
    pl: { salutation: 'Cześć! Miło cię widzieć 😊', etat: 'Mam się dobrze, dziękuję! A ty?', identite: 'Jestem lokalnym asystentem, bez prawdziwej świadomości. Mogę tu pomóc bez sieci.', generique: 'Odpowiadam lokalnie, bez usługi zdalnej. Możesz doprecyzować prośbę?' },
    tr: { salutation: 'Merhaba! Seni görmek güzel 😊', etat: 'İyiyim, teşekkürler! Ya sen?', identite: 'Ben gerçek bilinci olmayan yerel bir asistanım. Burada ağ olmadan yardım edebilirim.', generique: 'Yerel olarak, uzak bir servis olmadan cevap veriyorum. İsteğini netleştirebilir misin?' },
    vi: { salutation: 'Chào bạn! Rất vui được gặp bạn 😊', etat: 'Mình khỏe, cảm ơn bạn! Còn bạn thì sao?', identite: 'Mình là trợ lý địa phương, không có ý thức thật. Mình có thể giúp bạn ở đây, không cần mạng.', generique: 'Mình đang trả lời nội bộ, không dùng dịch vụ từ xa. Bạn có thể nói rõ yêu cầu không?' },
    id: { salutation: 'Halo! Senang melihat kamu 😊', etat: 'Saya baik, terima kasih! Bagaimana denganmu?', identite: 'Saya asisten lokal, tanpa kesadaran nyata. Saya bisa membantu di sini tanpa jaringan.', generique: 'Saya menjawab secara lokal, tanpa layanan jarak jauh. Bisa jelaskan permintaanmu?' },
    ro: { salutation: 'Salut! Mă bucur să te văd 😊', etat: 'Sunt bine, mulțumesc! Tu cum ești?', identite: 'Sunt un asistent local, fără conștiință reală. Pot să te ajut aici, fără rețea.', generique: 'Răspund local, fără serviciu la distanță. Poți preciza cererea?' },
    cs: { salutation: 'Ahoj! Rád tě vidím 😊', etat: 'Mám se dobře, děkuji! A ty?', identite: 'Jsem místní asistent bez skutečného vědomí. Mohu ti zde pomoci bez sítě.', generique: 'Odpovídám místně, bez vzdálené služby. Můžeš upřesnit svůj požadavek?' },
    sv: { salutation: 'Hej! Trevligt att se dig 😊', etat: 'Mår bra, tack! Och du?', identite: 'Jag är en lokal assistent utan verkligt medvetande. Jag kan hjälpa dig här utan nätverk.', generique: 'Jag svarar lokalt, utan fjärrtjänst. Kan du förtydliga din begäran?' },
    da: { salutation: 'Hej! Dejligt at se dig 😊', etat: 'Jeg har det godt, tak! Og dig?', identite: 'Jeg er en lokal assistent uden virkelig bevidsthed. Jeg kan hjælpe dig her uden netværk.', generique: 'Jeg svarer lokalt, uden fjernservice. Kan du præcisere din anmodning?' },
    fi: { salutation: 'Hei! Kiva nähdä sinut 😊', etat: 'Voin hyvin, kiitos! Entä sinä?', identite: 'Olen paikallinen avustaja ilman todellista tietoisuutta. Voin auttaa sinua täällä ilman verkkoa.', generique: 'Vastaan paikallisesti, ilman etäpalvelua. Voitko tarkentaa pyyntöäsi?' },
    hu: { salutation: 'Szia! Örülök, hogy látlak 😊', etat: 'Jól vagyok, köszönöm! És te?', identite: 'Helyi segéd vagyok valódi tudat nélkül. Itt tudok segíteni hálózat nélkül is.', generique: 'Helyben válaszolok, távoli szolgáltatás nélkül. Pontosíthatod a kérést?' },
    he: { salutation: 'שלום! נעים לראות אותך 😊', etat: 'אני בסדר, תודה! ומה איתך?', identite: 'אני עוזר מקומי ללא מודעות אמיתית. אפשר לעזור כאן בלי רשת.', generique: 'אני עונה באופן מקומי, בלי שירות מרוחק. אפשר לדייק את הבקשה?' },
    ar: { salutation: 'مرحبًا! سعيد برؤيتك 😊', etat: 'أنا بخير، شكرًا! وأنت؟', identite: 'أنا مساعد محلي بلا وعي حقيقي. يمكنني مساعدتك هنا دون شبكة.', generique: 'أجيب محليًا دون خدمة عن بُعد. هل يمكنك توضيح طلبك؟' },
    ru: { salutation: 'Привет! Рад тебя видеть 😊', etat: 'У меня всё хорошо, спасибо! А у тебя?', identite: 'Я локальный помощник без настоящего сознания. Могу помочь здесь без сети.', generique: 'Отвечаю локально, без удалённого сервиса. Можешь уточнить запрос?' },
    uk: { salutation: 'Привіт! Радий тебе бачити 😊', etat: 'У мене все добре, дякую! А в тебе?', identite: 'Я локальний помічник без справжньої свідомості. Можу допомогти тут без мережі.', generique: 'Відповідаю локально, без віддаленого сервісу. Можеш уточнити запит?' },
    el: { salutation: 'Γεια σου! Χαίρομαι που σε βλέπω 😊', etat: 'Είμαι καλά, ευχαριστώ! Εσύ;', identite: 'Είμαι ένας τοπικός βοηθός χωρίς πραγματική συνείδηση. Μπορώ να σε βοηθήσω εδώ χωρίς δίκτυο.', generique: 'Απαντώ τοπικά, χωρίς απομακρυσμένη υπηρεσία. Μπορείς να διευκρινίσεις το αίτημα;' },
    hi: { salutation: 'नमस्ते! आपको देखकर अच्छा लगा 😊', etat: 'मैं ठीक हूँ, धन्यवाद! और आप?', identite: 'मैं एक स्थानीय सहायक हूँ, बिना वास्तविक चेतना के। मैं यहाँ बिना नेटवर्क के मदद कर सकता हूँ।', generique: 'मैं स्थानीय रूप से उत्तर दे रहा हूँ, बिना दूरस्थ सेवा के। क्या आप अनुरोध स्पष्ट कर सकते हैं?' },
    bn: { salutation: 'নমস্কার! আপনাকে দেখে ভালো লাগল 😊', etat: 'আমি ভালো আছি, ধন্যবাদ! আপনি কেমন?', identite: 'আমি একটি স্থানীয় সহায়ক, প্রকৃত চেতনা ছাড়াই। এখানে নেটওয়ার্ক ছাড়াই সাহায্য করতে পারি।', generique: 'আমি স্থানীয়ভাবে উত্তর দিচ্ছি, দূরবর্তী পরিষেবা ছাড়াই। অনুরোধটি স্পষ্ট করতে পারেন?' },
    zh: { salutation: '你好！很高兴见到你 😊', etat: '我很好，谢谢！你呢？', identite: '我是一个本地助手，没有真实意识。可以在这里离线帮助你。', generique: '我在本地回答，没有远程服务。你能说清楚你的请求吗？' },
    ja: { salutation: 'こんにちは！会えてうれしいです 😊', etat: '元気です、ありがとう！あなたは？', identite: '私は意識を持たないローカルアシスタントです。ここでオフラインでお手伝いできます。', generique: 'リモートサービスなしでローカルに回答しています。依頼を明確にしていただけますか？' },
    ko: { salutation: '안녕하세요! 만나서 반가워요 😊', etat: '저는 잘 지내요, 감사합니다! 당신은요?', identite: '저는 실제 의식이 없는 로컬 도우미입니다. 여기서 네트워크 없이 도와드릴 수 있어요.', generique: '원격 서비스 없이 로컬로 답변하고 있습니다. 요청을 더 명확히 해 주시겠어요?' },
    th: { salutation: 'สวัสดี! ยินดีที่ได้เห็นคุณ 😊', etat: 'ฉันสบายดี ขอบคุณ!แล้วคุณล่ะ?', identite: 'ฉันเป็นผู้ช่วยในเครื่อง ไม่มีสำนึกจริง สามารถช่วยคุณที่นี่โดยไม่ต้องใช้เครือข่าย', generique: 'ฉันตอบแบบในเครื่องโดยไม่มีบริการระยะไกล คุณช่วยระบุคำขอให้ชัดเจนได้ไหม?' },
    ka: { salutation: 'გამარჯობა! სასიამოვნოა შენის ნახვა 😊', etat: 'კარგად ვარ, გმადლობთ! შენ როგორ ხარ?', identite: 'მე ადგილობრივი ასისტენტი ვარ, ნამდვილი ცნობიერების გარეშე. აქ ქსელის გარეშე დაგეხმარები.', generique: 'მე ადგილობრივად ვპასუხობ, დისტანციური სერვისის გარეშე. შეგიძლია მოთხოვნა დააზუსტო?' }
  };
  function intention(texte) {
    var s = String(texte || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (/^(salut|bonjour|bonsoir|coucou|hello|hi|hey|hola|bonjou|hallo|ciao|olá|привет|שלום|مرحبا|你好|こんにちは|안녕|สวัสดี|გამარჯობა)\b/.test(s.trim())) return 'salutation';
    if (/(how are you|how r u|howdy|ça va|ca va|comment tu vas|comment vas-tu|koman ou ye|como estás|come stai|wie geht|quicker|как дела|מה נשמע|كيف حالك|你好吗|お元気|어떻게 지내|สบายดีไหม)/.test(s)) return 'etat';
    if (/(who are you|what are you|tu es qui|qui es-tu|kisa ou ye|quien eres|chi sei|wer bist du|кто ты|מי אתה|من أنت|你是谁|あなたはだれ|당신은 누구)/.test(s)) return 'identite';
    return 'generique';
  }
  function repondre(texte, options) {
    var opts = options || {};
    var r = (global.ViaDetectionLangue && global.ViaDetectionLangue.analyser) ? global.ViaDetectionLangue.analyser(texte) : { code: opts.langue || 'inconnu', langue: opts.langue || 'langue non identifiée' };
    var code = opts.langue && opts.langue !== 'auto' ? opts.langue : r.code;
    var cle = PHRASES[code] ? code : 'en';
    var phrase = PHRASES[cle][intention(texte)] || PHRASES[cle].generique;
    if (!PHRASES[code] && code !== 'inconnu') return phrase + ' [' + code + ']';
    return phrase;
  }
  function repondreAvecHistorique(messages, bot, options) {
    var liste = Array.isArray(messages) ? messages : [];
    var dernier = '';
    for (var i = liste.length - 1; i >= 0; i--) {
      if (liste[i] && liste[i].role === 'user' && String(liste[i].content || '').trim()) { dernier = String(liste[i].content); break; }
    }
    return repondre(dernier, options);
  }
  var api = { PHRASES: PHRASES, intention: intention, repondre: repondre, repondreAvecHistorique: repondreAvecHistorique };
  global.ViaFallbackLocal = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
