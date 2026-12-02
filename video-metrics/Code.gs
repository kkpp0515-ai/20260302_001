/**
 * スプレッドシート → JSON を返すWebアプリ（Video Metrics ページ用）
 * 使い方:
 *  1. データが入っているスプレッドシートを開き「拡張機能 > Apps Script」にこのコードを貼る
 *  2. 「デプロイ > 新しいデプロイ > ウェブアプリ」実行ユーザー=自分 / アクセス=全員（URLを知る人のみ）
 *  3. 発行されたURLを config.js の DATA_URL に貼る
 * 読み込むシート名:
 *   Google: 「直近7日」「前日」（Google広告スクリプトが書き出すシート）
 *   Meta  : 「Meta_直近7日」「Meta_前日」
 * 列は1行目の見出しで判定。消化額列（「消化額」）があれば cost として返す。
 */
var SHEETS = [
  { name: '直近7日',       media: 'Google', period: '7d' },
  { name: '前日',          media: 'Google', period: 'yesterday' },
  { name: 'Meta_直近7日',  media: 'Meta',   period: '7d' },
  { name: 'Meta_前日',     media: 'Meta',   period: 'yesterday' }
];
var COLMAP = {
  '動画名': 'video', '動画タイトル': 'video', 'インプレッション': 'impressions',
  '3秒視聴率': 'hook3s', '視聴率': 'viewRate', '25%再生率': 'p25', '50%再生率': 'p50',
  '75%再生率': 'p75', '100%再生率': 'p100', 'コンバージョン': 'cv', 'CV': 'cv', '消化額': 'cost'
};

function doGet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var rows = [];
  SHEETS.forEach(function (s) {
    var sh = ss.getSheetByName(s.name);
    if (!sh || sh.getLastRow() < 2) return;
    var values = sh.getDataRange().getValues();
    var keys = values[0].map(function (h) { return COLMAP[String(h).trim()] || null; });
    for (var i = 1; i < values.length; i++) {
      var o = { period: s.period, media: s.media };
      keys.forEach(function (k, j) {
        if (!k) return;
        var v = values[i][j];
        o[k] = (k === 'video') ? String(v) : (v === '' ? null : Number(v));
      });
      if (o.video) rows.push(o);
    }
  });
  var out = { updated: Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd HH:mm'), rows: rows };
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}
