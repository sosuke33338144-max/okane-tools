// 共通のヘッダー・フッター・出典を差し込む
(function () {
  const root = document.body.dataset.root || ".";
  const header = document.createElement("header");
  header.className = "site";
  header.innerHTML = `<div class="inner">
    <a class="logo" href="${root}/index.html">学生のお金計算</a>
    <nav><a href="${root}/tools/kabe.html">年収の壁</a><a href="${root}/tools/jikyu.html">時給</a><a href="${root}/tools/kakutei.html">確定申告</a></nav>
  </div>`;
  document.body.prepend(header);

  const R = window.RULES;
  const footer = document.createElement("footer");
  footer.className = "site";
  footer.innerHTML = `<div class="inner">
    <p>このサイトの計算は${R.yearLabel}の制度にもとづく目安です（${R.checkedAt}時点で確認）。実際の税額や扶養の判定は、勤務先・税務署・お住まいの市区町村・保険者の案内で確認してください。</p>
    <p>参考：${R.sources.map((s) => `<a href="${s.url}" target="_blank" rel="noopener">${s.name}</a>`).join(" / ")}</p>
    <p>© 学生のお金計算</p>
  </div>`;
  document.body.append(footer);
})();
