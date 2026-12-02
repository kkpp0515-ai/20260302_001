// ===== 設定 =====
window.VM_CONFIG = {
  // Apps Script Webアプリ（Code.gs をデプロイしたURL）。空のままだと sample-data.json を表示します。
  DATA_URL: '',
  // スプレッドシート「ウェブに公開」のCSV読み込み（DATA_URL が空のときに使う）。Metaのシートを作ったら gid を足す
  PUB_BASE: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vT35BCt_dQf8rVM68WnrEh5hpL5oUGsdtGm_TX17D6nWObkFjXy0zFPUSG3PCChddncsSjmOel0EhDq/pub',
  SHEETS: [
    { gid: '1924485869', media: 'Google', period: '7d' },        // 直近7日
    { gid: '515741272',  media: 'Google', period: 'yesterday' }, // 前日
  ],
  GA_SHEETS: [
    { gid: '377283646', period: '7d' },        // GA7d
    { gid: '650789547', period: 'yesterday' }, // GA1d
  ],
  // 合言葉をかける場合は、合言葉の SHA-256（16進）を入れる。空なら合言葉なし。
  // 作り方: echo -n "合言葉" | sha256sum
  PASSWORD_SHA256: '',
  // コスト・CPC・CPAなどの金額列を出すか（クリエイターに見せないなら false）
  SHOW_COST: true,
};
