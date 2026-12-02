// ===== 設定 =====
window.VM_CONFIG = {
  // Apps Script Webアプリ（Code.gs をデプロイしたURL）。空のままだと sample-data.json を表示します。
  DATA_URL: '',
  // 合言葉をかける場合は、合言葉の SHA-256（16進）を入れる。空なら合言葉なし。
  // 作り方: echo -n "合言葉" | sha256sum
  PASSWORD_SHA256: '',
  // コスト・CPC・CPAなどの金額列を出すか（クリエイターに見せないなら false）
  SHOW_COST: true,
};
