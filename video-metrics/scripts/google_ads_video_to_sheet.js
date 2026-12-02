/**
 * Google広告 クリエイティブ別指標 → スプレッドシート 自動書き出し（広告スクリプト用）
 * 広告名＝素材のファイル名 という運用に合わせ、広告名ごとに集計します（画像・動画どちらも出力）。
 * 使い方:
 *  1. 書き出し先のスプレッドシートを作り、URLを SPREADSHEET_URL に貼る
 *  2. Google広告「ツールと設定 > 一括操作 > スクリプト」に貼り付けて承認→実行
 *  3. スケジュールを「毎日」にする
 * 出力: シート「直近7日」「前日」を毎回上書き（広告名単位）
 * 再生率は動画広告のみ入ります（画像広告は空欄）。
 */
var SPREADSHEET_URL = 'ここにスプレッドシートのURLを貼る';

var HEADER = ['動画名', 'インプレッション', 'クリック', '消化額', '視聴数', '視聴率',
  '25%再生率', '50%再生率', '75%再生率', '100%再生率'];

function main() {
  var ss = SpreadsheetApp.openByUrl(SPREADSHEET_URL);
  writeSheet(ss, '直近7日', 'LAST_7_DAYS');
  writeSheet(ss, '前日', 'YESTERDAY');
}

function writeSheet(ss, name, range) {
  var sheet = ss.getSheetByName(name) || ss.insertSheet(name);
  var query =
    'SELECT ad_group_ad.ad.name, metrics.impressions, metrics.clicks, metrics.cost_micros, ' +
    'metrics.video_view_rate, metrics.video_quartile_p25_rate, metrics.video_quartile_p50_rate, ' +
    'metrics.video_quartile_p75_rate, metrics.video_quartile_p100_rate ' +
    'FROM ad_group_ad WHERE segments.date DURING ' + range + ' AND metrics.impressions > 0';

  // 同じ広告名が複数のキャンペーン・広告グループに出るため、広告名で集計（率はインプレッション加重）
  var map = {};
  var rows = AdsApp.search(query);
  while (rows.hasNext()) {
    var r = rows.next();
    var key = r.adGroupAd.ad.name;
    if (!key) continue;
    var m = r.metrics;
    var imp = Number(m.impressions);
    if (!map[key]) map[key] = { imp: 0, clicks: 0, cost: 0, views: 0, p25: 0, p50: 0, p75: 0, p100: 0 };
    var o = map[key];
    o.imp += imp;
    o.clicks += Number(m.clicks);
    o.cost += Number(m.costMicros) / 1000000;
    o.views += Number(m.videoViewRate) * imp; // 視聴数 = 視聴率×インプレッション
    o.p25 += Number(m.videoQuartileP25Rate) * imp;
    o.p50 += Number(m.videoQuartileP50Rate) * imp;
    o.p75 += Number(m.videoQuartileP75Rate) * imp;
    o.p100 += Number(m.videoQuartileP100Rate) * imp;
  }

  var out = [HEADER];
  Object.keys(map).forEach(function (key) {
    var o = map[key];
    var isVideo = o.views > 0 || o.p25 > 0;
    out.push([key, o.imp, o.clicks, o.cost,
      isVideo ? Math.round(o.views) : '', isVideo ? o.views / o.imp : '',
      isVideo ? o.p25 / o.imp : '', isVideo ? o.p50 / o.imp : '',
      isVideo ? o.p75 / o.imp : '', isVideo ? o.p100 / o.imp : '']);
  });
  out.sort(function (a, b) { return (b[1] || 0) - (a[1] || 0); });
  // sortで見出し行が崩れないよう、見出しを先頭へ戻す
  out = [HEADER].concat(out.filter(function (row) { return row !== HEADER; }));

  sheet.clear();
  sheet.getRange(1, 1, out.length, HEADER.length).setValues(out);
  if (out.length > 1) {
    sheet.getRange(2, 6, out.length - 1, 5).setNumberFormat('0.0%');
  }
}
