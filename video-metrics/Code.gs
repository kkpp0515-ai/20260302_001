/**
 * スプレッドシート → JSON を返すWebアプリ（Video Metrics ページ用）
 * 使い方:
 *  1. データのあるスプレッドシートを開き「拡張機能 > Apps Script」にこのコードを貼る
 *  2. 「デプロイ > 新しいデプロイ > ウェブアプリ」実行ユーザー=自分 / アクセス=全員（URLを知る人のみ）
 *  3. 発行されたURLを video-metrics/config.js の DATA_URL に貼る
 * 読み込むシート:
 *   Google広告 : 「直近7日」「前日」       （広告スクリプトが書き出す）
 *   Meta       : 「Meta_直近7日」「Meta_前日」
 *   GA4(自社CV): 「GA7d」「GA1d」   （公式アドオンのレポート結果。動画名×媒体でCVを結合）
 * 列は1行目の見出しで判定する。
 */
var SHEETS = [
  { name: '直近7日',       media: 'Google', period: '7d' },
  { name: '前日',          media: 'Google', period: 'yesterday' },
  { name: 'Meta_直近7日',  media: 'Meta',   period: '7d' },
  { name: 'Meta_前日',     media: 'Meta',   period: 'yesterday' }
];
// GA4（公式アドオン GA4 Reports Builder が書き出す）。行: eventName / 動画名(utm_content) / 流入元(utm_source) / eventCount
var GA_SHEETS = [
  { name: 'GA7d', period: '7d' },
  { name: 'GA1d', period: 'yesterday' }
];
var GA_START_ROW = 16;
var GA_SOURCE_MAP = { google: 'Google', youtube: 'Google', facebook: 'Meta', fb: 'Meta', meta: 'Meta', instagram: 'Meta' };
var COLMAP = {
  '動画名': 'video', '動画タイトル': 'video', 'インプレッション': 'impressions', 'クリック': 'clicks',
  '消化額': 'cost', '3秒視聴率': 'hook3s', '視聴率': 'viewRate', '25%再生率': 'p25', '50%再生率': 'p50',
  '75%再生率': 'p75', '100%再生率': 'p100'
};

// 動画名の揺れをならす（拡張子と前後の空白を除く）。広告側とGA4(utm_content)の名前を一致させるため
function normName_(v) { return String(v).trim().replace(/\.(mp4|mov|jpg|jpeg|png|gif)$/i, ''); }

function readSheet_(ss, name) {
  var sh = ss.getSheetByName(name);
  if (!sh || sh.getLastRow() < 2) return null;
  return sh.getDataRange().getValues();
}

function doGet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var rows = [];
  var index = {};
  SHEETS.forEach(function (s) {
    var values = readSheet_(ss, s.name);
    if (!values) return;
    var keys = values[0].map(function (h) { return COLMAP[String(h).trim()] || null; });
    for (var i = 1; i < values.length; i++) {
      var o = { period: s.period, media: s.media };
      keys.forEach(function (k, j) {
        if (!k) return;
        var v = values[i][j];
        o[k] = (k === 'video') ? normName_(v) : (v === '' ? null : Number(v));
      });
      if (!o.video) continue;
      rows.push(o);
      index[o.period + '\u001f' + o.media + '\u001f' + o.video] = o;
    }
  });
  // GA4の自社CVを、期間×媒体×動画名で結合（言語違いのイベントは合算）
  GA_SHEETS.forEach(function (s) {
    var sh = ss.getSheetByName(s.name);
    if (!sh || sh.getLastRow() < GA_START_ROW) return;
    var values = sh.getRange(GA_START_ROW, 1, sh.getLastRow() - GA_START_ROW + 1, 4).getValues();
    var acc = {};
    values.forEach(function (r) {
      var ev = String(r[0]), video = normName_(r[1]);
      var media = GA_SOURCE_MAP[String(r[2]).toLowerCase()];
      if (!media || !video || video === '(not set)') return;
      var k = media + '\u001f' + video;
      if (!acc[k]) acc[k] = { media: media, video: video, role: 0, pay: 0 };
      if (ev.indexOf('createrole_') === 0) acc[k].role += Number(r[3]) || 0;
      else if (ev.indexOf('firstpayment_') === 0) acc[k].pay += Number(r[3]) || 0;
    });
    Object.keys(acc).forEach(function (k) {
      var g = acc[k];
      var key = s.period + '\u001f' + g.media + '\u001f' + g.video;
      var o = index[key];
      if (!o) { o = { period: s.period, media: g.media, video: g.video }; rows.push(o); index[key] = o; }
      o.createRole = g.role;
      o.firstpay = g.pay;
    });
  });
  var out = { updated: Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd HH:mm'), rows: rows };
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}
