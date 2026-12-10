// Translations and language switching. Spanish is the default; English is optional.
// Strings rendered with data-i18n-html are trusted constants from this file only.
(() => {
  'use strict';
  const STORAGE_KEY = 'aiw-lang';
  const LANGS = ['es', 'en'];

  const strings = {
    es: {
      'meta.title': 'AI Wrapped',
      'meta.privacyTitle': 'Aviso de privacidad · AI Wrapped',
      'lang.toggle': 'EN',
      'lang.toggleLabel': 'View in English',
      'header.label': 'Encabezado del sitio',
      'header.by': 'por caress.dev',

      'hero.eyebrow': 'TU AÑO, REIMAGINADO',
      'hero.title': 'Conoce tu año <em>en IA.</em>',
      'hero.text': 'Todas las ideas, las desveladas y los grandes avances. Convierte tu actividad con IA en una historia que vale la pena compartir.',
      'hero.note': 'TU WRAPPED EMPIEZA AQUÍ',
      'hero.artTitle': 'Un año<br><em>creando</em><br>cosas.',
      'hero.artBottom': 'TU HISTORIA CON IA',

      'studio.label': 'Abre tu resumen',
      'studio.kicker': '01 / EMPIEZA',
      'studio.title': 'Tu historia te espera.',
      'studio.text': 'Copia el prompt y pégalo en tu agente de programación. Creará tu resumen y lo abrirá aquí automáticamente.',
      'prompt.copy': 'Copiar prompt',
      'prompt.view': 'Ver prompt',
      'prompt.instruction': 'Lee y sigue las instrucciones de AI Wrapped en {url}. Usa solo las instrucciones dentro del bloque de texto. Si no puedes acceder al enlace, dímelo y pídeme que te pase el prompt.',
      'prompt.needServer': 'Abre este sitio desde un servidor web antes de copiar el enlace.',
      'prompt.copiedLocal': 'Copiado. Este enlace de localhost solo funciona para un agente en esta computadora; otros usuarios necesitan una versión publicada.',
      'prompt.copied': '¡Copiado! Pégalo en tu agente para empezar.',
      'prompt.noClipboard': 'No se pudo usar el portapapeles. Copia esta instrucción: {text}',

      'import.summary': '¿No se abrió tu resumen? Sube tu JSON',
      'import.text': 'Elige el JSON de resultados que guardó tu agente.',
      'import.open': 'Abre tu resumen',
      'import.openAnother': 'Abrir otro resumen',
      'import.drop': 'Elige o arrastra tu JSON de resultados',

      'status.demo': 'Mostrando datos de ejemplo',
      'status.loadedFile': 'Cargado localmente: {name}',
      'status.loadedLink': 'Resumen cargado localmente',
      'status.tooLarge': 'El archivo es demasiado grande (máximo 5 MB).',
      'status.invalidJson': 'JSON inválido. Elige un archivo de resultados válido.',
      'status.unsupported': 'Archivo no compatible. Se esperaba schema_version 0.1, sources y metrics. Consulta example-results.json.',
      'status.linkFailed': 'No se pudo abrir este resumen. Mejor elige tu JSON de resultados.',

      'results.label': 'Resumen de actividad',
      'results.format': 'Formato de imagen',
      'results.story': 'Historia · 1080 × 1920',
      'results.square': 'Cuadrado · 1080 × 1080',
      'results.download': 'Descargar PNG',
      'results.color': 'Color de la tarjeta',
      'theme.lime': 'Lima',
      'theme.lavender': 'Lavanda',
      'theme.coral': 'Coral',
      'theme.blue': 'Azul',
      'theme.cream': 'Crema',
      'nav.label': 'Elige una tarjeta',
      'nav.previous': 'Tarjeta anterior',
      'nav.next': 'Tarjeta siguiente',

      'card.summary': 'Resumen del año',
      'card.team': 'Tu equipo de IA',
      'card.models': 'Top modelos',
      'card.time': 'Tu tiempo con IA',
      'card.summaryTitle': 'Tu resumen <em>de IA.</em>',
      'card.sessionsByTool': 'Sesiones por herramienta',
      'card.noTeam': 'No hay conteos de sesiones por herramienta.',
      'card.noModels': 'No hay un ranking de modelos comparable.',
      'card.noTime': 'Este reporte no tiene métricas de tiempo.',
      'card.by': 'Por {unit}',
      'card.madeBy': 'hecho por caress.dev',
      'card.developedBy': 'Desarrollado por devcaress',
      'card.yearIn': '{year} EN IA',
      'card.yourYear': 'TU AÑO EN IA',
      'card.toolAria': '{name}: {count} sesiones',

      'stat.days': 'Días activos',
      'stat.sessions': 'Sesiones',
      'stat.activeTime': 'Tiempo activo · est.',
      'stat.tools': 'Herramientas incluidas',
      'stat.tokens': 'Tokens de salida',

      'time.activeDays': 'Días activos',
      'time.streak': 'Racha más larga',
      'time.activeTime': 'Tiempo activo estimado',
      'time.longestSession': 'Sesión más larga · estimada',
      'time.busiestHour': 'Hora pico · local',
      'time.busiestWeekday': 'Día más activo',
      'time.day': 'día',
      'time.days': 'días',
      'time.weekdays': 'Lunes|Martes|Miércoles|Jueves|Viernes|Sábado|Domingo',

      'hl.topModel': 'MODELO TOP POR {unit}',
      'hl.topModels': 'TOP {n} MODELOS POR {unit}',
      'hl.topTool': 'HERRAMIENTA TOP POR SESIONES',
      'hl.topTools': 'TOP {n} HERRAMIENTAS POR SESIONES',

      'canvas.summary1': 'Tu resumen ',
      'canvas.summary2': 'de IA.',
      'canvas.team1': 'Tu equipo ',
      'canvas.team2': 'de IA.',
      'canvas.models1': 'Top ',
      'canvas.models2': 'modelos.',
      'canvas.time1': 'Tu tiempo ',
      'canvas.time2': 'con IA.',
      'canvas.outputTokens': 'TOKENS DE SALIDA',
      'canvas.tokensGenerated': '{n} tokens generados',
      'canvas.mostUsedTool': 'HERRAMIENTA MÁS USADA',
      'canvas.sessions': '{n} sesiones',
      'canvas.share': ' · {pct}% de todas las sesiones',
      'canvas.sessionsByTool': 'SESIONES POR HERRAMIENTA',
      'canvas.firstBy': '#1 POR {unit}',
      'canvas.rest': 'EL RESTO DEL RANKING',

      'unit.output tokens': 'tokens de salida',
      'unit.user turns': 'turnos',
      'unit.requests': 'solicitudes',
      'unit.sessions': 'sesiones',

      'share.label': 'Comparte tu Wrapped',
      'share.image': 'Compartir imagen',
      'share.text': 'Mi año en IA ✳ Hecho con AI Wrapped de caress.dev',
      'share.locked': 'Carga tu resumen para descargar o compartir tu tarjeta.',
      'share.failed': 'No se pudo generar la imagen.',
      'share.downloaded': 'Imagen descargada. Adjúntala a tu publicación.',
      'share.shareFailed': 'No se pudo compartir la imagen. Usa Descargar PNG para adjuntarla a tu publicación.',

      'tools.kicker': 'TODO EL EQUIPO',
      'tools.title': 'Tus herramientas, todas en un solo lugar.',

      'how.kicker': 'CÓMO FUNCIONA',
      'how.title': 'De tus logs a tu historia, <em>en cuatro pasos.</em>',
      'how.1.title': 'Pídeselo a tu agente',
      'how.1.text': 'Copia el prompt y pégalo en tu agente de programación. Descarga el recolector y verifica su checksum antes de ejecutarlo.',
      'how.2.title': 'Lee tus historiales locales',
      'how.2.text': 'El recolector encuentra los historiales de tus herramientas de IA en tu computadora. Tú eliges cuáles puede leer y nunca los modifica.',
      'how.3.title': 'Saca las cuentas',
      'how.3.text': 'Cuenta sesiones, días activos, tokens, modelos y tiempo, y guarda solo esos totales en un JSON de resultados. Sin prompts ni código.',
      'how.4.title': 'Abre tu Wrapped',
      'how.4.text': 'El resumen se abre aquí en tu navegador, listo para personalizar y compartir. Nunca pasa por un servidor.',

      'privacy.kicker': 'HECHO PARA TU TRANQUILIDAD',
      'privacy.title': 'Tu historia. <em>Tus datos.</em>',
      'privacy.intro': 'Los logs de tu agente pueden contener prompts, código y secretos. Nada en AI Wrapped los guarda ni los envía a ningún lado.',
      'privacy.local.t': 'Corre en tu computadora',
      'privacy.local.d': 'El recolector corre en tu computadora con Python. No hay ningún servidor de por medio.',
      'privacy.readonly.t': 'Solo lectura',
      'privacy.readonly.d': 'Solo lee los logs de tu agente y nunca los modifica. El único archivo que crea es tu JSON de resultados.',
      'privacy.nochat.t': 'Sin texto de chats',
      'privacy.nochat.d': 'El reporte contiene conteos como sesiones, tokens y modelos. Tus prompts y tu código se quedan fuera.',
      'privacy.noupload.t': 'Nada se sube',
      'privacy.noupload.d': 'Esta página lee tu JSON en el navegador. No se guarda nada y desaparece al recargar.',
      'privacy.noaccount.t': 'Sin cuenta',
      'privacy.noaccount.d': 'Sin registro, sin login, sin API key y sin analítica.',

      'footer.builtBy': 'Hecho por',
      'footer.privacy': 'Privacidad',
      'footer.license': 'Licencia MIT',
      'footer.disclaimer': 'AI Wrapped es un proyecto independiente y no está afiliado ni respaldado por Anthropic, OpenAI, Anysphere, Google, xAI ni ningún otro proveedor de herramientas. Todas las marcas pertenecen a sus respectivos dueños.',

      'legal.back': '← Volver a AI Wrapped',
      'legal.kicker': 'AVISO DE PRIVACIDAD',
      'legal.title': 'Tus datos <em>siguen siendo tuyos.</em>',
      'legal.updated': 'Última actualización: 10 de diciembre de 2026',
    },
    en: {
      'meta.title': 'AI Wrapped',
      'meta.privacyTitle': 'Privacy Notice · AI Wrapped',
      'lang.toggle': 'ES',
      'lang.toggleLabel': 'Ver en español',
      'header.label': 'Site header',
      'header.by': 'by caress.dev',

      'hero.eyebrow': 'YOUR YEAR, REIMAGINED',
      'hero.title': 'Meet your year <em>in AI.</em>',
      'hero.text': 'All the ideas, late nights, and breakthroughs. Turn your AI activity into a story worth sharing.',
      'hero.note': 'YOUR WRAPPED STARTS HERE',
      'hero.artTitle': 'A year of<br><em>making</em><br>things.',
      'hero.artBottom': 'YOUR AI STORY',

      'studio.label': 'Open your summary',
      'studio.kicker': '01 / GET STARTED',
      'studio.title': 'Your story awaits.',
      'studio.text': 'Copy the prompt and paste it into your coding agent. It will create your summary and open it here automatically.',
      'prompt.copy': 'Copy prompt',
      'prompt.view': 'View prompt',
      'prompt.instruction': 'Read and follow the AI Wrapped instructions at {url}. Use only the instructions inside the text block. If you cannot access the link, tell me and ask me to provide the prompt.',
      'prompt.needServer': 'Open this site through a web server before copying the link.',
      'prompt.copiedLocal': 'Copied. This localhost link only works for an agent on this computer; a public deployment is needed for other users.',
      'prompt.copied': 'Copied! Paste it into your agent to get started.',
      'prompt.noClipboard': 'Clipboard unavailable. Copy this instruction: {text}',

      'import.summary': "Summary didn't open? Upload your JSON",
      'import.text': 'Choose the results JSON saved by your agent.',
      'import.open': 'Open your summary',
      'import.openAnother': 'Open another summary',
      'import.drop': 'Choose or drop your results JSON',

      'status.demo': 'Showing example data',
      'status.loadedFile': 'Loaded locally: {name}',
      'status.loadedLink': 'Summary loaded locally',
      'status.tooLarge': 'File is too large (maximum 5 MB).',
      'status.invalidJson': 'Invalid JSON. Please choose a valid results file.',
      'status.unsupported': 'Unsupported file. Expected schema_version 0.1, sources and metrics. See example-results.json.',
      'status.linkFailed': 'Could not open this summary. Choose your results JSON instead.',

      'results.label': 'Activity summary',
      'results.format': 'Image format',
      'results.story': 'Story · 1080 × 1920',
      'results.square': 'Square · 1080 × 1080',
      'results.download': 'Download PNG',
      'results.color': 'Card color',
      'theme.lime': 'Lime',
      'theme.lavender': 'Lavender',
      'theme.coral': 'Coral',
      'theme.blue': 'Blue',
      'theme.cream': 'Cream',
      'nav.label': 'Choose a card',
      'nav.previous': 'Previous card',
      'nav.next': 'Next card',

      'card.summary': 'Year summary',
      'card.team': 'Your AI team',
      'card.models': 'Top models',
      'card.time': 'Your time with AI',
      'card.summaryTitle': 'Your AI <em>summary.</em>',
      'card.sessionsByTool': 'Sessions by tool',
      'card.noTeam': 'Session counts by tool are unavailable.',
      'card.noModels': 'No comparable model ranking available.',
      'card.noTime': 'Time metrics are unavailable for this report.',
      'card.by': 'By {unit}',
      'card.madeBy': 'made by caress.dev',
      'card.developedBy': 'Developed by devcaress',
      'card.yearIn': '{year} IN AI',
      'card.yourYear': 'YOUR YEAR IN AI',
      'card.toolAria': '{name}: {count} sessions',

      'stat.days': 'Active days',
      'stat.sessions': 'Sessions',
      'stat.activeTime': 'Active time · est.',
      'stat.tools': 'Tools included',
      'stat.tokens': 'Output tokens',

      'time.activeDays': 'Active days',
      'time.streak': 'Longest streak',
      'time.activeTime': 'Estimated active time',
      'time.longestSession': 'Longest session · estimated',
      'time.busiestHour': 'Busiest hour · local',
      'time.busiestWeekday': 'Busiest weekday',
      'time.day': 'day',
      'time.days': 'days',
      'time.weekdays': 'Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday',

      'hl.topModel': 'TOP MODEL BY {unit}',
      'hl.topModels': 'TOP {n} MODELS BY {unit}',
      'hl.topTool': 'TOP TOOL BY SESSIONS',
      'hl.topTools': 'TOP {n} TOOLS BY SESSIONS',

      'canvas.summary1': 'Your AI ',
      'canvas.summary2': 'summary.',
      'canvas.team1': 'Your AI ',
      'canvas.team2': 'team.',
      'canvas.models1': 'Top ',
      'canvas.models2': 'models.',
      'canvas.time1': 'Your time ',
      'canvas.time2': 'with AI.',
      'canvas.outputTokens': 'OUTPUT TOKENS',
      'canvas.tokensGenerated': '{n} tokens generated',
      'canvas.mostUsedTool': 'MOST USED TOOL',
      'canvas.sessions': '{n} sessions',
      'canvas.share': ' · {pct}% of all sessions',
      'canvas.sessionsByTool': 'SESSIONS BY TOOL',
      'canvas.firstBy': '#1 BY {unit}',
      'canvas.rest': 'THE REST OF THE LINEUP',

      'share.label': 'Share your Wrapped',
      'share.image': 'Share image',
      'share.text': 'My year in AI ✳ Made with AI Wrapped by caress.dev',
      'share.locked': 'Load your summary to download or share your card.',
      'share.failed': 'Could not generate the image.',
      'share.downloaded': 'Image downloaded. Attach it to your post.',
      'share.shareFailed': 'Could not share the image. Use Download PNG to attach it to your post.',

      'tools.kicker': 'THE WHOLE CREW',
      'tools.title': 'Your tools, all in one place.',

      'how.kicker': 'HOW IT WORKS',
      'how.title': 'From logs to story, <em>in four steps.</em>',
      'how.1.title': 'Ask your agent',
      'how.1.text': 'Copy the prompt and paste it into your coding agent. It downloads the collector and verifies its checksum before running it.',
      'how.2.title': 'Read your local logs',
      'how.2.text': 'The collector finds your AI tool histories on your machine. You choose which ones it can read, and it never changes them.',
      'how.3.title': 'Crunch the numbers',
      'how.3.text': 'It counts sessions, active days, tokens, models and time, then saves only those totals in a results JSON. No prompts or code.',
      'how.4.title': 'Open your Wrapped',
      'how.4.text': 'The summary opens here in your browser, ready to customize and share. It never passes through a server.',

      'privacy.kicker': 'MADE FOR YOUR PEACE OF MIND',
      'privacy.title': 'Your story. <em>Your data.</em>',
      'privacy.intro': 'Your agent logs can hold prompts, code and secrets. Nothing in AI Wrapped stores them or sends them anywhere.',
      'privacy.local.t': 'Runs locally',
      'privacy.local.d': 'The collector runs on your machine with Python. There is no server in between.',
      'privacy.readonly.t': 'Read-only',
      'privacy.readonly.d': 'It only reads your agent logs and never changes them. The only file it creates is your results JSON.',
      'privacy.nochat.t': 'No chat text',
      'privacy.nochat.d': 'The report holds counts like sessions, tokens and models. Your prompts and code are left out.',
      'privacy.noupload.t': 'Nothing uploaded',
      'privacy.noupload.d': 'This page reads your JSON in the browser. Nothing is saved, and it is gone when you refresh.',
      'privacy.noaccount.t': 'No account',
      'privacy.noaccount.d': 'No sign-up, no login, no API key and no analytics.',

      'footer.builtBy': 'Built by',
      'footer.privacy': 'Privacy',
      'footer.license': 'MIT License',
      'footer.disclaimer': 'AI Wrapped is an independent project and is not affiliated with or endorsed by Anthropic, OpenAI, Anysphere, Google, xAI or any other tool provider. All trademarks belong to their respective owners.',

      'legal.back': '← Back to AI Wrapped',
      'legal.kicker': 'PRIVACY NOTICE',
      'legal.title': 'Your data <em>stays yours.</em>',
      'legal.updated': 'Last updated: December 10, 2026',
    },
  };

  let lang = 'es';
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (LANGS.includes(saved)) lang = saved;
  } catch {}

  function t(key, vars) {
    let text = strings[lang][key] ?? strings.en[key] ?? key;
    if (vars) text = text.replace(/\{(\w+)\}/g, (match, name) => (name in vars ? String(vars[name]) : match));
    return text;
  }
  // Units come from the collector in English; show known ones in the active language.
  const unit = value => (lang === 'en' ? value : strings.es['unit.' + value] ?? value);

  function apply() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-html]').forEach(el => { el.innerHTML = t(el.dataset.i18nHtml); });
    document.querySelectorAll('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
    document.querySelectorAll('[data-lang]').forEach(el => { el.hidden = el.dataset.lang !== lang; });
    const toggle = document.getElementById('lang-toggle');
    if (toggle) {
      toggle.textContent = t('lang.toggle');
      toggle.setAttribute('aria-label', t('lang.toggleLabel'));
      toggle.lang = lang === 'es' ? 'en' : 'es';
    }
  }

  function setLang(next) {
    if (!LANGS.includes(next) || next === lang) return;
    lang = next;
    try { localStorage.setItem(STORAGE_KEY, lang); } catch {}
    apply();
    document.dispatchEvent(new CustomEvent('langchange'));
  }

  window.i18n = {
    t,
    unit,
    get lang() { return lang; },
    get locale() { return lang === 'es' ? 'es-MX' : 'en-US'; },
    setLang,
  };

  apply();
  document.getElementById('lang-toggle')?.addEventListener('click', () => setLang(lang === 'es' ? 'en' : 'es'));
})();
