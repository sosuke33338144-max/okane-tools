// 年収（給与収入）と年齢区分から「年収の壁」の判定一覧を返す
// age: "u19"（16〜18歳）, "19to22"（19〜22歳）, "23p"（23歳以上）
window.evaluateWalls = function (income, age, commute) {
  commute = commute || 0;
  const shahoIncome = income + commute; // 社会保険は交通費も含めて判定
  const R = window.RULES;
  const list = [];

  // 住民税（自治体で異なるため幅で判定）
  let st = income < R.residentTaxFrom ? "ok" : income <= R.residentTaxTo ? "warn" : "bad";
  list.push({
    amount: R.residentTaxFrom,
    label: `約${man(R.residentTaxFrom)}〜${man(R.residentTaxTo)}`,
    title: "あなたに住民税がかかり始める",
    detail: "2026年の収入には翌年度（2027年度）の住民税がかかります。基準は自治体や扶養している人の有無で変わり、この幅の中でかかり始めることが多いです。年間数千円〜のイメージです。",
    who: "本人",
    status: st,
  });

  // 親の扶養控除（所得62万円以下＝給与136万円以下）
  if (age === "19to22") {
    list.push({
      amount: R.fuyoLimit,
      label: man(R.fuyoLimit),
      title: "超えると親の「特定扶養控除」が「特定親族特別控除」に切り替わる",
      detail: `${man(R.tokuteiShinzokuFull)}までは親の所得税の控除額は63万円のままです。ただし親の住民税には影響が出る場合があります。`,
      who: "親",
      status: income <= R.fuyoLimit ? "ok" : "warn",
    });
  } else {
    list.push({
      amount: R.fuyoLimit,
      label: man(R.fuyoLimit),
      title: "超えると親の扶養控除がなくなる",
      detail: age === "u19" ? "親の控除（38万円）がなくなり、親の税金が増えます。" : "23歳以上は扶養控除38万円（同居老親等を除く）。超えると親の税金が増えます。",
      who: "親",
      status: income <= R.fuyoLimit ? "ok" : "bad",
    });
  }

  // 社会保険の扶養
  const shaho = age === "19to22" ? R.shahoFuyo19to22 : R.shahoFuyo;
  list.push({
    amount: shaho,
    label: man(shaho),
    title: "親の健康保険の扶養から外れる",
    detail: `交通費を含めた年収がこの金額「以上」見込まれると外れます${commute ? `（交通費込みで${yen(shahoIncome)}で判定）` : ""}。外れると自分で国民健康保険などに入る必要があり、年間十数万円以上の負担になることも。${age === "19to22" ? "19〜22歳は150万円未満が基準です。" : ""}`,
    who: "本人",
    status: shahoIncome < shaho ? "ok" : "bad",
  });

  // 19〜22歳：特定親族特別控除の減少と終了
  if (age === "19to22") {
    list.push({
      amount: R.tokuteiShinzokuFull,
      label: man(R.tokuteiShinzokuFull),
      title: "超えると親の控除が減り始める",
      detail: "ここを超えると親の控除（特定親族特別控除）が段階的に小さくなり、親の税金が少しずつ増えます。",
      who: "親",
      status: income <= R.tokuteiShinzokuFull ? "ok" : income <= R.tokuteiShinzokuEnd ? "warn" : "bad",
    });
    list.push({
      amount: R.tokuteiShinzokuEnd,
      label: man(R.tokuteiShinzokuEnd),
      title: "超えると親の控除がゼロになる",
      detail: "ちょうど197万円までは少し控除が残り、超えると親の控除がまったくなくなります。",
      who: "親",
      status: income <= R.tokuteiShinzokuEnd ? "ok" : "bad",
    });
  }

  // 本人の所得税
  list.push({
    amount: R.incomeTaxFree,
    label: man(R.incomeTaxFree),
    title: "超えるとあなたに所得税がかかり始める",
    detail: "この金額までは所得税0円の目安。超えた分に対して税金がかかります（超えた瞬間に大きく損するわけではありません）。",
    who: "本人",
    status: income <= R.incomeTaxFree ? "ok" : "bad",
  });

  // 判定に使う上限（この金額まではセーフ）。「未満」の壁は1円引く
  list.forEach((w) => {
    if (w.title.includes("健康保険")) w.cap = w.amount - 1 - commute;
    else if (w.title.includes("住民税")) w.cap = w.amount - 1;
    else w.cap = w.amount;
  });
  list.sort((a, b) => a.amount - b.amount);
  return list;
};

window.STATUS_TEXT = { ok: "セーフ", warn: "注意", bad: "超えている" };

window.renderWalls = function (el, list) {
  el.innerHTML = `<ul class="walls">${list
    .map(
      (w) => `<li>
        <div class="amt">${w.label}</div>
        <div class="desc"><span class="badge ${w.status}">${STATUS_TEXT[w.status]}</span><strong>${w.title}</strong>
        <small>影響：${w.who}　${w.detail}</small></div>
      </li>`
    )
    .join("")}</ul>`;
};
