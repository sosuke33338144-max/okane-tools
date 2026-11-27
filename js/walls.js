// 年収（給与収入）と年齢区分から「年収の壁」の判定一覧を返す
// age: "u19"（16〜18歳）, "19to22"（19〜22歳）, "23p"（23歳以上）
window.evaluateWalls = function (income, age) {
  const R = window.RULES;
  const list = [];

  // 住民税（自治体で異なるため幅で判定）
  let st = income < R.residentTaxFrom ? "ok" : income <= R.residentTaxTo ? "warn" : "bad";
  list.push({
    amount: R.residentTaxFrom,
    label: `約${man(R.residentTaxFrom)}〜${man(R.residentTaxTo)}`,
    title: "あなたに住民税がかかり始める",
    detail: "自治体によって基準が少し違います。年間数千円〜のイメージです。",
    who: "本人",
    status: st,
  });

  // 親の扶養控除（所得62万円以下＝給与136万円以下）
  if (age === "19to22") {
    list.push({
      amount: R.fuyoLimit,
      label: man(R.fuyoLimit),
      title: "親の「特定扶養控除」から「特定親族特別控除」に切り替わる",
      detail: `${man(R.tokuteiShinzokuFull)}までは親の控除額は63万円のままなので、親の税金は増えません。`,
      who: "親",
      status: income <= R.fuyoLimit ? "ok" : "warn",
    });
  } else {
    list.push({
      amount: R.fuyoLimit,
      label: man(R.fuyoLimit),
      title: "親の扶養控除がなくなる",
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
    title: "親の社会保険（健康保険）の扶養から外れる",
    detail: `この金額「以上」の年収が見込まれると、自分で国民健康保険・国民年金に入る必要があり、年間数十万円の負担になることも。${age === "19to22" ? "19〜22歳は150万円未満が基準です。" : ""}`,
    who: "本人",
    status: income < shaho ? "ok" : "bad",
  });

  // 19〜22歳：特定親族特別控除の減少と終了
  if (age === "19to22") {
    list.push({
      amount: R.tokuteiShinzokuFull,
      label: man(R.tokuteiShinzokuFull),
      title: "親の控除が減り始める",
      detail: "ここを超えると親の控除（特定親族特別控除）が段階的に小さくなり、親の税金が少しずつ増えます。",
      who: "親",
      status: income <= R.tokuteiShinzokuFull ? "ok" : income <= R.tokuteiShinzokuEnd ? "warn" : "bad",
    });
    list.push({
      amount: R.tokuteiShinzokuEnd,
      label: man(R.tokuteiShinzokuEnd),
      title: "親の控除がゼロになる",
      detail: "親の控除がまったくなくなります。",
      who: "親",
      status: income <= R.tokuteiShinzokuEnd ? "ok" : "bad",
    });
  }

  // 本人の所得税
  list.push({
    amount: R.incomeTaxFree,
    label: man(R.incomeTaxFree),
    title: "あなたに所得税がかかり始める",
    detail: "超えた分に対して税金がかかります（超えた瞬間に大きく損するわけではありません）。",
    who: "本人",
    status: income <= R.incomeTaxFree ? "ok" : "bad",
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
