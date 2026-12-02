/**
 * スプレッドシート → JSON を返すWebアプリ（Video Metrics ページ用）
 * 使い方:
 *  1. データのあるスプレッドシートを開き「拡張機能 > Apps Script」にこのコードを貼る
 *  2. 「デプロイ > 新しいデプロイ > ウェブアプリ」実行ユーザー=自分 / アクセス=全員（URLを知る人のみ）
 *  3. 発行されたURLを video-metrics/config.js の DATA_URL に貼る
 * 読み込むシート:
 *   Google広告 : 「直近7日」「前日」       （広告スクリプトが書き出す）
 *   Meta       : 「Meta_直近7日」「Meta_前日」
 *   GA4(自社CV): 「GA_直近7日」「GA_前日」   （ga4_to_sheet.gs が書き出す。動画名×媒体でCVを結合）
 * 列は1行目の見出しで判定する。
 */
var SHEETS = [
  { name: '直近7日',       media: 'Google', period: '7d' },
  { name: '前日',          media: 'Google', period: 'yesterday' },
  { name: 'Meta_直近7日',  media: 'Meta',   period: '7d' },
  { name: 'Meta_前日',     media: 'Meta',   period: 'yesterday' }
];
var GA_SHEETS = [
  { name: 'GA_直近7日', period: '7d' },
  { name: 'GA_前日',    period: 'yesterday' }
];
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
  // GA4の自社CVを、期間×媒体×動画名で結合
  GA_SHEETS.forEach(function (s) {
    var values = readSheet_(ss, s.name);
    if (!values) return;
    for (var i = 1; i < values.length; i++) {
      var video = normName_(values[i][0]), media = String(values[i][1]);
      var o = index[s.period + '\u001f' + media + '\u001f' + video];
      if (!o) { o = { period: s.period, media: media, video: video }; rows.push(o); index[s.period + '\u001f' + media + '\u001f' + video] = o; }
      o.createRole = Number(values[i][2]) || 0;
      o.firstpay = Number(values[i][3]) || 0;
    }
  });
  var out = { updated: Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd HH:mm'), rows: rows };
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}
