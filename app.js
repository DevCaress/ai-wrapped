(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const { t } = window.i18n;
  const unit = value => window.i18n.unit(value);
  const demo = {schema_version:'0.1',period:{start:'2026-01-01',end:'2026-12-10',timezone:'America/Mexico_City'},sources:[{name:'Claude Code',status:'included'},{name:'Codex',status:'included'},{name:'Cursor',status:'included'}],metrics:{longest_streak_days:{value:15},estimated_active_minutes:{value:2520},estimated_longest_session_minutes:{value:95},busiest_hour:{value:16},busiest_weekday:{value:2},active_days:{value:187,unit:'days',method:'distinct local calendar dates'},sessions:{value:326,unit:'sessions',method:'unique session IDs'},claude_code_sessions:{value:120},codex_sessions:{value:74},cursor_sessions:{value:132},output_tokens:{value:245680}},rankings:[{metric:'user_turns',unit:'user turns',comparable:true,coverage:'Claude Code and Cursor; partial year',items:[{model:'Claude Sonnet',value:480},{model:'GPT',value:182},{model:'Gemini',value:91},{model:'Grok',value:64},{model:'DeepSeek',value:30}]}],warnings:['Example data; not your actual activity.']};
  let data = null, theme = 'lime';
  const cards = [
    { type: 'summary', title: 'card.summary' },
    { type: 'team', title: 'card.team' },
    { type: 'models', title: 'card.models' },
    { type: 'time', title: 'card.time' },
  ];
  let cardIndex = 0;
  const colors = {lime:'#d7fb4c',lavender:'#d9c7ff',coral:'#ffb29f',blue:'#a9d9fa',cream:'#f8e5b9'};
  const metric = (name) => {const item=data?.metrics?.[name]; const value=typeof item==='number'?item:item?.value; return typeof value==='number' && Number.isFinite(value) && value>=0 ? value : null;};
  const validRanking = () => Array.isArray(data?.rankings) ? data.rankings.find(r=>r && r.comparable===true && typeof r.unit==='string' && r.unit.trim() && Array.isArray(r.items) && r.items.length && r.items.every(x=>typeof x?.model==='string' && x.model.trim() && x.model.toLowerCase()!=='unknown' && typeof x.value==='number' && Number.isFinite(x.value) && x.value>=0)) : null;
  const includedSources = () => data?.sources.filter(source => source?.status === 'included') ?? [];
  const formatNumber = value => value.toLocaleString(window.i18n.locale);
  const formatCompact = value => value < 1000 ? formatNumber(value)
    : new Intl.NumberFormat(window.i18n.locale, { notation: 'compact', maximumSignificantDigits: 3 }).format(value);
  const duration = value => {
      if (value < 1) return '<1 min';
      const minutes = Math.round(value);
      const hours = Math.floor(minutes / 60);
      return hours ? `${formatNumber(hours)} h ${minutes % 60} min` : `${minutes} min`;
    };
  const activeHours = value => `${formatNumber(Math.round(value / 60))} h`;
  function timeMetrics() {
    const days = value => `${formatNumber(value)} ${value === 1 ? t('time.day') : t('time.days')}`;
    const hour = metric('busiest_hour');
    const weekday = metric('busiest_weekday');
    return [
      [t('time.activeDays'), metric('active_days'), days],
      [t('time.streak'), metric('longest_streak_days'), days],
      [t('time.activeTime'), metric('estimated_active_minutes'), activeHours],
      [t('time.longestSession'), metric('estimated_longest_session_minutes'), duration],
      [t('time.busiestHour'), Number.isInteger(hour) && hour < 24 ? hour : null,
        value => String(value).padStart(2, '0') + ':00'],
      [t('time.busiestWeekday'), Number.isInteger(weekday) && weekday < 7 ? weekday : null,
        value => t('time.weekdays').split('|')[value]],
    ].filter(([, value]) => value !== null).map(([label, value, format]) => [label, format(value)]);
  }
  const rankedTools = sources => {
    const tools = sources.map(source => {
      const name = source.name?.trim?.();
      const key = name?.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
      return { name, sessions: key ? metric(key + '_sessions') : null };
    });
    return tools
      .filter(tool => tool.name && tool.sessions !== null)
      .sort((a, b) => b.sessions - a.sessions);
  };

  function cardContent() {
    const sources = includedSources();
    const ranking = validRanking();
    const models = ranking ? [...ranking.items].sort((a, b) => b.value - a.value).slice(0, 10) : [];
    const topModels = models.slice(0, 5);
    const team = rankedTools(sources).slice(0, 5);
    const total = metric('sessions');
    const highlights = [];
    if (topModels.length) {
      const rankingUnit = unit(ranking.unit).toUpperCase();
      highlights.push({
        id: 'model',
        label: topModels.length === 1 ? t('hl.topModel', { unit: rankingUnit }) : t('hl.topModels', { n: topModels.length, unit: rankingUnit }),
        unit: unit(ranking.unit),
        entries: topModels.map(({ model, value }) => ({ name: model, value, displayValue: formatCompact(value) })),
      });
    }
    if (team.length) {
      highlights.push({
        id: 'tool',
        label: team.length === 1 ? t('hl.topTool') : t('hl.topTools', { n: team.length }),
        unit: unit('sessions'),
        entries: team.map(({ name, sessions }) => ({ name, value: sessions, displayValue: formatNumber(sessions) })),
      });
    }
    const stats = [
      { id: 'days', label: t('stat.days').toUpperCase(), value: metric('active_days') },
      { id: 'sessions', label: t('stat.sessions').toUpperCase(), value: total },
      { id: 'active-time', label: t('stat.activeTime').toUpperCase(), value: metric('estimated_active_minutes') },
      { id: 'tools', label: t('stat.tools').toUpperCase(), value: sources.length || null },
      { id: 'tokens', label: t('stat.tokens').toUpperCase(), value: metric('output_tokens') },
    ].filter(stat => stat.value !== null);
    const footer = 'ai-wrapped.caress.dev';
    return { highlights, stats, team, models, footer, ranking };
  }
  const displayYear = () => {const start=data?.period?.start, end=data?.period?.end; return typeof start==='string' && /^\d{4}/.test(start) && typeof end==='string' && start.slice(0,4)===end.slice(0,4) ? t('card.yearIn',{year:start.slice(0,4)}) : t('card.yourYear');};
  const displayUsername = () => {
    const username = typeof data?.username === 'string' ? data.username.trim() : '';
    return username || 'username';
  };
  const render = () => {
    const { highlights, stats, team, models, footer, ranking } = cardContent();
    const cardType = cards[cardIndex].type;
    $('active-card-name').textContent = t(cards[cardIndex].title);
    const showTeam = cardType === 'team';
    $('summary-middle').hidden = cardType !== 'summary';
    $('team-middle').hidden = !showTeam;
    $('models-middle').hidden = cardType !== 'models';
    $('time-middle').hidden = cardType !== 'time';
    const times = timeMetrics();
    $('time-empty').hidden = times.length > 0;
    $('time-list').replaceChildren(...times.map(([label, value]) => {
      const cell = document.createElement('div');
      const term = document.createElement('dt');
      const detail = document.createElement('dd');
      term.textContent = label;
      detail.textContent = value;
      cell.append(term, detail);
      return cell;
    }));
    $('models-caption').textContent = models.length ? t('card.by', { unit: unit(ranking.unit) }) : t('card.noModels');
    $('models-list').replaceChildren(...models.map(({ model, value }, index) => {
      const row = document.createElement('li');
      const label = document.createElement('strong');
      const count = document.createElement('span');
      label.textContent = `${index + 1}. ${model}`;
      count.textContent = formatCompact(value);
      count.title = `${formatNumber(value)} ${unit(ranking.unit)}`;
      row.append(label, count);
      return row;
    }));
    $('team-empty').hidden = team.length > 0;
    $('team-list').replaceChildren(...team.map(tool => {
      const row = document.createElement('li');
      const label = document.createElement('strong');
      const count = document.createElement('span');
      const bar = document.createElement('progress');
      label.textContent = tool.name;
      count.textContent = formatNumber(tool.sessions);
      bar.max = team[0].sessions || 1;
      bar.value = tool.sessions;
      bar.setAttribute('aria-label', t('card.toolAria', { name: tool.name, count: count.textContent }));
      row.append(label, count, bar);
      return row;
    }));
    $('card-year').textContent = displayYear();
    $('card-username').textContent = displayUsername();
    for (const id of ['model', 'tool']) {
      const highlight = highlights.find(item => item.id === id);
      $(id + '-block').hidden = !highlight;
      if (!highlight) continue;
      $('card-' + id + '-label').textContent = highlight.label;
      $('card-' + id + '-list').replaceChildren(...highlight.entries.map(({ name, value, displayValue }) => {
        const item = document.createElement('li');
        const count = document.createElement('small');
        count.textContent = displayValue;
        count.title = `${formatNumber(value)} ${highlight.unit}`;
        item.append(name, ' ', count);
        return item;
      }));
    }
    for (const id of ['days', 'sessions', 'active-time', 'tools', 'tokens']) {
      const stat = stats.find(item => item.id === id);
      $(id + '-block').hidden = !stat;
      if (stat) {
        const element = $('card-' + id);
        element.textContent = id === 'active-time' ? activeHours(stat.value) : id === 'tokens' ? formatCompact(stat.value) : formatNumber(stat.value);
        if (id === 'tokens') element.title = formatNumber(stat.value);
      }
    }
    $('card-highlights').hidden = !highlights.length;
    $('card-stats').hidden = cardType !== 'summary' || !stats.some(stat => stat.id !== 'tokens');
    $('card-sources').textContent = footer;
    $('preview-card').className=`preview-card ${theme} ${$('format').value==='story'?'story':''}`;
    $('results').hidden = !data;
    const exportLocked = !data || data === demo;
    $('download').disabled = exportLocked;
    $('share-card').disabled = exportLocked;
    if (exportLocked) { $('share-status').textContent = t('share.locked'); $('share-status').dataset.locked = 'true'; }
    else if ($('share-status').dataset.locked) { $('share-status').textContent = ''; delete $('share-status').dataset.locked; }
    drawCard($('card-canvas'));
    $('file-label').textContent = data && data !== demo ? t('import.openAnother') : t('import.open');
  };
  // Status messages are kept as keys so they can be re-translated when the language changes.
  let statusState = null;
  const showStatus = (key, vars, isError = false) => {
    statusState = { key, vars, isError };
    $('status').classList.toggle('error', isError);
    $('status').textContent = t(key, vars);
  };
  const load = (object, key, vars) => {
    if(!object || typeof object!=='object' || Array.isArray(object) || String(object.schema_version)!=='0.1' || !object.metrics || typeof object.metrics!=='object' || Array.isArray(object.metrics) || !Array.isArray(object.sources)) throw Error('status.unsupported');
    data=object; showStatus(key, vars); render();
  };
  async function readFile(file) {if(!file)return; try {if(file.size>5*1024*1024)throw Error('status.tooLarge'); const parsed=JSON.parse(await file.text()); load(parsed,'status.loadedFile',{name:file.name});}catch(error){showStatus(error instanceof SyntaxError?'status.invalidJson':error.message.startsWith('status.')?error.message:'status.invalidJson',null,true);}}
  $('file-input').addEventListener('change',event => {
    const input = event.target;
    readFile(input.files[0]);
    input.value = '';
  });
  const drop=$('dropzone'); ['dragenter','dragover'].forEach(type=>drop.addEventListener(type,e=>{e.preventDefault();drop.classList.add('dragging')})); ['dragleave','drop'].forEach(type=>drop.addEventListener(type,e=>{e.preventDefault();drop.classList.remove('dragging')})); drop.addEventListener('drop',e=>readFile(e.dataTransfer.files[0]));
  document.querySelectorAll('.theme').forEach(b=>b.addEventListener('click',()=>{theme=b.dataset.theme;document.querySelectorAll('.theme').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});render()}));
  $('format').addEventListener('change', render);
  function moveCard(direction) {
    cardIndex = (cardIndex + direction + cards.length) % cards.length;
    render();
  }
  $('previous-card').addEventListener('click', () => moveCard(-1));
  $('next-card').addEventListener('click', () => moveCard(1));
  $('copy-prompt').addEventListener('click',async()=>{const promptUrl=new URL('PROMPT_AI_WRAPPED.md',window.location.href); if(!['https:','http:'].includes(promptUrl.protocol)){$('prompt-status').textContent=t('prompt.needServer');return;} const instruction=t('prompt.instruction',{url:promptUrl.href}); try{await navigator.clipboard.writeText(instruction);$('prompt-status').textContent=promptUrl.hostname==='localhost'||promptUrl.hostname==='127.0.0.1'?t('prompt.copiedLocal'):t('prompt.copied');}catch{$('prompt-status').textContent=t('prompt.noClipboard',{text:instruction});}});
  function drawCard(canvas) {
    const { highlights, stats, team, models, footer, ranking } = cardContent();
    const cardType = cards[cardIndex].type;
    const story = $('format').value === 'story';
    canvas.width = 1080;
    canvas.height = story ? 1920 : 1080;
    const { width, height } = canvas;
    const ctx = canvas.getContext('2d');
    const SANS = '"Helvetica Neue", Helvetica, Arial, sans-serif';
    const SERIF = 'Georgia, "Times New Roman", serif';
    const MONO = '"SF Mono", Menlo, Consolas, "Courier New", monospace';
    const INK = '#16170f';
    const card = colors[theme];
    const pad = story ? 88 : 68;
    const contentWidth = width - pad * 2;
    const k = story ? 1 : 0.72;
    let boost = 1;

    function font(weight, size, family, spacing = 0) {
      ctx.font = `${weight} ${size}px ${family}`;
      if ('letterSpacing' in ctx) ctx.letterSpacing = `${spacing}px`;
    }
    function fit(value, weight, size, family, maxWidth, spacingRatio = 0, min = 14) {
      for (;;) {
        font(weight, size, family, size * spacingRatio);
        if (ctx.measureText(value).width <= maxWidth || size <= min) return size;
        size = Math.max(min, Math.floor(size * 0.94));
      }
    }
    function ellipsize(value, maxWidth) {
      if (ctx.measureText(value).width <= maxWidth) return value;
      let out = value;
      while (out.length > 1 && ctx.measureText(out + '…').width > maxWidth) out = out.slice(0, -1);
      return out.trimEnd() + '…';
    }
    function rect(x, y, w, h, r) {
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, w, h, Math.min(r, h / 2, w / 2));
      else ctx.rect(x, y, w, h);
      ctx.fill();
    }
    function spark(cx, cy, r, lineWidth, color) {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        const a = (Math.PI / 4) * i;
        ctx.beginPath();
        ctx.moveTo(cx - Math.cos(a) * r, cy - Math.sin(a) * r);
        ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        ctx.stroke();
      }
      ctx.restore();
    }
    function hairline(x, y, w) {
      ctx.save();
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = INK;
      ctx.fillRect(x, y, w, 2);
      ctx.restore();
    }

    // Blocks: (w) => ({ h, draw(x, y) }), so layouts can measure before drawing.
    const stack = (blocks, gap) => w => {
      const built = blocks.filter(Boolean).map(b => b(w));
      return {
        h: built.reduce((sum, b) => sum + b.h, 0) + gap * Math.max(0, built.length - 1),
        draw(x, y) { for (const b of built) { b.draw(x, y); y += b.h + gap; } },
      };
    };
    const row = (blocks, gap) => w => {
      const list = blocks.filter(Boolean);
      const colWidth = (w - gap * (list.length - 1)) / list.length;
      const built = list.map(b => b(colWidth));
      return {
        h: Math.max(0, ...built.map(b => b.h)),
        draw(x, y) { built.forEach((b, i) => b.draw(x + i * (colWidth + gap), y)); },
      };
    };
    const title = (lines, size, withSpark) => w => {
      const sparkSpace = withSpark ? size * 0.9 : 0;
      const measure = s => lines.reduce((max, segments) => Math.max(max, segments.reduce((sum, [t, serif]) => {
        font(serif ? 'italic 400' : '800', s, serif ? SERIF : SANS, serif ? -s * 0.02 : -s * 0.05);
        return sum + ctx.measureText(t).width;
      }, 0)), 0);
      while (size > 40 && measure(size) > w - sparkSpace) size = Math.floor(size * 0.95);
      const lineHeight = size * 0.98;
      const h = lineHeight * (lines.length - 1) + size * 0.84;
      return {
        h,
        draw(x, y) {
          ctx.fillStyle = INK;
          lines.forEach((segments, i) => {
            let cx = x;
            for (const [t, serif] of segments) {
              font(serif ? 'italic 400' : '800', size, serif ? SERIF : SANS, serif ? -size * 0.02 : -size * 0.05);
              ctx.fillText(t, cx, y + size * 0.78 + i * lineHeight);
              cx += ctx.measureText(t).width;
            }
          });
          if (withSpark) spark(x + w - size * 0.36, y + size * 0.36, size * 0.3, size * 0.075, INK);
        },
      };
    };
    const label = (value, size = 24 * k, alpha = 0.72) => w => ({
      h: size,
      draw(x, y) {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = INK;
        fit(value, '700', size, MONO, w, 0.12, 12);
        ctx.fillText(value, x, y + size * 0.8);
        ctx.restore();
      },
    });
    const message = value => w => ({
      h: 40 * k,
      draw(x, y) {
        ctx.fillStyle = INK;
        fit(value, '500', 34 * k, SANS, w);
        ctx.fillText(value, x, y + 32 * k);
      },
    });
    const hero = ({ caption, value, sub, size }) => w => {
      const inner = story ? 46 : 34;
      const capSize = 24 * k;
      const subSize = 30 * k;
      const valueSize = fit(value, '800', size, SANS, w - inner * 2, -0.05, 32);
      const h = inner * 2 + capSize + valueSize * 0.92 + (sub ? subSize + 20 * k : 0) + 14 * k;
      return {
        h,
        draw(x, y) {
          ctx.fillStyle = INK;
          rect(x, y, w, h, story ? 40 : 30);
          spark(x + w - inner - capSize * 0.45, y + inner + capSize * 0.42, capSize * 0.48, capSize * 0.14, card);
          ctx.fillStyle = card;
          ctx.save();
          ctx.globalAlpha = 0.78;
          fit(caption, '700', capSize, MONO, w - inner * 2 - capSize * 2, 0.12, 12);
          ctx.fillText(caption, x + inner, y + inner + capSize * 0.8);
          ctx.restore();
          let cy = y + inner + capSize + 14 * k + valueSize * 0.78;
          font('800', valueSize, SANS, -valueSize * 0.05);
          ctx.fillText(value, x + inner, cy);
          if (sub) {
            cy += 20 * k + subSize;
            ctx.save();
            ctx.globalAlpha = 0.78;
            fit(sub, '500', subSize, SANS, w - inner * 2);
            ctx.fillText(sub, x + inner, cy - subSize * 0.15);
            ctx.restore();
          }
        },
      };
    };
    const ranked = ({ caption, entries, nameSize: baseName, rowHeight: baseRow, startRank = 1, max }) => w => {
      const rowHeight = baseRow * boost;
      const nameSize = baseName * Math.min(boost, 1.15);
      const top = max ?? Math.max(...entries.map(e => e.value), 1);
      const head = caption ? 24 * k + 22 * k : 0;
      const barH = Math.max(6, Math.round(nameSize * 0.2));
      return {
        h: head + entries.length * rowHeight - (rowHeight - nameSize - barH - nameSize * 0.42),
        draw(x, y) {
          if (caption) label(caption)(w).draw(x, y);
          entries.forEach(({ name, value, display }, i) => {
            const top0 = y + head + i * rowHeight;
            const base = top0 + nameSize * 0.82;
            const rankText = String(startRank + i).padStart(2, '0');
            ctx.fillStyle = INK;
            ctx.save();
            ctx.globalAlpha = 0.55;
            font('700', Math.max(14, nameSize * 0.52), MONO, 1);
            ctx.fillText(rankText, x, base);
            const rankWidth = ctx.measureText('00').width + nameSize * 0.4;
            ctx.restore();
            font('800', nameSize * 0.78, SANS, -nameSize * 0.02);
            const valueWidth = ctx.measureText(display).width;
            ctx.textAlign = 'right';
            ctx.fillText(display, x + w, base);
            ctx.textAlign = 'left';
            font('700', nameSize, SANS, -nameSize * 0.03);
            ctx.fillText(ellipsize(name, w - rankWidth - valueWidth - 16), x + rankWidth, base);
            const barY = top0 + nameSize + nameSize * 0.42;
            ctx.save();
            ctx.globalAlpha = 0.14;
            rect(x + rankWidth, barY, w - rankWidth, barH, barH / 2);
            ctx.restore();
            rect(x + rankWidth, barY, Math.max(barH, (w - rankWidth) * value / top), barH, barH / 2);
          });
        },
      };
    };
    const tiles = (items, columns, baseTile, baseValue) => w => {
      const tileHeight = baseTile * Math.min(boost, 1.3);
      const valueSize = baseValue * Math.min(boost, 1.12);
      const gap = story ? 22 : 16;
      const colWidth = (w - gap * (columns - 1)) / columns;
      const rows = Math.ceil(items.length / columns);
      const inner = story ? 34 : 24;
      return {
        h: rows * tileHeight + (rows - 1) * gap,
        draw(x, y) {
          items.forEach(([caption, value], i) => {
            const tx = x + (i % columns) * (colWidth + gap);
            const ty = y + Math.floor(i / columns) * (tileHeight + gap);
            ctx.save();
            ctx.fillStyle = '#ffffff';
            ctx.globalAlpha = 0.38;
            rect(tx, ty, colWidth, tileHeight, story ? 30 : 22);
            ctx.restore();
            ctx.fillStyle = INK;
            const size = fit(value, '800', valueSize, SANS, colWidth - inner * 2, -0.05, 24);
            ctx.fillText(value, tx + inner, ty + inner + size * 0.8);
            ctx.save();
            ctx.globalAlpha = 0.7;
            fit(caption.toUpperCase(), '700', 21 * k + 2, MONO, colWidth - inner * 2, 0.1, 11);
            ctx.fillText(caption.toUpperCase(), tx + inner, ty + tileHeight - inner);
            ctx.restore();
          });
        },
      };
    };

    // Background
    ctx.fillStyle = card;
    ctx.fillRect(0, 0, width, height);
    const glow = ctx.createRadialGradient(width * 0.15, 0, 0, width * 0.15, 0, height * 0.75);
    glow.addColorStop(0, 'rgba(255,255,255,0.42)');
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    // Header
    const pillH = story ? 60 : 48;
    const pillSize = story ? 24 : 19;
    font('800', pillSize, MONO, pillSize * 0.14);
    const pillText = 'AI WRAPPED';
    const pillW = ctx.measureText(pillText).width + pillH * 1.55;
    ctx.fillStyle = INK;
    rect(pad, pad, pillW, pillH, pillH / 2);
    spark(pad + pillH * 0.5, pad + pillH / 2, pillH * 0.17, pillH * 0.055, card);
    ctx.fillStyle = card;
    ctx.fillText(pillText, pad + pillH * 0.86, pad + pillH / 2 + pillSize * 0.36);
    ctx.fillStyle = INK;
    font('700', pillSize, MONO, pillSize * 0.12);
    ctx.textAlign = 'right';
    const year = displayYear();
    const headerBaseline = pad + pillH / 2 + pillSize * 0.36;
    ctx.fillText(year, width - pad, headerBaseline);
    ctx.textAlign = 'left';
    const headerGap = story ? 28 : 22;
    const usernameWidth = contentWidth - pillW - ctx.measureText(year).width - 2 * headerGap;
    ctx.fillText(ellipsize(displayUsername(), usernameWidth), pad + pillW + headerGap, headerBaseline);

    // Footer
    const footSize = story ? 22 : 17;
    const footerTop = height - pad - footSize - (story ? 26 : 20);
    hairline(pad, footerTop, contentWidth);
    ctx.fillStyle = INK;
    font('700', footSize, MONO, footSize * 0.08);
    ctx.fillText(t('card.madeBy'), pad, height - pad);
    ctx.textAlign = 'right';
    ctx.fillText(footer, width - pad, height - pad);
    ctx.textAlign = 'left';

    // Content
    const blocks = [];
    const twoLines = (a, b) => story ? title([a, b], 168, true) : title([[...a, ...b]], 92, true);
    if (cardType === 'summary') {
      const tokens = stats.find(stat => stat.id === 'tokens');
      const statTiles = stats.filter(stat => stat.id !== 'tokens').map(({ id, label: caption, value }) =>
        [caption, id === 'active-time' ? activeHours(value) : formatNumber(value)]);
      const tokenHero = tokens && hero({
        caption: t('canvas.outputTokens'), value: formatCompact(tokens.value),
        sub: t('canvas.tokensGenerated', { n: formatNumber(tokens.value) }), size: story ? 190 : 104,
      });
      const lists = highlights.map(({ label: caption, entries }) => ranked({
        caption,
        entries: entries.map(({ name, value, displayValue }) => ({ name, value, display: displayValue })),
        nameSize: story ? (highlights.length > 1 ? 34 : 42) : 25,
        rowHeight: story ? (highlights.length > 1 ? 74 : 86) : 52,
      }));
      blocks.push(twoLines([[t('canvas.summary1')]], [[t('canvas.summary2'), true]]));
      if (story) {
        if (tokenHero) blocks.push(tokenHero);
        if (lists.length) blocks.push(row(lists, 44));
        if (statTiles.length) blocks.push(tiles(statTiles, 2, 172, 74));
      } else {
        const left = stack([tokenHero, statTiles.length && tiles(statTiles, 2, 116, 48)], 16);
        const right = stack(lists, 34);
        const cols = [tokenHero || statTiles.length ? left : null, lists.length ? right : null];
        if (cols.some(Boolean)) blocks.push(row(cols, 40));
      }
    } else if (cardType === 'team') {
      blocks.push(twoLines([[t('canvas.team1')]], [[t('canvas.team2'), true]]));
      if (team.length) {
        const total = metric('sessions');
        const share = total ? t('canvas.share', { pct: Math.round(team[0].sessions / total * 100) }) : '';
        blocks.push(hero({ caption: t('canvas.mostUsedTool'), value: team[0].name,
          sub: t('canvas.sessions', { n: formatNumber(team[0].sessions) }) + share, size: story ? 132 : 76 }));
        blocks.push(ranked({
          caption: t('canvas.sessionsByTool'),
          entries: team.map(({ name, sessions }) => ({ name, value: sessions, display: formatNumber(sessions) })),
          nameSize: story ? 50 : 30, rowHeight: story ? 122 : 62,
        }));
      } else blocks.push(message(t('card.noTeam')));
    } else if (cardType === 'models') {
      blocks.push(twoLines([[t('canvas.models1')]], [[t('canvas.models2'), true]]));
      if (models.length) {
        const [first, ...rest] = models;
        blocks.push(hero({ caption: t('canvas.firstBy', { unit: unit(ranking.unit).toUpperCase() }), value: first.model,
          sub: `${formatNumber(first.value)} ${unit(ranking.unit)}`, size: story ? 132 : 76 }));
        const shown = rest.slice(0, story ? 9 : 4);
        if (shown.length) blocks.push(ranked({
          caption: t('canvas.rest'),
          entries: shown.map(({ model, value }) => ({ name: model, value, display: formatCompact(value) })),
          nameSize: story ? 42 : 28, rowHeight: story ? 96 : 60, startRank: 2, max: first.value,
        }));
      } else blocks.push(message(t('card.noModels')));
    } else {
      blocks.push(twoLines([[t('canvas.time1')]], [[t('canvas.time2'), true]]));
      const times = timeMetrics();
      if (times.length) blocks.push(tiles(times, 2, story ? 236 : 156, story ? 92 : 58));
      else blocks.push(message(t('card.noTime')));
    }

    const top = pad + pillH + (story ? 70 : 44);
    const bottom = footerTop - (story ? 56 : 36);
    const available = bottom - top;
    const minGap = story ? 56 : 34;
    const maxGap = story ? 96 : 52;
    const measure = () => blocks.map(b => b(contentWidth));
    const stackHeight = list => list.reduce((sum, b) => sum + b.h, 0) + maxGap * (list.length - 1);
    // Sparse cards: let rows and tiles grow so the content fills the card evenly.
    while (boost < 1.6) {
      boost += 0.05;
      if (stackHeight(measure()) > available) { boost -= 0.05; break; }
    }
    let built = measure();
    let total = built.reduce((sum, b) => sum + b.h, 0);
    let scale = 1;
    if (total + minGap * (built.length - 1) > available) {
      scale = available / (total + minGap * (built.length - 1));
      built = blocks.map(b => b(contentWidth / scale));
      total = built.reduce((sum, b) => sum + b.h, 0);
    }
    const spare = available / scale - total;
    const gap = built.length > 1 ? Math.min(spare / (built.length - 1), maxGap) : 0;
    let y = (top + Math.max(0, spare - gap * (built.length - 1)) * 0.45 * scale) / scale;
    ctx.save();
    ctx.scale(scale, scale);
    for (const b of built) { b.draw(pad / scale, y); y += b.h + gap; }
    ctx.restore();
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  }

  async function makeCardImage() {
    const cardType = cards[cardIndex].type;
    const format = $('format').value;
    const canvas = $('card-canvas');
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw Error('Could not generate the image.');
    return new File([blob], `ai-wrapped-${cardType === 'summary' ? '' : cardType + '-'}${format}.png`, {type: 'image/png'});
  }

  function downloadImage(file) {
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = file.name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // Anonymous image count on this site's own endpoint. Sends none of the summary.
  function countImage(kind) {
    if (data === demo || window.location.protocol !== 'https:') return;
    fetch('/api/count?e=' + kind, {method: 'POST', cache: 'no-store', keepalive: true, credentials: 'same-origin', referrerPolicy: 'no-referrer'}).catch(() => {});
  }

  $('download').addEventListener('click', async () => {
    if (!data || data === demo) return;
    $('share-status').textContent = '';
    try {
      downloadImage(await makeCardImage());
      countImage('download');
    } catch {
      $('share-status').textContent = t('share.failed');
    }
  });

  $('share-card').addEventListener('click', async () => {
    if (!data || data === demo) return;
    const button = $('share-card');
    const status = $('share-status');
    button.disabled = true;
    status.textContent = '';
    try {
      const file = await makeCardImage();
      const share = {files: [file], title: 'AI Wrapped', text: t('share.text')};
      if (navigator.share && navigator.canShare?.(share)) {
        await navigator.share(share);
        countImage('share');
      } else {
        downloadImage(file);
        countImage('download');
        status.textContent = t('share.downloaded');
      }
    } catch (error) {
      if (error.name !== 'AbortError') status.textContent = t('share.shareFailed');
    } finally {
      button.disabled = data === demo;
    }
  });

  const sitePath = window.location.pathname.replace(/index\.html$/, '');
  const publicPage = new URL(window.location.href);
  publicPage.pathname = sitePath;
  publicPage.search = '';
  publicPage.hash = '';
  const updateShareLinks = () => {
    $('share-x').href = 'https://twitter.com/intent/tweet?' + new URLSearchParams({text: t('share.text'), url: publicPage.href});
    $('share-linkedin').href = 'https://www.linkedin.com/sharing/share-offsite/?' + new URLSearchParams({url: publicPage.href});
  };
  updateShareLinks();
  document.addEventListener('langchange', () => {
    updateShareLinks();
    $('prompt-status').textContent = '';
    $('share-status').textContent = '';
    delete $('share-status').dataset.locked;
    if (statusState) showStatus(statusState.key, statusState.vars, statusState.isError);
    render();
  });
  $('copyright-year').textContent = new Date().getFullYear();
  load(demo, 'status.demo');
  const summaryPrefix = '#wrapped=';
  if (window.location.hash.startsWith(summaryPrefix)) {
    const encoded = window.location.hash.slice(summaryPrefix.length);
    history.replaceState(history.state, '', sitePath + window.location.search);
    try {
      if (encoded.length > 4096) throw Error('Summary is too large.');
      load(JSON.parse(decodeURIComponent(encoded)), 'status.loadedLink');
    } catch {
      showStatus('status.linkFailed', null, true);
      $('manual-import').open = true;
    }
  }
})();
