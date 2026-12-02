/**
 * GA4 → スプレッドシート（自社計測CVを動画名ごとに書き出す）Apps Script
 * 使い方:
 *  1. データのスプレッドシートを開き「拡張機能 > Apps Script」にこのコードを貼る
 *  2. 左の「サービス」(+)から「Google Analytics Data API」(AnalyticsData) を追加
 *  3. 下の CONFIG を自分の環境に合わせて書き換え、main を1回実行して承認
 *  4. トリガー（時計アイコン）で main を「毎日」に設定
 * 出力シート: 「GA_直近7日」「GA_前日」（列: 動画名 / 媒体 / キャラ作成 / 初回課金）
 */
var CONFIG = {
  PROPERTY_ID: '000000000',            // GA4のプロパティID（数字）
  VIDEO_DIMENSION: 'sessionManualAdContent', // 動画名が入っているディメンション（utm_content なら既定のまま）
  SOURCE_DIMENSION: 'sessionSource',   // 媒体の判定に使う（utm_source）
  EVENT_ROLE: 'create_role',           // キャラ作成のイベント名
  EVENT_FIRSTPAY: 'first_pay',         // 初回課金のイベント名
  // utm_source の値 → 媒体名
  SOURCE_MAP: { google: 'Google', youtube: 'Google', facebook: 'Meta', fb: 'Meta', meta: 'Meta', instagram: 'Meta' }
};

function main() {
  writeGa_('GA_直近7日', '7daysAgo', 'yesterday');
  writeGa_('GA_前日', 'yesterday', 'yesterday');
}

function writeGa_(sheetName, start, end) {
  var request = {
    dateRanges: [{ startDate: start, endDate: end }],
    dimensions: [{ name: CONFIG.VIDEO_DIMENSION }, { name: CONFIG.SOURCE_DIMENSION }, { name: 'eventName' }],
    metrics: [{ name: 'eventCount' }],
    dimensionFilter: { filter: { fieldName: 'eventName',
      inListFilter: { values: [CONFIG.EVENT_ROLE, CONFIG.EVENT_FIRSTPAY] } } },
    limit: 100000
  };
  var res = AnalyticsData.Properties.runReport(request, 'properties/' + CONFIG.PROPERTY_ID);
  var map = {};
  (res.rows || []).forEach(function (r) {
    var video = r.dimensionValues[0].value;
    var media = CONFIG.SOURCE_MAP[String(r.dimensionValues[1].value).toLowerCase()];
    var ev = r.dimensionValues[2].value;
    if (!media || !video || video === '(not set)') return;
    var key = video + '\u001f' + media;
    if (!map[key]) map[key] = { video: video, media: media, role: 0, pay: 0 };
    var n = Number(r.metricValues[0].value);
    if (ev === CONFIG.EVENT_ROLE) map[key].role += n; else map[key].pay += n;
  });
  var out = [['動画名', '媒体', 'キャラ作成', '初回課金']];
  Object.keys(map).forEach(function (k) { var o = map[k]; out.push([o.video, o.media, o.role, o.pay]); });
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(sheetName) || ss.insertSheet(sheetName);
  sh.clear();
  sh.getRange(1, 1, out.length, 4).setValues(out);
}
