const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const im = k => "img/" + k + ".jpg";
const rub = n => n.toLocaleString("ru-RU").replace(/ /g, " ") + " ₽";
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- кому дарим ---------- */
const D = window.SITE_DATA;
const h = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const WHO = [];
for (const gift of D.gifts) {
  let group = WHO.find(row => row.t === gift.group);
  if (!group) { group = {t:gift.group,items:[]}; WHO.push(group); }
  group.items.push([gift.img,gift.n,gift.d,gift.p]);
}
let wi = 0, gi = 0;
const who = $("#who"), gimg = $("#gimg");
who.innerHTML = WHO.map((w, i) => `<button role="tab" type="button" aria-selected="${i === 0}" data-i="${i}">${h(w.t)}<i>${w.items.length}</i></button>`).join("");
function showGift(swap = true) {
  const w = WHO[wi], it = w.items[gi];
  const set = () => { gimg.src = it[0]; gimg.alt = "Торт с надписью: " + it[1]; gimg.classList.remove("fade"); };
  if (swap && !calm) { gimg.classList.add("fade"); setTimeout(set, 160); } else set();
  $("#gk").textContent = w.t + ", " + (gi + 1) + " из " + w.items.length;
  $("#gq").textContent = "«" + it[1] + "»";
  $("#gm").innerHTML = it[3] ? `${h(it[2])}, <b>${rub(it[3])}</b>` : `${h(it[2])}, цену назову по эскизу`;
  $("#gth").innerHTML = w.items.map((x, i) => `<button type="button" data-i="${i}" aria-label="${h(x[1])}" aria-current="${i === gi}"><img src="${h(x[0])}" alt="" loading="lazy"></button>`).join("");
}
who.onclick = e => { const b = e.target.closest("button"); if (!b) return; wi = +b.dataset.i; gi = 0; $$("button", who).forEach(x => x.setAttribute("aria-selected", x === b)); showGift(); };
$("#gth").onclick = e => { const b = e.target.closest("button"); if (!b) return; gi = +b.dataset.i; showGift(); };
$(".gp").onclick = () => { gi = (gi - 1 + WHO[wi].items.length) % WHO[wi].items.length; showGift(); };
$(".gn").onclick = () => { gi = (gi + 1) % WHO[wi].items.length; showGift(); };
$("#gorder").onclick = () => { const it = WHO[wi].items[gi]; ask(it[2].startsWith("Бенто 450") ? "Бенто" : it[2], it[1]); };
$("#gown").onclick = () => ask("Бенто, подарок: " + WHO[wi].t.toLowerCase(), "");
if (WHO.length) showGift(false); else $("#komu").hidden = true;

/* ---------- каталог ---------- */
const ITEMS = D.cat;
const KIND = {bento: "Бенто-торт", set: "Набор с капкейками", cup: "Капкейки и трайфлы", cake: "Торты и рулеты"};
const FILLS = ["Сникерс", "Красный бархат", "Вишня шоколад"];

const priceTxt = x => x.p ? rub(x.p) : "по эскизу";
let kc = "bento", kn = 12;
const kgrid = $("#kgrid"), kmore = $("#kmore");
function renderCat() {
  const list = ITEMS.filter(x => x.c === kc);
  kgrid.innerHTML = list.slice(0, kn).map(x => `<button class="card" type="button" data-k="${ITEMS.indexOf(x)}">
    <span class="ph"><img src="${h(x.i[0])}" alt="${h(x.n)}" loading="lazy"></span>
    <span class="tx"><span class="nm">${h(x.n)}</span><span class="mt">${x.c === "bento" ? "бенто, " : ""}${h(x.w)}</span><span class="pr">${priceTxt(x)}<span>Подробнее</span></span></span></button>`).join("");
  kmore.parentElement.hidden = list.length <= kn;
  kmore.textContent = "Показать ещё " + Math.min(12, list.length - kn);
}
$("#ktabs").onclick = e => { const b = e.target.closest("button"); if (!b) return; kc = b.dataset.c; kn = 12; $$("#ktabs button").forEach(x => x.setAttribute("aria-selected", x === b)); renderCat(); };
kmore.onclick = () => { kn += 12; renderCat(); };
renderCat();

