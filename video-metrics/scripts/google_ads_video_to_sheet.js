/**
 * Google広告 動画指標 → スプレッドシート 自動書き出し（広告スクリプト用）
 * 使い方:
 *  1. 書き出し先のスプレッドシートを作り、URLを SPREADSHEET_URL に貼る
 *  2. Google広告「ツールと設定 > 一括操作 > スクリプト」に貼り付けて承認→実行
 *  3. スケジュールを「毎日」にする
 * 出力: シート「直近7日」「前日」を毎回上書き（動画単位）
 */
var SPREADSHEET_URL = 'ここにスプレッドシートのURLを貼る';

var HEADER = ['動画ID', '動画タイトル', 'インプレッション', 'クリック', '消化額', '視聴数', '視聴率',
  '25%再生率', '50%再生率', '75%再生率', '100%再生率'];

function main() {
  var ss = SpreadsheetApp.openByUrl(SPREADSHEET_URL);
  writeSheet(ss, '直近7日', 'LAST_7_DAYS');
  writeSheet(ss, '前日', 'YESTERDAY');
}

function writeSheet(ss, name, range) {
  var sheet = ss.getSheetByName(name) || ss.insertSheet(name);
  var query =
    'SELECT video.id, video.title, metrics.impressions, metrics.clicks, metrics.cost_micros, ' +
    'metrics.video_views, metrics.video_quartile_p25_rate, metrics.video_quartile_p50_rate, ' +
    'metrics.video_quartile_p75_rate, metrics.video_quartile_p100_rate ' +
    'FROM video WHERE segments.date DURING ' + range + ' AND metrics.impressions > 0 ' +
    'ORDER BY metrics.impressions DESC';

  // 同じ動画が複数行返るため、動画IDで集計（率はインプレッション加重）
  var map = {};
  var rows = AdsApp.search(query);
  while (rows.hasNext()) {
    var r = rows.next();
    var id = r.video.id;
    var m = r.metrics;
    var imp = Number(m.impressions);
    if (!map[id]) {
      map[id] = { title: r.video.title, imp: 0, clicks: 0, cost: 0, views: 0, p25: 0, p50: 0, p75: 0, p100: 0 };
    }
    var o = map[id];
    o.imp += imp;
    o.clicks += Number(m.clicks);
    o.cost += Number(m.costMicros) / 1000000;
    o.views += Number(m.videoViews);
    o.p25 += Number(m.videoQuartileP25Rate) * imp;
    o.p50 += Number(m.videoQuartileP50Rate) * imp;
    o.p75 += Number(m.videoQuartileP75Rate) * imp;
    o.p100 += Number(m.videoQuartileP100Rate) * imp;
  }

  var out = [HEADER];
  Object.keys(map).forEach(function (id) {
    var o = map[id];
    out.push([id, o.title, o.imp, o.clicks, o.cost, o.views, o.imp ? o.views / o.imp : 0,
      o.imp ? o.p25 / o.imp : 0, o.imp ? o.p50 / o.imp : 0,
      o.imp ? o.p75 / o.imp : 0, o.imp ? o.p100 / o.imp : 0]);
  });

  sheet.clear();
  sheet.getRange(1, 1, out.length, HEADER.length).setValues(out);
  if (out.length > 1) {
    sheet.getRange(2, 7, out.length - 1, 5).setNumberFormat('0.0%');
  }
}
