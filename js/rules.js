// 制度の数字はすべてここに集約する。税制改正があったらこのファイルだけ直す。
// 対象: 2026年分（令和8年分）の所得。単位は円。
// 給与収入のみの人を前提とした「目安」。
window.RULES = {
  year: 2026,
  yearLabel: "2026年（令和8年）分",
  checkedAt: "2026年11月",

  // 給与所得控除（低い収入帯）：最低保障69万円＋特例5万円＝74万円
  kyuyoShotokuKojoMin: 740000,

  // 本人の所得税がかかり始めるライン（給与収入のみ）
  incomeTaxFree: 1780000,

  // 親の扶養控除：子の合計所得62万円以下 ＝ 給与収入136万円以下
  fuyoLimit: 1360000,

  // 19〜22歳：特定親族特別控除（親の控除が満額63万円のまま続く上限／控除がなくなる上限）
  tokuteiShinzokuFull: 1590000,
  tokuteiShinzokuEnd: 1970000,

  // 住民税がかかり始める目安（自治体で異なる）
  // 2026年の収入 → 2027年度（令和9年度）住民税。自治体確認例：112万円〜119万円
  residentTaxFrom: 1120000,
  residentTaxTo: 1190000,

  // 社会保険の扶養（年間の見込み収入）
  shahoFuyo: 1300000,
  shahoFuyo19to22: 1500000,

  // 副業の所得（収入−経費）がこれ以下なら、所得税の確定申告は原則不要（給与所得者）
  fukugyo20: 200000,

  // 所得が低い人の基礎控除（62万円＋特例42万円）
  kisoKojoLow: 1040000,

  sources: [
    { name: "国税庁 令和8年分 年末調整のしかた（パンフレット）", url: "https://www.nta.go.jp/publication/pamph/gensen/nencho2026/pdf/301.pdf" },
    { name: "財務省 令和8年度税制改正の大綱", url: "https://www.mof.go.jp/tax_policy/tax_reform/outline/fy2026/08taikou_01.htm" },
    { name: "日本年金機構（社会保険の扶養）", url: "https://www.nenkin.go.jp/" },
  ],
};

// 給与所得控除（2026年分の目安）。最低74万円、以降は従来の算式
window.kyuyoKojo = function (salary) {
  let k;
  if (salary <= 3600000) k = salary * 0.3 + 80000;
  else if (salary <= 6600000) k = salary * 0.2 + 440000;
  else if (salary <= 8500000) k = salary * 0.1 + 1100000;
  else k = 1950000;
  return Math.min(salary, Math.max(window.RULES.kyuyoShotokuKojoMin, k));
};

window.yen = (n) => Math.round(n).toLocaleString("ja-JP") + "円";
window.man = (n) => {
  const v = n / 10000;
  return (Number.isInteger(v) ? v : v.toFixed(1)) + "万円";
};