/* ---------- карточка ---------- */
const dlg = $("#dlg"); let cur = null;
kgrid.onclick = e => { const b = e.target.closest(".card"); if (b) openItem(ITEMS[+b.dataset.k]); };
function openItem(x) {
  cur = x;
  $("#dk").textContent = KIND[x.c];
  $("#dn").textContent = x.c === "bento" ? "Бенто «" + x.n + "»" : x.n;
  $("#dp").innerHTML = priceTxt(x) + (x.w ? ` <small>${h(x.w)}</small>` : "");
  $("#dd").textContent = x.d;
  $("#dimg").src = x.i[0]; $("#dimg").alt = x.n;
  $("#dth").innerHTML = x.i.length > 1 ? x.i.map((k, j) => `<button type="button" data-k="${h(k)}" aria-pressed="${j === 0}" aria-label="Фото ${j + 1}"><img src="${h(k)}" alt=""></button>`).join("") : "";
  const hasFill = x.c === "bento" || x.c === "set" || x.own || x.n.includes("Доллар");
  $("#dfw").hidden = !hasFill;
  $("#dfill").innerHTML = FILLS.map((f, j) => `<label><input type="radio" name="dfill" value="${f}" ${j ? "" : "checked"}><span>${f}</span></label>`).join("");
  dlg.showModal();
}
$("#dth").onclick = e => { const b = e.target.closest("button"); if (!b) return; $("#dimg").src = b.dataset.k; $$("#dth button").forEach(x => x.setAttribute("aria-pressed", x === b)); };
$(".x", dlg).onclick = () => dlg.close();
dlg.onclick = e => { if (e.target === dlg) dlg.close(); };
$("#dask").onclick = () => {
  const f = $("#dfw").hidden ? null : ($('input[name="dfill"]:checked') || {}).value;
  dlg.close();
  ask((cur.c === "bento" ? "Бенто «" + cur.n + "»" : cur.n) + ", " + priceTxt(cur), "", f);
};

/* ---------- торт по весу ---------- */
const TIERS = [0,1].map(t => D.fmt.filter(row => row.tier === t));
const kgTxt = k => String(k).replace(".", ",") + " кг";
let flavor = D.fmt[0], pkg = 1.5;
$(".pr-calc").hidden = !flavor;
TIERS.forEach((list,t) => {
  const box = $("#pt" + (t + 1));
  box.closest(".pr-tier").hidden = !list.length;
  if (!list.length) return;
  const prices = new Set(list.map(row => row.p));
  const label = prices.size === 1 ? rub(list[0].p) : "По начинке";
  box.previousElementSibling.querySelector("b").textContent = label;
  box.setAttribute("aria-label", "Начинки, " + label);
  box.innerHTML = list.map(row => `<label><input type="radio" name="pfl" value="${D.fmt.indexOf(row)}" ${row===flavor?"checked":""}><span>${h(row.n)}${prices.size>1?" · "+rub(row.p):""}</span></label>`).join("");
});
function calc() {
  if (!flavor) return;
  $("#psost").innerHTML = `<b>${h(flavor.n)}:</b> ${h(flavor.d)}`;
  $("#pkg").textContent = kgTxt(pkg);
  const g = Math.round(pkg / 0.15);
  $("#pguest").textContent = `примерно на ${g - 2}–${g} гостей`;
  $("#psum").textContent = rub(Math.round(flavor.p * pkg));
  $("#pminus").disabled = pkg <= 1.5; $("#pplus").disabled = pkg >= 6;
}
$("#nachinki").addEventListener("change", e => { if (e.target.name === "pfl") { flavor = D.fmt[Number(e.target.value)]; calc(); } });
$("#pminus").onclick = () => { pkg = Math.max(1.5, pkg - 0.5); calc(); };
$("#pplus").onclick = () => { pkg = Math.min(6, pkg + 0.5); calc(); };
$("#pask").onclick = () => ask(`Торт ${kgTxt(pkg)}, ${rub(Math.round(flavor.p * pkg))} + декор`, undefined, flavor.n);
$("#pmaxi").onclick = () => ask([...$("#pmaxi").closest("article").querySelectorAll("h3,.pr-m,.pr-big")].map(el=>el.textContent).join(", "));
calc();

