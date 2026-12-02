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
    { k: 'hook3s', label: '3秒視聴率', type: 'pct', bar: true },
    { k: 'viewRate', label: '視聴率', type: 'pct', bar: true },
    { k: 'p25', label: '25%再生', type: 'pct', bar: true },
    { k: 'p50', label: '50%再生', type: 'pct', bar: true },
    { k: 'p75', label: '75%再生', type: 'pct', bar: true },
    { k: 'p100', label: '100%再生', type: 'pct', bar: true },
    { k: 'cv', label: 'CV', type: 'int' },
    { k: 'cpa', label: 'CPA', type: 'money' },
  ];

  const fmt = {
    int: (v) => (v == null ? '-' : Math.round(v).toLocaleString()),
    pct: (v) => (v == null ? '-' : (v * 100).toFixed(1) + '%'),
    money: (v) => (v == null ? '-' : '$' + v.toFixed(1)),
    text: (v) => v ?? '',
  };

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
    const cols = COLS.filter((c) => c.k !== 'cpa' || CFG.SHOW_COST);

    let list = rows.filter((r) =>
      r.period === period && (!media || r.media === media) &&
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

    const thead = $('vmTable').tHead;
    thead.innerHTML = '<tr>' + cols.map((c) =>
      `<th data-k="${c.k}" class="${c.k === sortKey ? 'sorted' + (sortAsc ? ' asc' : '') : ''}">${c.label}</th>`).join('') + '</tr>';
    thead.querySelectorAll('th').forEach((th) => th.onclick = () => {
      const k = th.dataset.k;
      if (sortKey === k) sortAsc = !sortAsc; else { sortKey = k; sortAsc = false; }
      render();
    });

    $('vmTable').tBodies[0].innerHTML = list.map((r) => '<tr>' + cols.map((c) => {
      const v = r[c.k];
      if (c.bar && v != null) {
        const w = Math.min(100, (v / max[c.k]) * 100);
        return `<td class="${v === best[c.k] ? 'vm-best' : ''}"><span class="vm-bar"><i style="width:${w}%"></i><span>${fmt.pct(v)}</span></span></td>`;
      }
      return `<td>${fmt[c.type](v)}</td>`;
    }).join('') + '</tr>').join('') || `<tr><td colspan="${cols.length}" style="text-align:center;color:var(--muted)">該当するデータがありません</td></tr>`;
  }

  async function start() {
    $('vmMain').hidden = false;
    const url = CFG.DATA_URL || 'sample-data.json';
    try {
      const res = await fetch(url, { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      rows = (data.rows || []).map((r) => ({ ...r, cpa: r.cost != null && r.cv ? r.cost / r.cv : null }));
      $('vmMeta').textContent = CFG.DATA_URL
        ? '最終更新: ' + (data.updated || '不明')
        : '※ サンプルデータを表示中（config.js の DATA_URL を設定すると実データになります）';
    } catch (e) {
      $('vmError').hidden = false;
      $('vmError').textContent = 'データを読み込めませんでした: ' + e.message;
      return;
    }
    populateTitles();
    ['vmPeriod', 'vmMedia', 'vmTitle', 'vmSearch', 'vmMinImp'].forEach((id) => {
      $(id).addEventListener('input', render);
    });
    render();
  }

  gate();
})();
