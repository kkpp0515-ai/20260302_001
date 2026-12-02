/**
 * GA4 → スプレッドシート（自社計測CVを動画名ごとに書き出す）Apps Script
 * 使い方:
 *  1. データのスプレッドシートを開き「拡張機能 > Apps Script」にこのコードを貼る
 *  2. 左の「サービス」(+)から「Google Analytics Data API」(AnalyticsData) を追加
 *  3. 下の CONFIG を自分の環境に合わせて書き換え、main を1回実行して承認
 *  4. トリガー（時計アイコン）で main を「毎日」に設定
 * イベント名の規則: createrole_{媒体}_{タイトル}_{言語} / firstpayment_{媒体}_{タイトル}_{言語}（媒体=allが全媒体合計）
 * 出力シート: 「GA_直近7日」「GA_前日」（列: 動画名 / 媒体 / キャラ作成 / 初回課金）
 */
var CONFIG = {
  PROPERTY_ID: '225112672',            // GA4のプロパティID（pro-h5-g123-jp）
  // 動画名(utm_content)と媒体(utm_source)。新規ユーザーの流入元で見るため firstUser 系を使う。
  // セッション単位で見たい場合は 'sessionManualAdContent' / 'sessionSource' に変更
  VIDEO_DIMENSION: 'firstUserManualAdContent',
  SOURCE_DIMENSION: 'firstUserSource',
  // イベント名は createrole_{媒体}_{タイトル}_{言語} の形式。媒体が "all" のものが全媒体合計なので、
  // これだけを前方一致で集計（媒体別イベントも足すと二重計上になる）
  PREFIX_ROLE: 'createrole_all_',      // キャラ作成
  PREFIX_FIRSTPAY: 'firstpayment_all_', // 初回課金
  TITLE: 'hotd',                       // 対象タイトル（空なら全タイトル）
  // utm_source の値 → 媒体名
  SOURCE_MAP: { google: 'Google', youtube: 'Google', facebook: 'Meta', fb: 'Meta', meta: 'Meta', instagram: 'Meta' }
};

function main() {
  writeGa_('GA_直近7日', '7daysAgo', 'yesterday');
  writeGa_('GA_前日', 'yesterday', 'yesterday');
}

function fetchCount_(prefix, start, end) {
  var request = {
    dateRanges: [{ startDate: start, endDate: end }],
    dimensions: [{ name: CONFIG.VIDEO_DIMENSION }, { name: CONFIG.SOURCE_DIMENSION }],
    metrics: [{ name: 'eventCount' }],
    dimensionFilter: { filter: { fieldName: 'eventName',
      stringFilter: { matchType: 'BEGINS_WITH', value: prefix + (CONFIG.TITLE ? CONFIG.TITLE + '_' : '') } } },
    limit: 100000
  };
  return AnalyticsData.Properties.runReport(request, 'properties/' + CONFIG.PROPERTY_ID).rows || [];
}

function writeGa_(sheetName, start, end) {
  var map = {};
  [['role', CONFIG.PREFIX_ROLE], ['pay', CONFIG.PREFIX_FIRSTPAY]].forEach(function (t) {
    fetchCount_(t[1], start, end).forEach(function (r) {
      var video = r.dimensionValues[0].value;
      var media = CONFIG.SOURCE_MAP[String(r.dimensionValues[1].value).toLowerCase()];
      if (!media || !video || video === '(not set)') return;
      var key = video + '\u001f' + media;
      if (!map[key]) map[key] = { video: video, media: media, role: 0, pay: 0 };
      map[key][t[0]] += Number(r.metricValues[0].value);
    });
  });
  var out = [['動画名', '媒体', 'キャラ作成', '初回課金']];
  Object.keys(map).forEach(function (k) { var o = map[k]; out.push([o.video, o.media, o.role, o.pay]); });
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(sheetName) || ss.insertSheet(sheetName);
  sh.clear();
  sh.getRange(1, 1, out.length, 4).setValues(out);
}