/* ---------- работы ---------- */
const ALLW = D.gallery;
let wf = "all", wn = 12;
const wgrid = $("#wgrid"), wmore = $("#wmore");
function renderWorks() {
  const l = wf === "all" ? ALLW : ALLW.filter(x => x.c === wf);
  wgrid.innerHTML = l.slice(0, wn).map(x => `<figure><img src="${h(x.img)}" alt="${{cake: "Торт", bento: "Бенто", cup: "Капкейки или трайфлы"}[x.c]} кондитера Татьяны" loading="lazy"></figure>`).join("");
  wmore.parentElement.hidden = l.length <= wn;
}
$("#wflt").onclick = e => { const b = e.target.closest("button"); if (!b) return; wf = b.dataset.f; wn = 12; $$("#wflt button").forEach(x => x.setAttribute("aria-pressed", x === b)); renderWorks(); };
wmore.onclick = () => { wn += 12; renderWorks(); };
renderWorks();

/* ---------- отзывы ---------- */
$("#rgrid").innerHTML = D.reviews.map(r => `<article class="rc"><p>${h(r.d)}</p><footer><img src="${h(r.img)}" alt="Торт из отзыва" loading="lazy"><span><b>${h(r.n)}</b>${h(r.via)}</span></footer></article>`).join("");
$("#faq").innerHTML = D.faq.map((q,i) => `<details ${i?"":"open"}><summary>${h(q.n)}</summary><p>${h(q.d)}</p></details>`).join("");
/* ---------- заявка ---------- */
const LEAD_URL = "https://script.google.com/macros/s/AKfycby3_mdaCfx-Kv0MWD1RiwXnmTO47GtAS9zrH0WZsPcyeEGYHIRrXQjAU_EtMCfIypOW/exec";
const form = $("#form"), sent = $("#sent"), failed = $("#failed"), sendBtn = form.querySelector('[type="submit"]');
function ask(kind, text, fill) {
  const f = form.elements;
  f.kind.value = kind; if (text !== undefined) f.text.value = text;
  if (fill) {
    let r = $$('input[name="fill"]', form).find(x => x.value === fill);
    if (!r) { const l = document.createElement("label"); l.innerHTML = '<input type="radio" name="fill"><span></span>'; r = l.firstChild; r.value = fill; l.lastChild.textContent = fill; $("#pfill").insertBefore(l, $("#pfill").lastElementChild); }
    r.checked = true;
  }
  sent.hidden = failed.hidden = true;
  $("#zakaz").scrollIntoView({behavior: calm ? "auto" : "smooth"});
  f.kind.classList.add("hit"); setTimeout(() => f.kind.classList.remove("hit"), 1600);
}
form.addEventListener("input", e => { if (e.target.setCustomValidity) e.target.setCustomValidity(""); sent.hidden = failed.hidden = true; });
form.addEventListener("submit", async e => {
  e.preventDefault(); if (sendBtn.disabled) return;
  const f = form.elements;
  if (f.name.value.trim().length < 2) f.name.setCustomValidity("Укажите имя.");
  if (!/^(?:[78]\d{10}|\d{10})$/.test(f.phone.value.replace(/\D/g, ""))) f.phone.setCustomValidity("Проверьте номер телефона.");
  if (!form.reportValidity()) return;
  const comment = f.comment.value.trim().replace(/\s*\n\s*/g, "; ");
  const details = ["Макет torty-samara", f.kind.value.trim(), f.text.value.trim() && "надпись: " + f.text.value.trim(), f.fill.value && "начинка: " + f.fill.value, f.when.value.trim() && "когда: " + f.when.value.trim(), f.how.value, comment].filter(Boolean).join(", ");
  const payload = {site: location.hostname, name: f.name.value.trim(), phone: f.phone.value.trim(), details, comment, website: f.website.value};
  sendBtn.disabled = true; sendBtn.textContent = "Отправляем…"; sent.hidden = failed.hidden = true;
  try {
    const r = await fetch(LEAD_URL, {method: "POST", headers: {"Content-Type": "text/plain;charset=utf-8"}, body: JSON.stringify(payload), signal: AbortSignal.timeout(20000)});
    if (!r.ok || (await r.json()).ok !== true) throw new Error("lead");
    form.reset(); sent.hidden = false;
  } catch { failed.hidden = false; }
  finally { sendBtn.textContent = "Отправить заявку"; sendBtn.disabled = false; }
});
