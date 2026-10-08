/*
 * Campaign Group Table
 * CSV/TSV を読み込み、元の列構成のまま「グループ合計行 → クリックで日別行を展開」
 * という一覧として表示するブラウザ完結ツール。
 */
(function () {
  'use strict';

  // ---------------------------------------------------------------------
  // 比率指標の再計算ルール（単純平均ではなく分子/分母の合算から算出する）
  // ---------------------------------------------------------------------
  const DERIVED = {
    'Real_Roas': { num: 'Real_Payamt', den: 'COST', percent: true },
    'Predict_Roas': { num: 'Predict_Payamt', den: 'COST', percent: true },
    'FirstpayCPA': { num: 'COST', den: 'Firstpay Cv', percent: false },
    'CreateroleCPA': { num: 'COST', den: 'L Cv', percent: false },
    'Real_LTV': { num: 'Real_Payamt', den: 'L Cv', percent: false },
  };

  const METRIC_LABELS = {
    'COST': 'COST',
    'Predict_Payamt': 'Predict Payamt',
    'Predict_Roas': 'Predict ROAS',
    'Real_Payamt': 'Real Payamt',
    'Real_Roas': 'Real ROAS',
    'Firstpay Cv': 'Firstpay CV',
    'FirstpayCPA': 'Firstpay CPA',
    'L Cv': 'L CV',
    'CreateroleCPA': 'Createrole CPA',
    'Real_LTV': 'Real LTV',
    'D Cv': 'D CV',
  };

  const PREDICT_HEADERS = new Set(['Predict_Payamt', 'Predict_Roas']);
  const IGNORE_HEADERS = new Set(['Y-M']);

  // ---------------------------------------------------------------------
  // State
  // ---------------------------------------------------------------------
  const state = {
    headers: [],
    colTypes: {},            // header -> { type: 'date'|'number'|'dimension'|'ignore', isPercent }
    rows: [],                // { dims: {}, nums: {}, date: 'YYYY/MM/DD' }
    dimensionHeaders: [],
    numberHeaders: [],
    quickFilterHeaders: [],
    collapsed: new Set(),    // group values currently collapsed (rest are expanded)
    lastGroupBy: null,
  };

  // ---------------------------------------------------------------------
  // DOM refs
  // ---------------------------------------------------------------------
  const els = {
    dropZone: document.getElementById('pvDropZone'),
    fileInput: document.getElementById('pvFileInput'),
    error: document.getElementById('pvError'),
    upload: document.getElementById('pvUpload'),
    workspace: document.getElementById('pvWorkspace'),
    groupBy: document.getElementById('pvGroupBy'),
    search: document.getElementById('pvSearch'),
    quickFilters: document.getElementById('pvQuickFilters'),
    dateFrom: document.getElementById('pvDateFrom'),
    dateTo: document.getElementById('pvDateTo'),
    sortMetric: document.getElementById('pvSortMetric'),
    sort: document.getElementById('pvSort'),
    limit: document.getElementById('pvLimit'),
    showPredict: document.getElementById('pvShowPredict'),
    expandAll: document.getElementById('pvExpandAll'),
    collapseAll: document.getElementById('pvCollapseAll'),
    reload: document.getElementById('pvReload'),
    summary: document.getElementById('pvSummary'),
    table: document.getElementById('pvTable'),
  };

  // ---------------------------------------------------------------------
  // File loading & decoding
  // ---------------------------------------------------------------------

  function decodeBuffer(buffer) {
    const bytes = new Uint8Array(buffer);
    if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder('utf-16le').decode(bytes.subarray(2));
    if (bytes[0] === 0xfe && bytes[1] === 0xff) return new TextDecoder('utf-16be').decode(bytes.subarray(2));
    if (bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) return new TextDecoder('utf-8').decode(bytes.subarray(3));
    return new TextDecoder('utf-8').decode(bytes);
  }

  function detectDelimiter(headerLine) {
    const tabs = (headerLine.match(/\t/g) || []).length;
    const commas = (headerLine.match(/,/g) || []).length;
    return tabs >= commas ? '\t' : ',';
  }

  function parseText(text) {
    const lines = text.split(/\r\n|\n|\r/).filter((l) => l.trim() !== '');
    if (lines.length < 2) {
      throw new Error('データ行が見つかりません。ヘッダー行＋1行以上のデータが必要です。');
    }
    const delimiter = detectDelimiter(lines[0]);
    const headers = lines[0].split(delimiter).map((h) => h.trim());
    const rawRows = [];
    for (let i = 1; i < lines.length; i++) {
      const cells = lines[i].split(delimiter);
      if (cells.length < headers.length) continue;
      const row = {};
      for (let c = 0; c < headers.length; c++) row[headers[c]] = (cells[c] || '').trim();
      rawRows.push(row);
    }
    return { headers, rawRows };
  }

  function classifyColumns(headers, rawRows) {
    const types = {};
    const sample = rawRows.slice(0, Math.min(rawRows.length, 400));
    for (const h of headers) {
      if (IGNORE_HEADERS.has(h)) { types[h] = { type: 'ignore' }; continue; }
      if (h === 'Date') { types[h] = { type: 'date' }; continue; }
      let dateHits = 0, numHits = 0, total = 0, pct = false;
      for (const row of sample) {
        const v = row[h];
        if (!v) continue;
        total++;
        if (/^\d{4}\/\d{1,2}\/\d{1,2}$/.test(v)) dateHits++;
        else if (/^-?[\d,]+(\.\d+)?%?$/.test(v)) { numHits++; if (v.endsWith('%')) pct = true; }
      }
      if (total === 0) { types[h] = { type: 'dimension' }; continue; }
      if (dateHits / total > 0.8) types[h] = { type: 'date' };
      else if (numHits / total > 0.7) types[h] = { type: 'number', isPercent: pct };
      else types[h] = { type: 'dimension' };
    }
    return types;
  }

  function parseNum(v) {
    if (!v) return null;
    const cleaned = v.replace(/,/g, '').replace('%', '').trim();
    if (cleaned === '') return null;
    const n = parseFloat(cleaned);
    return Number.isFinite(n) ? n : null;
  }

  function buildRows(headers, rawRows, colTypes) {
    const out = [];
    for (const raw of rawRows) {
      const rec = { dims: {}, nums: {}, date: null };
      for (const h of headers) {
        const ct = colTypes[h];
        if (!ct || ct.type === 'ignore') continue;
        const v = raw[h];
        if (ct.type === 'date') rec.date = v || null;
        else if (ct.type === 'number') rec.nums[h] = parseNum(v);
        else rec.dims[h] = v || '';
      }
      if (rec.date) out.push(rec);
    }
    return out;
  }

  function toISO(dateStr) {
    const parts = dateStr.split('/');
    return parts[0] + '-' + String(parts[1]).padStart(2, '0') + '-' + String(parts[2]).padStart(2, '0');
  }

  function loadFile(file) {
    hideError();
    const reader = new FileReader();
    reader.onerror = () => showError('ファイルの読み込みに失敗しました。');
    reader.onload = () => {
      try {
        const text = decodeBuffer(reader.result);
        const parsed = parseText(text);
        const headers = parsed.headers;
        const rawRows = parsed.rawRows;
        const colTypes = classifyColumns(headers, rawRows);
        const rows = buildRows(headers, rawRows, colTypes);
        if (rows.length === 0) {
          throw new Error('日付列（Date）を認識できませんでした。ヘッダーに "Date" 列が含まれているか確認してください。');
        }

        state.headers = headers;
        state.colTypes = colTypes;
        state.rows = rows;
        state.dimensionHeaders = headers.filter((h) => colTypes[h] && colTypes[h].type === 'dimension');
        state.numberHeaders = headers.filter((h) => colTypes[h] && colTypes[h].type === 'number');
        state.collapsed = new Set();
        state.lastGroupBy = null;

        initWorkspace();
      } catch (err) {
        showError(err.message || String(err));
      }
    };
    reader.readAsArrayBuffer(file);
  }

  function showError(msg) { els.error.textContent = msg; els.error.hidden = false; }
  function hideError() { els.error.hidden = true; els.error.textContent = ''; }

  // ---------------------------------------------------------------------
  // Aggregation (group totals only — detail rows are the raw CSV rows, untouched)
  // ---------------------------------------------------------------------

  function addSums(target, nums, numberHeaders) {
    for (const h of numberHeaders) {
      const v = nums[h];
      if (v == null) continue;
      target[h] = (target[h] || 0) + v;
    }
  }

  function metricValue(sums, metric) {
    if (!sums) return null;
    const d = DERIVED[metric];
    if (d) {
      const den = sums[d.den];
      if (!den) return null;
      const num = sums[d.num] || 0;
      return d.percent ? (num / den) * 100 : num / den;
    }
    const v = sums[metric];
    return v == null ? null : v;
  }

  function isPercentMetric(metric) {
    const d = DERIVED[metric];
    if (d) return d.percent;
    return !!(state.colTypes[metric] && state.colTypes[metric].isPercent);
  }

  function formatMetric(value, metric) {
    if (value == null || !Number.isFinite(value)) return '–';
    if (isPercentMetric(metric)) return value.toFixed(1) + '%';
    const d = DERIVED[metric];
    if (d && !d.percent) {
      return value.toLocaleString('ja-JP', { maximumFractionDigits: 2, minimumFractionDigits: 0 });
    }
    return Math.round(value).toLocaleString('ja-JP');
  }

  function isLowerBetter(metric) { return /cpa/i.test(metric); }

  // ---------------------------------------------------------------------
  // Heat coloring (relative, per column, separately for total-rows and detail-rows)
  // ---------------------------------------------------------------------

  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function lerpRGB(c1, c2, t) { return [0, 1, 2].map((i) => Math.round(c1[i] + (c2[i] - c1[i]) * t)); }

  function heatColor(goodness) {
    const bad = [239, 68, 68], mid = [234, 179, 8], good = [34, 197, 94];
    const c = goodness <= 0.5 ? lerpRGB(bad, mid, goodness / 0.5) : lerpRGB(mid, good, (goodness - 0.5) / 0.5);
    return 'rgba(' + c[0] + ', ' + c[1] + ', ' + c[2] + ', 0.38)';
  }

  function buildColumnRanges(recordList, metrics, getValue) {
    // recordList: array of arbitrary records; getValue(record, metric) -> number|null
    const ranges = {};
    for (const m of metrics) {
      let min = Infinity, max = -Infinity;
      for (const rec of recordList) {
        const v = getValue(rec, m);
        if (v == null || !Number.isFinite(v)) continue;
        if (v < min) min = v;
        if (v > max) max = v;
      }
      ranges[m] = (min <= max) ? { min, max } : null;
    }
    return ranges;
  }

  function goodnessFor(value, metric, range) {
    if (!range || range.max <= range.min) return 0.5;
    const t = (value - range.min) / (range.max - range.min);
    return isLowerBetter(metric) ? 1 - t : t;
  }

  // ---------------------------------------------------------------------
  // UI initialisation (once a file is loaded)
  // ---------------------------------------------------------------------

  function niceLabel(header) { return METRIC_LABELS[header] || header; }

  function initWorkspace() {
    els.groupBy.innerHTML = state.dimensionHeaders
      .map((h) => '<option value="' + escapeAttr(h) + '">' + escapeHtml(h) + '</option>')
      .join('');
    const defaultGroupBy = state.dimensionHeaders.indexOf('Campaign') !== -1 ? 'Campaign' : state.dimensionHeaders[0];
    els.groupBy.value = defaultGroupBy;

    populateSortMetric();

    const dates = Array.from(new Set(state.rows.map((r) => r.date))).sort();
    els.dateFrom.value = toISO(dates[0]);
    els.dateTo.value = toISO(dates[dates.length - 1]);
    els.dateFrom.min = els.dateTo.min = toISO(dates[0]);
    els.dateFrom.max = els.dateTo.max = toISO(dates[dates.length - 1]);

    els.search.value = '';
    els.showPredict.checked = false;

    buildQuickFilters();

    els.upload.hidden = true;
    els.workspace.hidden = false;

    render();
  }

  function populateSortMetric() {
    els.sortMetric.innerHTML = state.numberHeaders
      .map((h) => '<option value="' + escapeAttr(h) + '">' + escapeHtml(niceLabel(h)) + '</option>')
      .join('');
    const def = state.numberHeaders.indexOf('COST') !== -1 ? 'COST' : state.numberHeaders[0];
    els.sortMetric.value = def;
  }

  function buildQuickFilters() {
    const groupBy = els.groupBy.value;
    const candidates = state.dimensionHeaders
      .filter((h) => h !== groupBy)
      .map((h) => {
        const values = new Set(state.rows.map((r) => r.dims[h]).filter((v) => v));
        return { header: h, values: Array.from(values).sort((a, b) => a.localeCompare(b, 'ja')) };
      })
      .filter((c) => c.values.length >= 2 && c.values.length <= 20)
      .sort((a, b) => a.values.length - b.values.length)
      .slice(0, 3);

    state.quickFilterHeaders = candidates.map((c) => c.header);

    els.quickFilters.innerHTML = candidates
      .map((c) => {
        const id = 'pvQF_' + safeId(c.header);
        const opts = c.values.map((v) => '<option value="' + escapeAttr(v) + '">' + escapeHtml(v) + '</option>').join('');
        return '' +
          '<div class="pv-control">' +
          '<label for="' + id + '">' + escapeHtml(c.header) + '</label>' +
          '<select id="' + id + '" class="neo-input" data-qf-header="' + escapeAttr(c.header) + '">' +
          '<option value="__all__">すべて</option>' + opts +
          '</select></div>';
      })
      .join('');

    const selects = els.quickFilters.querySelectorAll('select');
    for (let i = 0; i < selects.length; i++) selects[i].addEventListener('change', render);
  }

  function safeId(s) { return s.replace(/[^a-zA-Z0-9]/g, '_'); }

  // ---------------------------------------------------------------------
  // Rendering
  // ---------------------------------------------------------------------

  function render() {
    const groupBy = els.groupBy.value;
    if (state.lastGroupBy !== groupBy) { state.collapsed = new Set(); state.lastGroupBy = groupBy; }

    const search = els.search.value.trim().toLowerCase();
    const dateFrom = els.dateFrom.value;
    const dateTo = els.dateTo.value;
    const sortMetric = els.sortMetric.value;
    const sortMode = els.sort.value;
    const limit = els.limit.value;
    const showPredict = els.showPredict.checked;

    let rows = state.rows;
    if (dateFrom) rows = rows.filter((r) => toISO(r.date) >= dateFrom);
    if (dateTo) rows = rows.filter((r) => toISO(r.date) <= dateTo);

    const selects = els.quickFilters.querySelectorAll('select');
    for (let i = 0; i < selects.length; i++) {
      const sel = selects[i];
      const header = sel.dataset.qfHeader;
      if (sel.value !== '__all__') rows = rows.filter((r) => r.dims[header] === sel.value);
    }

    // group raw rows
    const byGroup = new Map();
    for (const r of rows) {
      const gv = r.dims[groupBy] || '(不明)';
      if (!byGroup.has(gv)) byGroup.set(gv, []);
      byGroup.get(gv).push(r);
    }

    let groupNames = Array.from(byGroup.keys());
    if (search) groupNames = groupNames.filter((g) => g.toLowerCase().indexOf(search) !== -1);

    const numberHeaders = showPredict ? state.numberHeaders : state.numberHeaders.filter((h) => !PREDICT_HEADERS.has(h));
    const detailDims = state.dimensionHeaders.filter((h) => h !== groupBy);

    // per-group totals
    const groupTotals = new Map();
    for (const gv of groupNames) {
      const sums = {};
      for (const r of byGroup.get(gv)) addSums(sums, r.nums, numberHeaders);
      groupTotals.set(gv, sums);
    }

    // sort groups
    if (sortMode === 'name-asc') {
      groupNames.sort((a, b) => a.localeCompare(b, 'ja'));
    } else {
      groupNames.sort((a, b) => {
        const va = metricValue(groupTotals.get(a), sortMetric);
        const vb = metricValue(groupTotals.get(b), sortMetric);
        const na = va == null ? -Infinity : va;
        const nb = vb == null ? -Infinity : vb;
        return sortMode === 'total-asc' ? na - nb : nb - na;
      });
    }
    if (limit !== 'all') groupNames = groupNames.slice(0, parseInt(limit, 10));

    // grand total across the currently filtered (not group-limited) rows
    const grand = {};
    for (const r of rows) addSums(grand, r.nums, numberHeaders);

    // heat ranges: total rows across displayed groups; detail rows across all displayed raw rows
    const totalRecords = groupNames.map((gv) => groupTotals.get(gv));
    const totalRanges = buildColumnRanges(totalRecords, numberHeaders, (rec, m) => metricValue(rec, m));
    const detailRows = groupNames.reduce((acc, gv) => acc.concat(byGroup.get(gv)), []);
    const detailRanges = buildColumnRanges(detailRows, numberHeaders, (rec, m) => rec.nums[m]);

    renderTable({ groupBy, groupNames, byGroup, groupTotals, grand, numberHeaders, detailDims, totalRanges, detailRanges });
    renderSummary({ rows, groupNames, grand, numberHeaders });
  }

  function renderTable(ctx) {
    const { groupBy, groupNames, byGroup, groupTotals, grand, numberHeaders, detailDims, totalRanges, detailRanges } = ctx;

    const parts = [];
    parts.push('<thead><tr>');
    parts.push('<th class="pv-corner">' + escapeHtml(groupBy) + '</th>');
    parts.push('<th class="pv-colhead">Date</th>');
    for (const h of detailDims) parts.push('<th class="pv-colhead">' + escapeHtml(h) + '</th>');
    for (const h of numberHeaders) parts.push('<th class="pv-colhead pv-num">' + escapeHtml(niceLabel(h)) + '</th>');
    parts.push('</tr></thead><tbody>');

    // grand total row (always visible, pinned)
    parts.push('<tr class="pv-grandtotal">');
    parts.push('<td class="pv-grandlabel">全体合計</td>');
    parts.push('<td>' + groupNames.length.toLocaleString('ja-JP') + ' グループ</td>');
    for (let i = 0; i < detailDims.length; i++) parts.push('<td>—</td>');
    for (const h of numberHeaders) parts.push('<td class="pv-num">' + formatMetric(metricValue(grand, h), h) + '</td>');
    parts.push('</tr>');

    for (const gv of groupNames) {
      const raw = byGroup.get(gv);
      const sums = groupTotals.get(gv);
      const collapsed = state.collapsed.has(gv);
      const dateCount = new Set(raw.map((r) => r.date)).size;

      parts.push('<tr class="pv-grouptotal" data-group="' + escapeAttr(gv) + '">');
      parts.push('<td class="pv-grouplabel"><span class="pv-toggle">' + (collapsed ? '▸' : '▾') + '</span>' + escapeHtml(gv) + '</td>');
      parts.push('<td>合計・' + dateCount + '日</td>');
      for (let i = 0; i < detailDims.length; i++) parts.push('<td>—</td>');
      for (const h of numberHeaders) {
        const v = metricValue(sums, h);
        const style = v == null ? '' : ' style="background:' + heatColor(goodnessFor(v, h, totalRanges[h])) + '"';
        parts.push('<td class="pv-num"' + style + '>' + formatMetric(v, h) + '</td>');
      }
      parts.push('</tr>');

      if (!collapsed) {
        const sorted = raw.slice().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
        for (const r of sorted) {
          parts.push('<tr class="pv-detail">');
          parts.push('<td class="pv-detaillabel"></td>');
          parts.push('<td>' + r.date + '</td>');
          for (const h of detailDims) parts.push('<td>' + escapeHtml(r.dims[h] || '') + '</td>');
          for (const h of numberHeaders) {
            const v = r.nums[h];
            const dv = metricValue(r.nums, h);
            const style = dv == null ? '' : ' style="background:' + heatColor(goodnessFor(dv, h, detailRanges[h])) + '"';
            parts.push('<td class="pv-num"' + style + '>' + formatMetric(dv, h) + '</td>');
          }
          parts.push('</tr>');
        }
      }
    }
    parts.push('</tbody>');

    els.table.innerHTML = parts.join('');
  }

  function renderSummary(ctx) {
    const { rows, groupNames, grand, numberHeaders } = ctx;
    const costLike = numberHeaders.indexOf('COST') !== -1 ? 'COST' : numberHeaders[0];
    els.summary.innerHTML =
      '<span class="pv-chip">グループ数 <span class="pv-chip-value">' + groupNames.length.toLocaleString('ja-JP') + '</span></span>' +
      '<span class="pv-chip">元データ行数 <span class="pv-chip-value">' + rows.length.toLocaleString('ja-JP') + '</span></span>' +
      (costLike ? '<span class="pv-chip">' + escapeHtml(niceLabel(costLike)) + ' 合計 <span class="pv-chip-value">' + formatMetric(metricValue(grand, costLike), costLike) + '</span></span>' : '');
  }

  // ---------------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------------

  const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  function escapeHtml(s) { return String(s).replace(/[&<>"']/g, (c) => HTML_ESCAPES[c]); }
  function escapeAttr(s) { return escapeHtml(s); }

  // ---------------------------------------------------------------------
  // Event wiring
  // ---------------------------------------------------------------------

  els.dropZone.addEventListener('click', () => els.fileInput.click());
  els.dropZone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); els.fileInput.click(); }
  });
  els.dropZone.addEventListener('dragover', (e) => { e.preventDefault(); els.dropZone.classList.add('pv-dragover'); });
  els.dropZone.addEventListener('dragleave', () => els.dropZone.classList.remove('pv-dragover'));
  els.dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    els.dropZone.classList.remove('pv-dragover');
    if (e.dataTransfer.files.length) loadFile(e.dataTransfer.files[0]);
  });
  els.fileInput.addEventListener('change', () => {
    if (els.fileInput.files.length) loadFile(els.fileInput.files[0]);
  });

  els.groupBy.addEventListener('change', () => { els.search.value = ''; buildQuickFilters(); render(); });
  els.search.addEventListener('input', debounce(render, 150));
  els.dateFrom.addEventListener('change', render);
  els.dateTo.addEventListener('change', render);
  els.sortMetric.addEventListener('change', render);
  els.sort.addEventListener('change', render);
  els.limit.addEventListener('change', render);
  els.showPredict.addEventListener('change', () => { populateSortMetric(); render(); });

  els.table.addEventListener('click', (e) => {
    const tr = e.target.closest('tr.pv-grouptotal');
    if (!tr) return;
    const gv = tr.dataset.group;
    if (state.collapsed.has(gv)) state.collapsed.delete(gv); else state.collapsed.add(gv);
    render();
  });

  els.expandAll.addEventListener('click', () => { state.collapsed = new Set(); render(); });
  els.collapseAll.addEventListener('click', () => {
    // collapse every group currently in the dataset for the active groupBy
    const groupBy = els.groupBy.value;
    const all = new Set(state.rows.map((r) => r.dims[groupBy] || '(不明)'));
    state.collapsed = all;
    render();
  });

  els.reload.addEventListener('click', () => {
    els.workspace.hidden = true;
    els.upload.hidden = false;
    els.fileInput.value = '';
    hideError();
  });

  function debounce(fn, ms) {
    let t;
    return function () {
      const args = arguments;
      clearTimeout(t);
      t = setTimeout(() => fn.apply(null, args), ms);
    };
  }
})();
