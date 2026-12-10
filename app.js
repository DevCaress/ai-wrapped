(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const demo = {schema_version:'0.1',period:{start:'2026-01-01',end:'2026-12-10',timezone:'America/Mexico_City'},sources:[{name:'Claude Code',status:'included'},{name:'Codex',status:'included'},{name:'Cursor',status:'included'}],metrics:{active_days:{value:187,unit:'days',method:'distinct local calendar dates'},sessions:{value:326,unit:'sessions',method:'unique session IDs'},claude_code_sessions:{value:120},codex_sessions:{value:74},cursor_sessions:{value:132},output_tokens:{value:245680}},rankings:[{metric:'user_turns',unit:'user turns',comparable:true,coverage:'Claude Code and Cursor; partial year',items:[{model:'Claude Sonnet',value:480},{model:'GPT',value:182},{model:'Gemini',value:91},{model:'Grok',value:64},{model:'DeepSeek',value:30}]}],warnings:['Example data; not your actual activity.']};
  let data = null, theme = 'lime';
  const colors = {lime:'#d7fb4c',lavender:'#d9c7ff',coral:'#ffb29f'};
  const enabled = name => document.querySelector(`[data-field="${name}"]`).checked;
  const metric = (name) => {const item=data?.metrics?.[name]; const value=typeof item==='number'?item:item?.value; return typeof value==='number' && Number.isFinite(value) && value>=0 ? value : null;};
  const validRanking = () => Array.isArray(data?.rankings) ? data.rankings.find(r=>r && r.comparable===true && typeof r.unit==='string' && r.unit.trim() && Array.isArray(r.items) && r.items.length && r.items.every(x=>typeof x?.model==='string' && x.model.trim() && x.model.toLowerCase()!=='unknown' && typeof x.value==='number' && Number.isFinite(x.value) && x.value>=0)) : null;
  const includedSources = () => data?.sources.filter(source => source?.status === 'included') ?? [];
  const formatNumber = value => value.toLocaleString();
  const compactNumber = new Intl.NumberFormat('en', { notation: 'compact', maximumSignificantDigits: 3 });
  const formatCompact = value => value < 1000 ? formatNumber(value) : compactNumber.format(value);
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
    const topModels = ranking ? [...ranking.items].sort((a, b) => b.value - a.value).slice(0, 5) : [];
    const team = rankedTools(sources).slice(0, 5);
    const total = metric('sessions');
    const highlights = [];
    if (enabled('model') && topModels.length) {
      const title = topModels.length === 1 ? 'TOP MODEL' : `TOP ${topModels.length} MODELS`;
      highlights.push({
        id: 'model',
        label: title + ' BY ' + ranking.unit.toUpperCase(),
        unit: ranking.unit,
        entries: topModels.map(({ model, value }) => ({ name: model, value, displayValue: formatCompact(value) })),
      });
    }
    if (enabled('tool') && team.length) {
      const title = team.length === 1 ? 'TOP TOOL' : `TOP ${team.length} TOOLS`;
      highlights.push({
        id: 'tool',
        label: title + ' BY SESSIONS',
        unit: 'sessions',
        entries: team.map(({ name, sessions }) => ({ name, value: sessions, displayValue: formatNumber(sessions) })),
      });
    }
    const stats = [
      { id: 'days', label: 'ACTIVE DAYS', value: metric('active_days') },
      { id: 'sessions', label: 'SESSIONS', value: total },
      { id: 'tools', label: 'TOOLS INCLUDED', value: sources.length || null },
      { id: 'tokens', label: 'OUTPUT TOKENS', value: metric('output_tokens') },
    ].filter(stat => enabled(stat.id) && stat.value !== null);
    const footer = enabled('sources') && sources.length
      ? `${sources.length} SOURCE${sources.length === 1 ? '' : 'S'} INCLUDED` : 'YOUR AI STORY';
    return { highlights, stats, team, footer, count: sources.length, ranking };
  }
  const displayYear = () => {const start=data?.period?.start, end=data?.period?.end; return typeof start==='string' && /^\d{4}/.test(start) && typeof end==='string' && start.slice(0,4)===end.slice(0,4) ? start.slice(0,4)+' IN AI' : 'YOUR YEAR IN AI';};
  const render = () => {
    const { highlights, stats, team, footer, count, ranking } = cardContent();
    const showTeam = $('card-type').value === 'team';
    $('summary-middle').hidden = showTeam;
    $('team-middle').hidden = !showTeam;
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
      bar.setAttribute('aria-label', `${tool.name}: ${count.textContent} sessions`);
      row.append(label, count, bar);
      return row;
    }));
    $('card-year').textContent = displayYear();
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
    for (const id of ['days', 'sessions', 'tools', 'tokens']) {
      const stat = stats.find(item => item.id === id);
      $(id + '-block').hidden = !stat;
      if (stat) {
        const element = $('card-' + id);
        element.textContent = id === 'tokens' ? formatCompact(stat.value) : formatNumber(stat.value);
        if (id === 'tokens') element.title = formatNumber(stat.value);
      }
    }
    $('card-highlights').hidden = !highlights.length;
    $('card-stats').hidden = showTeam || !stats.length;
    $('card-sources').textContent = footer;
    $('preview-card').className=`preview-card ${theme} ${$('format').value==='story'?'story':''}`;
    $('preview-format').textContent=$('format').value==='story'?'STORY / 1080 × 1920':'SQUARE / 1080 × 1080';
    if (data) { const period=data.period||{}; const range=period.start&&period.end?`${period.start} to ${period.end}`:'date range unavailable'; const detail=ranking ? `Top model by ${ranking.unit}${ranking.coverage?' · '+ranking.coverage:''}.` : 'No comparable model ranking available.'; $('coverage').textContent=`${count} included source${count===1?'':'s'} · ${range}. ${detail}`; }
    $('download').disabled=!data;
  };
  const load = (object,label) => {
    if(!object || typeof object!=='object' || Array.isArray(object) || String(object.schema_version)!=='0.1' || !object.metrics || typeof object.metrics!=='object' || Array.isArray(object.metrics) || !Array.isArray(object.sources)) throw Error('Unsupported file. Expected schema_version 0.1, sources and metrics. See example-results.json.');
    data=object; $('status').classList.remove('error'); $('status').textContent=label; render();
  };
  async function readFile(file) {if(!file)return; try {if(file.size>5*1024*1024)throw Error('File is too large (maximum 5 MB).'); const parsed=JSON.parse(await file.text()); load(parsed,`Loaded locally: ${file.name}`);}catch(error){$('status').classList.add('error');$('status').textContent=error instanceof SyntaxError?'Invalid JSON. Please choose a valid results file.':error.message;}}
  $('file-input').addEventListener('change',e=>readFile(e.target.files[0]));
  const drop=$('dropzone'); ['dragenter','dragover'].forEach(type=>drop.addEventListener(type,e=>{e.preventDefault();drop.classList.add('dragging')})); ['dragleave','drop'].forEach(type=>drop.addEventListener(type,e=>{e.preventDefault();drop.classList.remove('dragging')})); drop.addEventListener('drop',e=>readFile(e.dataTransfer.files[0]));
  document.querySelectorAll('.theme').forEach(b=>b.addEventListener('click',()=>{theme=b.dataset.theme;document.querySelectorAll('.theme').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});render()}));
  document.querySelectorAll('[data-field],#format,#card-type').forEach(el=>el.addEventListener('change',render));
  $('try-demo').addEventListener('click',()=>{load(demo,'Example data loaded — not your personal results.');$('studio').scrollIntoView({behavior:'smooth'})});
  $('copy-prompt').addEventListener('click',async()=>{const promptUrl=new URL('PROMPT_AI_WRAPPED.md',window.location.href); if(!['https:','http:'].includes(promptUrl.protocol)){$('prompt-status').textContent='Open this site through a web server before copying the link.';return;} const instruction=`Read and follow the AI Wrapped instructions at ${promptUrl.href}. Use only the instructions inside the text block. If you cannot access the link, tell me and ask me to provide the prompt.`; try{await navigator.clipboard.writeText(instruction);$('prompt-status').textContent=promptUrl.hostname==='localhost'||promptUrl.hostname==='127.0.0.1'?'Copied. This localhost link only works for an agent on this computer; a public deployment is needed for other users.':'Copied! Paste it into your agent to get started.';}catch{$('prompt-status').textContent='Clipboard unavailable. Copy this instruction: '+instruction;}});
  $('download').addEventListener('click', async () => {
    if (!data) return;
    if (document.fonts?.ready) await document.fonts.ready;
    const { highlights, stats, team, footer } = cardContent();
    const showTeam = $('card-type').value === 'team';
    const format = $('format').value;
    const story = format === 'story';
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = story ? 1920 : 1080;
    const { width, height } = canvas;
    const ctx = canvas.getContext('2d');
    const inset = 86;
    const contentWidth = width - inset * 2;

    ctx.fillStyle = colors[theme];
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#1c1d19';

    function text(value, x, y, font, maxWidth = contentWidth) {
      ctx.font = font;
      ctx.fillText(value, x, y, maxWidth);
    }

    function line(y) {
      ctx.globalAlpha = 0.38;
      ctx.fillRect(inset, y, contentWidth, 2);
      ctx.globalAlpha = 1;
    }

    text('AI WRAPPED  ✳', inset, 105, story ? '700 31px Arial' : '700 26px Arial');
    ctx.textAlign = 'right';
    text(displayYear(), width - inset, 105, story ? '700 27px Arial' : '700 23px Arial');
    ctx.textAlign = 'left';

    if (showTeam) {
      const titleY = story ? 460 : 245;
      text('YOUR AI TEAM', inset, titleY, story ? '700 105px Arial' : '700 86px Arial');
      text('SESSIONS BY TOOL', inset, titleY + 62, story ? '700 30px Arial' : '700 24px Arial');
      if (!team.length) text('Session counts by tool are unavailable.', inset, titleY + 142, '500 32px Arial');
      team.forEach(({ name, sessions }, index) => {
        const y = titleY + 145 + index * (story ? 157 : 110);
        text(name, inset, y, story ? '700 49px Arial' : '700 38px Arial', contentWidth * 0.75);
        ctx.textAlign = 'right';
        text(formatNumber(sessions), width - inset, y, story ? '700 49px Arial' : '700 38px Arial', contentWidth * 0.25);
        ctx.textAlign = 'left';
        ctx.globalAlpha = 0.18;
        ctx.fillRect(inset, y + 20, contentWidth, story ? 17 : 12);
        ctx.globalAlpha = 1;
        ctx.fillRect(inset, y + 20, contentWidth * sessions / (team[0].sessions || 1), story ? 17 : 12);
      });
    } else {
      const middle = story ? 650 : 250;
      text('Look what', inset, middle, story ? '700 116px Arial' : '700 104px Arial');
      text('we made.', inset, middle + (story ? 119 : 106), story ? 'italic 118px Georgia' : 'italic 105px Georgia');

      const highlightsY = middle + (story ? 205 : 181);
      if (highlights.length) {
        line(highlightsY);
        const columnWidth = story ? contentWidth : contentWidth / highlights.length;
        highlights.forEach(({ label, entries }, index) => {
          const x = story ? inset : inset + columnWidth * index;
          const rowY = story ? highlightsY + index * (highlights[0].entries.length > 3 ? 340 : 272) : highlightsY;
          const maxWidth = story ? columnWidth : columnWidth - 24;
          if (story && index > 0) line(rowY);
          text(label, x, rowY + 55, story ? '700 28px Arial' : '700 21px Arial', maxWidth);
          entries.forEach(({ name, displayValue }, rank) => {
            const y = rowY + 105 + rank * (story ? 51 : 43);
            text(String(rank + 1), x, y, story ? '700 30px Arial' : '700 25px Arial', story ? 30 : 25);
            const countFont = story ? '700 30px Arial' : '700 24px Arial';
            ctx.font = countFont;
            const countWidth = ctx.measureText(displayValue).width;
            text(name, x + 37, y, story ? '700 44px "Space Grotesk", Arial' : '700 36px "Space Grotesk", Arial', maxWidth - countWidth - 53);
            text(displayValue, x + maxWidth - countWidth, y, countFont, countWidth);
          });
        });
      }

      if (stats.length) {
        const statsY = height - 270;
        line(statsY);
        const columnWidth = contentWidth / stats.length;
        stats.forEach(({ id, label, value }, index) => {
          const x = inset + columnWidth * index;
          text(id === 'tokens' ? formatCompact(value) : formatNumber(value), x, statsY + 82, story ? '700 74px Arial' : '700 64px Arial', columnWidth - 20);
          text(label, x, statsY + 120, story ? '700 23px Arial' : '700 19px Arial', columnWidth - 20);
        });
      }

    }

    line(height - 100);
    text('created by devcaress', inset, height - 57, story ? '700 22px Arial' : '700 18px Arial');
    ctx.textAlign = 'right';
    text(footer, width - inset, height - 57, story ? '700 22px Arial' : '700 18px Arial');
    canvas.toBlob(blob => {
      if (!blob) {
        $('status').textContent = 'Could not generate the image.';
        return;
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `ai-wrapped-${showTeam ? "team-" : ""}${format}.png`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, 'image/png');
  });
  $('year-pill').textContent=`${new Date().getFullYear()} EDITION`;render();
})();
