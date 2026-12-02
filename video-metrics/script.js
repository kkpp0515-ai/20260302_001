(function () {
  'use strict';
  const CFG = window.VM_CONFIG || {};
  const $ = (id) => document.getElementById(id);

  // ---- 合言葉（簡易。ブラウザ側の確認のみで、本格的な認証ではない） ----
  async function sha256(text) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  async function gate() {
    if (!CFG.PASSWORD_SHA256) return start();
    if (sessionStorage.getItem('vm_ok') === CFG.PASSWORD_SHA256) return start();
    $('vmGate').hidden = false;
    const tryPass = async () => {
      if ((await sha256($('vmPass').value)) === CFG.PASSWORD_SHA256) {
        sessionStorage.setItem('vm_ok', CFG.PASSWORD_SHA256);
        $('vmGate').hidden = true;
        start();
      } else { $('vmPassErr').hidden = false; }
    };
    $('vmPassBtn').onclick = tryPass;
    $('vmPass').onkeydown = (e) => { if (e.key === 'Enter') tryPass(); };
  }

  // ---- データ ----
  let rows = [];
  let sortKey = 'impressions', sortAsc = false;

  const COLS = [
    { k: 'video', label: '動画名', type: 'text' },
    { k: 'media', label: '媒体', type: 'text' },
    { k: 'impressions', label: 'インプレッション', type: 'int' },
    { k: 'clicks', label: 'クリック', type: 'int' },
    { k: 'ctr', label: 'CTR', type: 'pct2' },
    { k: 'cost', label: 'コスト', type: 'money0', money: true },
    { k: 'cpc', label: 'CPC', type: 'money2', money: true },
    { k: 'hook3s', label: '3秒視聴率', type: 'pct', bar: true },
    { k: 'viewRate', label: '視聴率', type: 'pct', bar: true },
    { k: 'p25', label: '25%再生', type: 'pct', bar: true },
    { k: 'p50', label: '50%再生', type: 'pct', bar: true },
    { k: 'p75', label: '75%再生', type: 'pct', bar: true },
    { k: 'p100', label: '100%再生', type: 'pct', bar: true },
    { k: 'createRole', label: 'キャラ作成', type: 'int' },
    { k: 'cpaRole', label: 'キャラ作成CPA', type: 'money2', money: true },
    { k: 'firstpay', label: '初回課金', type: 'int' },
    { k: 'cpaFirstpay', label: '初回課金CPA', type: 'money0', money: true },
  ];

  const fmt = {
    int: (v) => (v == null ? '-' : Math.round(v).toLocaleString()),
    pct: (v) => (v == null ? '-' : (v * 100).toFixed(1) + '%'),
    pct2: (v) => (v == null ? '-' : (v * 100).toFixed(2) + '%'),
    money0: (v) => (v == null ? '-' : '$' + Math.round(v).toLocaleString()),
    money2: (v) => (v == null ? '-' : '$' + v.toFixed(2)),
    text: (v) => v ?? '',
  };

  const div = (a, b) => (a != null && b ? a / b : null);
  function derive(r) {
    r.ctr = div(r.clicks, r.impressions);
    r.cpc = div(r.cost, r.clicks);
    r.cpaRole = div(r.cost, r.createRole);
    r.cpaFirstpay = div(r.cost, r.firstpay);
    return r;
  }
  const sum = (a, b) => (a == null && b == null ? null : (a || 0) + (b || 0));

  // Meta+Google を動画名ごとに合算（再生率は媒体で定義が違うので出さない。3秒視聴率はMeta分のみ）
  function mergeMedia(list) {
    const map = new Map();
    list.forEach((r) => {
      const key = r.period + '\u001f' + r.video;
      let m = map.get(key);
      if (!m) { m = { period: r.period, media: '合算', video: r.video, _hookNum: 0, _hookDen: 0 }; map.set(key, m); }
      ['impressions', 'clicks', 'cost', 'createRole', 'firstpay'].forEach((f) => { m[f] = sum(m[f], r[f]); });
      if (r.hook3s != null && r.impressions) { m._hookNum += r.hook3s * r.impressions; m._hookDen += r.impressions; }
    });
    return Array.from(map.values()).map((m) => {
      m.hook3s = m._hookDen ? m._hookNum / m._hookDen : null;
      delete m._hookNum; delete m._hookDen;
      return derive(m);
    });
  }

  function titleOf(video) { return String(video).split('_')[0]; }

  function populateTitles() {
    const set = new Set(rows.map((r) => titleOf(r.video)));
    const sel = $('vmTitle');
    Array.from(set).sort().forEach((t) => {
      const o = document.createElement('option'); o.value = t; o.textContent = t; sel.appendChild(o);
    });
  }

  function render() {
    const period = $('vmPeriod').value, media = $('vmMedia').value, title = $('vmTitle').value;
    const q = $('vmSearch').value.trim().toLowerCase(), minImp = Number($('vmMinImp').value) || 0;
    const cols = COLS.filter((c) => !c.money || CFG.SHOW_COST);

    let base = rows.filter((r) => r.period === period);
    base = media === 'all' ? mergeMedia(base) : base.filter((r) => r.media === media);
    const mergedView = media === 'all';
    const list = base.filter((r) =>
      (!title || titleOf(r.video) === title) &&
      (!q || String(r.video).toLowerCase().includes(q)) &&
      (r.impressions || 0) >= minImp);

    list.sort((a, b) => {
      const x = a[sortKey], y = b[sortKey];
      if (x == null && y == null) return 0;
      if (x == null) return 1; if (y == null) return -1;
      const r = typeof x === 'string' ? x.localeCompare(y) : x - y;
      return sortAsc ? r : -r;
    });

    const max = {}, best = {};
    cols.filter((c) => c.bar).forEach((c) => {
      max[c.k] = Math.max(0.0001, ...list.map((r) => r[c.k] || 0));
      best[c.k] = Math.max(...list.map((r) => r[c.k] ?? -1));
    });

    // 合算表示では再生率（定義が媒体で違う）を出さない
    const hideInMerged = new Set(['viewRate', 'p25', 'p50', 'p75', 'p100']);
    const shown = cols.filter((c) => !(mergedView && hideInMerged.has(c.k)));

    const thead = $('vmTable').tHead;
    thead.innerHTML = '<tr>' + shown.map((c) =>
      `<th data-k="${c.k}" class="${c.k === sortKey ? 'sorted' + (sortAsc ? ' asc' : '') : ''}">${c.label}</th>`).join('') + '</tr>';
    thead.querySelectorAll('th').forEach((th) => th.onclick = () => {
      const k = th.dataset.k;
      if (sortKey === k) sortAsc = !sortAsc; else { sortKey = k; sortAsc = false; }
      render();
    });

    $('vmTable').tBodies[0].innerHTML = list.map((r) => '<tr>' + shown.map((c) => {
      const v = r[c.k];
      if (c.bar && v != null) {
        const w = Math.min(100, (v / max[c.k]) * 100);
        return `<td class="${v === best[c.k] ? 'vm-best' : ''}"><span class="vm-bar"><i style="width:${w}%"></i><span>${fmt.pct(v)}</span></span></td>`;
      }
      return `<td>${fmt[c.type](v)}</td>`;
    }).join('') + '</tr>').join('') || `<tr><td colspan="${shown.length}" style="text-align:center;color:var(--muted)">該当するデータがありません</td></tr>`;
  }

  // ---- スプレッドシート（ウェブ公開CSV）読み込み ----
  const COLMAP = { '動画名': 'video', '動画タイトル': 'video', 'インプレッション': 'impressions', 'クリック': 'clicks',
    '消化額': 'cost', '3秒視聴率': 'hook3s', '視聴率': 'viewRate', '25%再生率': 'p25', '50%再生率': 'p50',
    '75%再生率': 'p75', '100%再生率': 'p100' };
  const GA_SOURCE = { google: 'Google', youtube: 'Google', facebook: 'Meta', fb: 'Meta', meta: 'Meta', instagram: 'Meta' };
  const normName = (v) => String(v).trim().replace(/\.(mp4|mov|jpg|jpeg|png|gif)$/i, '');

  function parseCsv(text) {
    const out = []; let row = [], cur = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (q) {
        if (ch === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch;
      } else if (ch === '"') q = true;
      else if (ch === ',') { row.push(cur); cur = ''; }
      else if (ch === '\n') { row.push(cur); out.push(row); row = []; cur = ''; }
      else if (ch !== '\r') cur += ch;
    }
    if (cur !== '' || row.length) { row.push(cur); out.push(row); }
    return out;
  }
  const num = (v) => { if (v == null || v === '') return null; const t = String(v).trim(); const n = parseFloat(t.replace(/[,%]/g, '')); return isNaN(n) ? null : (t.endsWith('%') ? n / 100 : n); };
  async function fetchSheet(gid) {
    const res = await fetch(`${CFG.PUB_BASE}?gid=${gid}&single=true&output=csv`, { cache: 'no-store' });
    if (!res.ok) throw new Error('シート読み込み失敗 HTTP ' + res.status);
    return parseCsv(await res.text());
  }
  async function loadFromPublishedSheets() {
    const rowsOut = [], index = {};
    const [main, ga] = await Promise.all([
      Promise.all((CFG.SHEETS || []).map((s) => fetchSheet(s.gid))),
      Promise.all((CFG.GA_SHEETS || []).map((s) => fetchSheet(s.gid))),
    ]);
    (CFG.SHEETS || []).forEach((s, si) => {
      const v = main[si]; if (v.length < 2) return;
      const keys = v[0].map((h) => COLMAP[String(h).trim()] || null);
      for (let i = 1; i < v.length; i++) {
        const o = { period: s.period, media: s.media };
        keys.forEach((k, j) => { if (!k) return; o[k] = k === 'video' ? normName(v[i][j] || '') : num(v[i][j]); });
        if (!o.video) continue;
        rowsOut.push(o); index[`${o.period}|${o.media}|${o.video}`] = o;
      }
    });
    (CFG.GA_SHEETS || []).forEach((s, si) => {
      const v = ga[si]; const acc = {};
      // 先頭の見出し行（eventName, firstUserManualAdContent, ...）より後ろだけを集計
      const start = v.findIndex((r) => r[0] === 'eventName') + 1;
      if (start <= 0) return;
      for (let i = start; i < v.length; i++) {
        const [ev, content, src, cnt] = v[i];
        const media = GA_SOURCE[String(src || '').toLowerCase()];
        const video = normName(content || '');
        if (!media || !video || video === '(not set)') continue;
        const k = media + '|' + video;
        const a = acc[k] || (acc[k] = { media, video, role: 0, pay: 0 });
        if (String(ev).startsWith('createrole_')) a.role += Number(cnt) || 0;
        else if (String(ev).startsWith('firstpayment_')) a.pay += Number(cnt) || 0;
      }
      Object.values(acc).forEach((g) => {
        const key = `${s.period}|${g.media}|${g.video}`;
        let o = index[key];
        if (!o) { o = { period: s.period, media: g.media, video: g.video }; rowsOut.push(o); index[key] = o; }
        o.createRole = g.role; o.firstpay = g.pay;
      });
    });
    const d = new Date(); const pad = (n) => String(n).padStart(2, '0');
    return { updated: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`, rows: rowsOut };
  }

  async function start() {
    $('vmMain').hidden = false;
    try {
      let data;
      if (CFG.DATA_URL) {
        const res = await fetch(CFG.DATA_URL, { cache: 'no-store' });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        data = await res.json();
        $('vmMeta').textContent = '最終更新: ' + (data.updated || '不明');
      } else if (CFG.PUB_BASE) {
        data = await loadFromPublishedSheets();
        $('vmMeta').textContent = '最終更新: ' + data.updated + '（スプレッドシートの内容を表示中）';
      } else {
        const res = await fetch('sample-data.json', { cache: 'no-store' });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        data = await res.json();
        $('vmMeta').textContent = '※ サンプルデータを表示中（config.js を設定すると実データになります）';
      }
      rows = (data.rows || []).map(derive);
    } catch (e) {
      $('vmError').hidden = false;
      $('vmError').textContent = 'データを読み込めませんでした: ' + e.message;
      return;
    }
    populateTitles();
    document.querySelectorAll('.vm-tabs').forEach((bar) => {
      bar.addEventListener('click', (e) => {
        const btn = e.target.closest('.vm-tab'); if (!btn) return;
        bar.querySelectorAll('.vm-tab').forEach((t) => t.classList.toggle('active', t === btn));
        $(bar.dataset.target).value = btn.dataset.value;
        render();
      });
    });
    ['vmPeriod', 'vmMedia', 'vmTitle', 'vmSearch', 'vmMinImp'].forEach((id) => {
      $(id).addEventListener('input', render);
    });
    render();
  }

  gate();
})();
