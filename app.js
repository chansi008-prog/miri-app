"use strict";
const KEY = "miri-data", APP_VER = "v2.0";
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/* ---------- 저장 ---------- */
const HOME0 = { p: 2, baby: 0, fem: 1, pet: 0, med: 0, car: 1, d: 3 };
const LIMIT = { p: [1, 12], baby: [0, 4], fem: [0, 8], pet: [0, 6], med: [0, 1], car: [0, 1], d: [1, 60] };
const PLACES = ["집", "대피 가방", "차"];
const isDate = s => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(new Date(s + "T00:00"));
const int = (v, a, b, dflt) => Number.isFinite(+v) ? Math.min(b, Math.max(a, Math.round(+v))) : dflt;

// 저장된 값이나 불러온 파일을 믿을 수 있는 모양으로 다듬는다
function clean(raw) {
  const r = raw && typeof raw === "object" ? raw : {}, home = {};
  for (const k in HOME0) home[k] = int(r.home?.[k] ?? HOME0[k], ...LIMIT[k], HOME0[k]);
  const custom = (Array.isArray(r.custom) ? r.custom : []).filter(c => c && /^c[a-z0-9]+$/.test(c.id) && c.name)
    .map(c => ({ id: c.id, name: String(c.name).slice(0, 40), cat: CATS.some(x => x.id === c.cat) ? c.cat : "tool", unit: String(c.unit || "개").slice(0, 6), n: int(c.n, 1, 999, 1) }));
  const ids = new Set([...ITEMS, ...custom].map(i => i.id)), lots = {}, flags = o => Object.fromEntries(Object.keys(o || {}).filter(k => ids.has(k) && o[k]).map(k => [k, 1]));
  for (const id of ids) {
    const a = (Array.isArray(r.lots?.[id]) ? r.lots[id] : []).filter(l => l && +l.q > 0)
      .map(l => ({ id: /^[a-z0-9]+$/.test(l.id) ? l.id : uid(), q: int(l.q, 1, 9999, 1), exp: isDate(l.exp) ? l.exp : null, place: PLACES.includes(l.place) ? l.place : "집", cal: l.cal ? 1 : 0 }));
    if (a.length) lots[id] = a;
  }
  return { v: 1, setup: !!r.setup, home, lots, custom, bag: flags(r.bag), skip: flags(r.skip), lead: int(r.lead, 7, 90, 30), level: int(r.level, 1, 3, 1), off: Object.fromEntries(SITS.filter(x => r.off?.[x.id]).map(x => [x.id, 1])), hideInstall: !!r.hideInstall };
}
let db;
try { db = clean(JSON.parse(localStorage.getItem(KEY))); } catch (e) { db = clean(null); }
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { toast("저장하지 못했어요. 휴대폰 저장 공간을 확인해 주세요."); }
  setBadge();
}

/* ---------- 날짜 ---------- */
const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const at = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const today = () => at(ymd(new Date()));
const left = s => Math.round((at(s) - today()) / 864e5);
const shift = (s, n) => { const d = at(s); d.setDate(d.getDate() + n); return ymd(d); };
function addMonths(n) { const d = today(), day = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n); d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return ymd(d); }
const dot = s => s.replace(/-/g, ". ");

/* ---------- 물품 계산 ---------- */
const all = () => [...ITEMS, ...db.custom.map(c => ({ ...c, exp: 1, mine: 1, need: () => c.n, basis: "직접 정한 수량", pick: "" }))];
const item = id => all().find(i => i.id === id);
const label = i => i.short || i.name;
const need = (i, lv = db.level) => db.skip[i.id] || tier(i) > lv || offSit(i) ? 0 : i.need({ ...db.home, lv });
const USED = {};      // 물품마다 어느 재난에 쓰이는지
SITS.forEach(s => [...s.must, ...s.nice].forEach(([id]) => (USED[id] ||= []).push(s.id)));
const offSit = i => tier(i) === 3 && !i.bag && !!USED[i.id] && USED[i.id].every(x => db.off[x]);   // 고르지 않은 재난에만 쓰는 물품
const sits = () => SITS.filter(s => !db.off[s.id]);
const kinds = (lv, s) => (s ? [...s.must, ...s.nice].map(([id]) => item(id)) : all()).filter(i => need(i, lv) > 0).length;   // s를 주면 그 재난의 물품만 센다
const levelName = n => LEVELS[n - 1].name;
const lotsOf = id => db.lots[id] || [];
const dead = (i, l) => !i.check && l.exp && left(l.exp) < 0;       // 기한이 지난 것은 재고로 세지 않는다
const have = i => lotsOf(i.id).reduce((s, l) => s + (dead(i, l) ? 0 : l.q), 0);
const short = i => Math.max(0, need(i) - have(i));
const ready = i => need(i) > 0 && short(i) === 0;
const byExp = (a, b) => (a.exp || "9999") < (b.exp || "9999") ? -1 : 1;
function alerts() {   // 기한이 지났거나 알림 기간 안에 든 것
  return all().flatMap(i => lotsOf(i.id).filter(l => l.exp && left(l.exp) <= db.lead).map(l => ({ i, l, n: left(l.exp) }))).sort((a, b) => a.n - b.n);
}
const noDate = i => i.exp && !i.mine && lotsOf(i.id).some(l => !l.exp);   // 기한이 있어야 하는데 안 적은 것
function sitStat(s, key = "must") {
  const a = s[key].map(([id]) => item(id)).filter(i => need(i) > 0);
  return { n: a.filter(ready).length, m: a.length };
}
function days() {     // 지금 있는 것으로 며칠을 버티는지
  const h = db.home, g = id => have(item(id));
  return { water: Math.floor((g("water") * 2 + g("waterS") / 2) / ((h.p + h.baby) * 3) + 1e-9), food: Math.floor((g("rice") + g("noodle") + g("cracker")) / (h.p * 3)), toilet: Math.floor(g("toiletbag") / (h.p * 5)) };
}
const expText = (i, n) => i.check ? (n < 0 ? `점검 ${-n}일 지남` : n === 0 ? "오늘 점검" : `점검 ${n}일 전`) : n < 0 ? `${-n}일 지남` : n === 0 ? "오늘까지" : `${n}일 남음`;
const tone = n => n < 0 ? "bad" : n <= db.lead ? "warn" : "";
function setBadge() {
  const n = alerts().length;
  try { (n ? navigator.setAppBadge?.(n) : navigator.clearAppBadge?.())?.catch?.(() => {}); } catch (e) {}
}

/* ---------- 그림 ---------- */
const P = {
  back: "M15 5l-7 7 7 7", plus: "M12 6v12M6 12h12", minus: "M6 12h12", check: "M5 12.5l4.5 4.5L19 7.5",
  gear: "M4 7h10M18 7h2M4 17h2M10 17h10M16 4.8v4.4M8 14.8v4.4",
  quake: "M3 20h18M6 20V9l6-5 6 5v11M12 4l-2 5 3 3-2 4 1 4", storm: "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6M15 12c0-5-3-8-9-8 2 1 3 2 3 4M9 12c0 5 3 8 9 8-2-1-3-2-3-4",
  cold: "M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5", heat: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2",
  blackout: "M13 3L5 13.5h6L10 21l8-10.5h-6z", nowater: "M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11M4 4l16 16",
  wildfire: "M8 3l5 8h-2.5l4 6H2l4-6H3.500zM8 17v4M18 21c-2 0-3-1.300-3-3 0-2 2-2.500 2-5 2.500 1.500 4 3.300 4 5s-1 3-3 3", fire: "M12 21c-4 0-6.500-2.600-6.500-6 0-4 4-6 4-11 4 1.500 5.500 5 5.500 7 .8-.5 1.300-1.300 1.500-2.500 1.500 2 2 4 2 6.500 0 3.400-2.500 6-6.500 6",
  virus: "M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10M12 7V3M12 21v-4M7 12H3M21 12h-4M8.500 8.500L5.600 5.600M18.400 18.400l-2.900-2.900M8.500 15.500l-2.900 2.900M18.400 5.600l-2.900 2.900", war: "M12 3l8 3v6c0 4.500-3.300 7.500-8 9-4.700-1.500-8-4.500-8-9V6zM12 8v5M12 16v.2",
  cam: "M4 8h3.500l1.500-2.500h6L16.500 8H20v11H4zM12 10a3.200 3.200 0 1 0 0 6.400 3.200 3.200 0 0 0 0-6.400",
  bag: "M6 9a6 6 0 0 1 12 0v11H6zM9.500 4V2.500h5V4M9 13h6v4H9z",
};
const svg = (n, c = "") => `<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
const tick = on => `<span class="tick ${on ? "on" : ""}" aria-label="${on ? "준비됨" : "아직"}">${svg("check")}</span>`;

/* ---------- 화면 상태 ---------- */
const ui = { tab: "home", cat: "all", sit: "all", stack: [] };   // stack: 위로 겹쳐 연 화면
const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
const ua = navigator.userAgent, isKakao = /KAKAOTALK/i.test(ua);
const isIOS = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
let installEvt = null;
addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEvt = e; if (!ui.stack.length) render(); });

function installHint() {
  if (isKakao) return `<div class="install"><span>카카오톡 안에서는 기록이 사라질 수 있어요. <b>인터넷 앱</b>으로 열어 주세요.</span><button class="btn primary" data-do="external">열기</button></div>`;
  if (standalone || db.hideInstall) return "";
  if (installEvt) return `<div class="install"><span><b>앱으로 설치</b>하면 홈 화면에서 바로 열 수 있어요.</span><button class="btn primary" data-do="install">설치</button></div>`;
  if (isIOS) return `<div class="install"><span>Safari <b>공유 버튼</b>에서 <b>홈 화면에 추가</b>를 누르면 앱처럼 쓸 수 있어요. 기록도 더 안전하게 남아요.</span><button class="small" data-do="hideinstall">닫기</button></div>`;
  return "";
}
const bare = () => `<div class="top"><div class="brand">미리챙김<small>${APP_VER}</small></div><button class="gear" data-open="home">${db.home.p + db.home.baby}명 · ${db.home.d}일 · ${levelName(db.level)} ${svg("gear")}</button></div>`;
const topBar = () => `<header class="roof">${canopy()}${bare()}</header>`;

const levelPick = s => `<div class="seg">${LEVELS.map(l => `<button data-level="${l.n}" aria-pressed="${db.level === l.n}">${l.name}<small>${kinds(l.n, s)}가지</small></button>`).join("")}</div><p class="small" style="margin:8px 0 0">${LEVELS[db.level - 1].line}</p>`;
const sitPick = () => `<div class="chips">${SITS.map(s => `<button class="chip" data-off="${s.id}" aria-pressed="${!db.off[s.id]}">${s.name}</button>`).join("")}</div><p class="small" style="margin:8px 0 0">끄면 목록에서 빠지고, 그 재난에만 쓰는 물품도 나오지 않아요.</p>`;
function sitRow(s) {
  const { n, m } = sitStat(s);
  return `<button class="row has-ic" data-open="sit:${s.id}">${sitPic(s.id)}<span><span class="t">${s.name}</span><span class="bar"><i style="width:${m ? n / m * 100 : 0}%"></i></span></span><span class="r">${n}<span class="small"> / ${m}</span></span></button>`;
}
const alertRow = ({ i, l, n }) => `<button class="row has-ic" data-open="item:${i.id}">${pic(i)}<span><span class="t">${esc(label(i))} ${l.q}${esc(i.unit)}</span><span class="s">${dot(l.exp)} · ${l.place}</span></span><span class="badge ${tone(n)}">${expText(i, n)}</span></button>`;

function viewHome() {
  const d = days(), min = Math.min(d.water, d.food, d.toilet), goal = db.home.d, al = alerts(), miss = all().filter(noDate).length;
  const empty = [["toilet", "화장실"], ["water", "물"], ["food", "먹을 것"]].filter(([k]) => d[k] < goal).sort((x, y) => d[x[0]] - d[y[0]])[0], mood = !empty ? "good" : min ? "so" : "sad";
  const say = !empty ? ["겨울잠 자도 되겠어요!", `세 굴 모두 ${goal}일치가 찼어요. 이제 기한만 챙기면 돼요.`] : d[empty[0]] === 0 ? [`${empty[1]} 굴이 비었어요!`, `${goal}일 버틸 만큼, 여기부터 채워 주세요.`] : [`지금 ${min}일은 버틸 수 있어요.`, `${empty[1]} 굴을 더 채우면 ${goal}일도 든든해요.`];
  const bag = bagItems(), F = ["rice", "cracker", "noodle"], got = F.filter(id => have(item(id)) > 0), slots = (ratio, pick) => { const n = ratio > 0 ? ratio >= 1 ? 4 : Math.max(1, Math.min(3, Math.round(ratio * 4))) : 0; return [0, 1, 2, 3].map(k => k < n ? pick(k) : null); };
  const sum = F.reduce((t, id) => t + have(item(id)), 0), list = {
    water: slots((have(item("water")) * 2 + have(item("waterS")) / 2) / ((db.home.p + db.home.baby) * 3 * goal), () => "water"),
    food: slots(sum / (db.home.p * 3 * goal), k => got[k % got.length]), toilet: slots(have(item("toiletbag")) / (db.home.p * 5 * goal), () => "toiletbag") };
  const late = [...F, "can"].some(id => lotsOf(id).some(l => dead(item(id), l)));
  const on = sits(), s = on.find(x => x.id === SEASON[new Date().getMonth()]) || on[0], st = sitStat(s);
  const others = on.filter(x => x !== s);
  return `<div class="scene">${treeScene({ d, goal, list, late, mood, bag: [bag.filter(i => db.bag[i.id]).length, bag.length] })}${bare()}
  <button class="hit" style="left:28%;top:27%;width:52%;height:16%" data-open="item:water" aria-label="물 ${d.water}일치"></button><button class="hit" style="left:28%;top:46%;width:52%;height:17%" data-open="hole" aria-label="먹을 것 ${d.food}일치"></button><button class="hit" style="left:30%;top:64%;width:52%;height:18%" data-open="item:toiletbag" aria-label="화장실 ${d.toilet}일치"></button><button class="hit" style="left:2%;top:32%;width:24%;height:14%" data-open="bag" aria-label="대피 가방"></button>
  <div class="bubble"><b>${say[0]}</b>${say[1]}</div></div>` + installHint() + `
  <section><div class="sec-h"><h3>기한 알림</h3><span>${db.lead}일 전부터</span></div>
  ${al.length ? `<div class="list">${al.slice(0, 5).map(alertRow).join("")}</div>${al.length > 5 ? `<button class="btn ghost wide" style="margin-top:10px" data-open="alerts">${al.length}개 모두 보기</button>` : ""}` : `<div class="card" style="margin-top:0">곧 기한이 끝나는 물품이 없어요. 안심하세요!</div>`}${miss ? `<button class="btn ghost wide" style="margin-top:10px" data-do="nodate">유통기한을 안 적은 물품 ${miss}가지</button>` : ""}</section>
  <div class="pick">${squirrel("good", s.id)}<div class="k">${new Date().getMonth() + 1}월에 살펴볼 상황</div><h2>${s.name}</h2><p>${s.line}</p>
  <div class="actions"><button class="btn primary" data-open="sit:${s.id}">준비물 보기 (${st.n}/${st.m})</button><button class="btn ghost" data-buy="${s.id}">부족한 것</button></div></div>
  ${others.length ? `<section><div class="sec-h"><h3>다른 상황</h3><span>${levelName(db.level)} 기준</span></div><div class="list">${others.map(sitRow).join("")}</div></section>` : ""}`;
}

function viewSit() {
  const b = bagItems(), n = b.filter(i => db.bag[i.id]).length;
  return topBar() + `<h1 class="page-h">상황별 준비물</h1><p class="lead">상황을 누르면 무엇이 왜 필요한지 나와요.</p>
  <div class="pick">${squirrel("good", "wildfire")}<div class="k">바로 메고 나갈 짐</div><h2>대피 가방</h2><p>현관 옆에 두는 사흘 치 가방이에요. ${b.length}가지 가운데 ${n}가지를 넣었어요.</p><div class="actions"><button class="btn primary" style="grid-column:1/-1" data-open="bag">가방 채우기</button></div></div>
  <section><div class="list">${sits().map(sitRow).join("")}</div></section>
  <section><div class="sec-h"><h3>준비할 재난 고르기</h3><span>${sits().length} / ${SITS.length}</span></div>${sitPick()}</section>`;
}
const bagItems = () => all().filter(i => i.bag && i.id !== "backpack" && (need(i) > 0 || (BAG_ALWAYS.includes(i.id) && !db.skip[i.id])));

function stockRow(i) {
  const h = have(i), n = need(i), e = lotsOf(i.id).filter(l => l.exp).sort(byExp)[0], d = e && left(e.exp);
  const sub = noDate(i) ? `<span class="warn">유통기한을 넣어 주세요</span>` : db.skip[i.id] ? "우리 집은 필요 없음" : e ? `<span class="${tone(d)}">${i.check ? "" : dot(e.exp).replace(/ /g, "") + " "}<span style="white-space:nowrap">${expText(i, d)}</span></span>` : h ? "날짜 없음" : need(i) ? "아직 없어요" : tier(i) > db.level ? `${levelName(tier(i))} 단계 물품` : "우리 집 설정에서는 빠짐";
  return `<div class="row ${h || lotsOf(i.id).length ? "" : "off"}"><button class="open has-pic" data-open="item:${i.id}">${pic(i)}<span><span class="t">${esc(label(i))}</span><span class="s">${sub}</span></span></button>
  <div class="step"><button class="rnd" data-minus="${i.id}" aria-label="${esc(i.name)} 하나 쓰기" ${lotsOf(i.id).length ? "" : "disabled"}><span>${svg("minus")}</span></button><b class="${n && h >= n ? "good" : ""}">${h}<small>${n ? `/ ${n}${esc(i.unit)}` : esc(i.unit)}</small></b><button class="rnd" data-plus="${i.id}" aria-label="${esc(i.name)} 더하기"><span>${svg("plus")}</span></button></div></div>`;
}
function viewStock() {
  const own = i => need(i) > 0 || lotsOf(i.id).length || i.mine, inCat = i => ui.cat === "all" || (ui.cat === "have" ? lotsOf(i.id).length : ui.cat === "nodate" ? noDate(i) : i.cat === ui.cat);
  const list = all().filter(inCat), rest = list.filter(i => !own(i)).length, show = list.filter(i => ui.more || own(i));
  const chip = (id, n) => `<button class="chip" data-cat="${id}" aria-pressed="${ui.cat === id}">${n}</button>`;
  return topBar() + `<h1 class="page-h">집에 있는 것</h1><p class="lead">더하기를 누르면 수량과 기한을 적어요. 빼기를 누르면 기한이 빠른 것부터 줄어요.</p>
  <div style="margin-top:16px">${levelPick()}</div>
  <div class="chips scroll">${chip("all", "전체")}${chip("have", "있는 것만")}${all().some(noDate) || ui.cat === "nodate" ? chip("nodate", "기한 안 적음") : ""}${CATS.map(c => chip(c.id, c.name)).join("")}</div>
  ${CATS.map(c => { const a = show.filter(i => i.cat === c.id); return a.length ? `<section><div class="sec-h"><h3>${c.name}</h3><span>${a.filter(ready).length} / ${a.filter(i => need(i) > 0).length} 준비</span></div><div class="list">${a.map(stockRow).join("")}</div></section>` : ""; }).join("") || `<div class="empty">${squirrel("good")}${ui.cat === "have" ? "아직 넣은 물품이 없어요. 전체를 눌러 집에 있는 것부터 더해 보세요." : ui.cat === "nodate" ? "유통기한을 모두 적었어요." : "이 단계에서는 챙길 것이 없어요."}</div>`}
  <div class="foot">${rest || ui.more ? `<button class="btn ghost wide" data-do="more">${ui.more ? "이 단계 물품만 보기" : `빠진 물품 ${rest}가지도 보기`}</button>` : ""}<button class="btn ghost wide" data-open="custom">목록에 없는 물품 추가</button></div>`;
}

function buyList() {
  const s = sits().find(x => x.id === ui.sit); if (!s) ui.sit = "all";
  const a = (s ? [...s.must, ...s.nice].map(([id]) => item(id)) : all()).filter(i => short(i) > 0);
  return { name: s ? s.name : "전체", n: a.length, groups: LEVELS.map(l => [["필수", "기본", "꼼꼼히"][l.n - 1], a.filter(i => tier(i) === l.n)]).filter(g => g[1].length) };
}
const buyRow = i => `<div class="row"><button class="open has-pic" data-open="item:${i.id}">${pic(i)}<span><span class="t">${esc(label(i))}</span><span class="s">${i.pick ? i.pick.split(/(?<=[.요다])\s/)[0] : "직접 추가한 물품"}</span></span></button><span style="display:flex;align-items:center;gap:10px"><span class="r">${short(i)}${esc(i.unit)}</span><button class="btn ghost" style="padding-inline:12px" data-plus="${i.id}">샀어요</button></span></div>`;
function viewBuy() {
  const b = buyList(), n = b.n;
  const chip = (id, t) => `<button class="chip" data-sitf="${id}" aria-pressed="${ui.sit === id}">${t}</button>`;
  return topBar() + `<h1 class="page-h">살 것</h1><p class="lead">모자란 만큼만 나와요. 이름을 누르면 고르는 방법을 볼 수 있어요.</p>
  <div style="margin-top:16px">${levelPick(sits().find(s => s.id === ui.sit))}</div>
  <div class="chips scroll">${chip("all", "전체")}${sits().map(s => chip(s.id, s.name)).join("")}</div>
  ${n ? "" : `<div class="empty">${squirrel("good")}${db.level < 3 ? `${levelName(db.level)} 단계를 모두 갖췄어요. 여유가 되면 위에서 ‘${levelName(db.level + 1)}’을 눌러 보세요.` : "모두 갖췄어요. 이제 기한만 챙기면 됩니다."}</div>`}
  ${b.groups.map(([g, x]) => `<section><div class="sec-h"><h3>${g}</h3><span>${x.length}가지</span></div><div class="list">${x.map(buyRow).join("")}</div></section>`).join("")}
  ${n ? `<div class="foot"><button class="btn primary wide" data-do="sharebuy">목록 보내기</button></div>` : ""}`;
}

/* ---------- 겹쳐 여는 화면 ---------- */
const bar = (t = "") => `<div class="sheet-bar"><button data-do="close">${svg("back")}돌아가기</button><span class="small">${t}</span></div>`;

function sheetSit(id) {
  const s = SITS.find(x => x.id === id);
  const rows = a => a.map(([iid, why]) => [item(iid), why]).filter(([i]) => need(i) > 0).map(([i, why]) => `<button class="row has-ic" data-open="item:${i.id}"><span class="got">${pic(i)}${ready(i) ? tick(1) : ""}</span><span><span class="t">${label(i)}</span><span class="s">${why}</span></span><span class="r ${ready(i) ? "good" : ""}">${have(i)}<span class="small"> / ${need(i)}${i.unit}</span></span></button>`).join("");
  const a = sitStat(s), b = sitStat(s, "nice");
  return bar("상황별 준비물") + `<div class="host">${squirrel("good", s.id)}<div class="bubble"><b>${s.name}</b>${s.line}</div></div>
  <div style="margin-top:18px">${levelPick(s)}</div>
  ${[["꼭 필요한 것", a, s.must], ["있으면 좋은 것", b, s.nice]].map(([t, c, l]) => c.m ? `<section><div class="sec-h"><h3>${t}</h3><span>${c.n} / ${c.m} 준비</span></div><div class="list">${rows(l)}</div></section>` : "").join("")}
  <div class="foot"><button class="btn primary wide" data-buy="${s.id}">부족한 것만 보기</button></div>
  <section><div class="sec-h"><h3>이렇게 하세요</h3></div><ol class="steps">${s.todo.map(t => `<li>${t}</li>`).join("")}</ol><div class="card"><p>${s.note}</p></div>
  <div class="calls">${s.calls.map(([n, t]) => `<a class="btn ghost" href="tel:${n}">${t}</a>`).join("")}</div></section>`;
}

function sheetItem(id) {
  const i = item(id); if (!i) return bar();
  const L = [...lotsOf(id)].sort(byExp), n = need(i), used = SITS.map(s => [s, [...s.must, ...s.nice].find(x => x[0] === id)]).filter(x => x[1]);
  return bar(CATS.find(c => c.id === i.cat).name) + `<div class="name">${pic(i)}<h2>${esc(i.name)}</h2></div>
  <div class="facts"><div class="fact"><span class="k">있는 것</span><span class="v">${have(i)}${esc(i.unit)}</span></div><div class="fact"><span class="k">필요한 것</span><span class="v">${n}${esc(i.unit)}</span></div><div class="fact"><span class="k">더 살 것</span><span class="v ${short(i) ? "bad" : "good"}">${short(i) ? short(i) + esc(i.unit) : "없음"}</span></div></div>
  <p class="small" style="margin:8px 0 0">${n ? "필요한 수량: " + esc(i.basis) : db.skip[id] ? "필요 없음으로 표시했어요." : tier(i) > db.level ? `‘${levelName(tier(i))}’ 단계부터 챙기는 물품이에요.` : "지금 우리 집 설정에서는 필요하지 않아요."}</p>
  <section><div class="sec-h"><h3>${i.check ? "보관과 점검" : "보관과 기한"}</h3></div>
  ${L.length ? `<div class="list">${L.map(l => { const d = l.exp && left(l.exp); return `<div class="row"><button class="open" data-open="lot:${id}:${l.id}"><span class="t">${l.q}${esc(i.unit)} · ${l.place}</span><span class="s">${l.exp ? (i.check ? "다음 점검일 " : "") + dot(l.exp) : i.exp && !i.mine ? `<span class="warn">유통기한을 넣어 주세요</span>` : "날짜 없음"} · 눌러서 고치기</span></button>${l.exp && i.check && d <= db.lead ? `<button class="btn ghost" data-checked="${id}:${l.id}">점검했어요</button>` : l.exp ? `<span class="badge ${tone(d)}">${expText(i, d)}</span>` : ""}</div>`; }).join("")}</div>` : `<div class="card" style="margin-top:0">아직 넣은 것이 없어요.</div>`}
  <div class="foot" style="margin-top:12px"><button class="btn primary wide" data-open="lot:${id}">수량과 기한 넣기</button></div></section>
  ${i.pick ? `<section><div class="sec-h"><h3>이런 것을 고르세요</h3></div><p style="margin:0">${i.pick}</p>${i.life ? `<div class="card"><p>${i.life}</p></div>` : ""}
  <div class="foot" style="margin-top:12px"><a class="btn ghost wide" target="_blank" rel="noopener noreferrer" href="https://search.shopping.naver.com/search/all?query=${encodeURIComponent(i.name.replace(/[()·]/g, " ").replace(/\s+/g, " ").trim())}">네이버 쇼핑에서 찾아보기</a></div></section>` : ""}
  ${used.length ? `<section><div class="sec-h"><h3>이럴 때 필요해요</h3></div><div class="list">${used.map(([s, x]) => `<button class="row has-ic" data-open="sit:${s.id}">${sitPic(s.id)}<span><span class="t">${s.name}</span><span class="s">${x[1]}</span></span><span></span></button>`).join("")}</div></section>` : ""}
  <div class="foot">${i.mine ? `<button class="btn ghost danger wide" data-delitem="${id}">이 물품 지우기</button>` : `<button class="btn ghost wide" data-skip="${id}">${db.skip[id] ? "다시 필요한 물품으로" : "우리 집은 필요 없어요"}</button>`}</div>`;
}

function sheetLot(id, lid) {
  const i = item(id); if (!i) return bar();
  const l = lotsOf(id).find(x => x.id === lid), dr = ui.stack.at(-1).draft || {}, q = dr.q ?? (l ? l.q : Math.max(1, short(i))), place = dr.place || (l ? l.place : "집");
  const exp = dr.exp !== undefined ? dr.exp : l ? l.exp || "" : i.check ? addMonths(i.check) : "";
  const sug = i.check ? [3, 6, 12] : id === "ext" ? [12, 60, 120] : [6, 12, 24, 36, 60];
  return bar(l ? "고치기" : "넣기") + `<div class="name">${pic(i)}<h2>${esc(i.name)}</h2></div><form id="lotForm" data-item="${id}" data-lot="${lid || ""}">
  <div class="field"><label for="q">수량 (${esc(i.unit)})</label><div class="qty"><button type="button" class="rnd" data-q="-1" aria-label="하나 줄이기"><span>${svg("minus")}</span></button><input id="q" type="text" inputmode="numeric" maxlength="4" value="${q}"><button type="button" class="rnd" data-q="1" aria-label="하나 늘리기"><span>${svg("plus")}</span></button></div></div>
  <div class="field"><label for="exp">${i.check ? "다음 점검일" : "유통기한 (소비기한)"}</label>${i.exp ? `<button type="button" class="btn primary wide" style="margin-bottom:10px" data-do="scan">${svg("cam")}카메라로 날짜 읽기</button>` : ""}<input id="exp" type="date" value="${exp}"><div class="chips">${sug.map(m => `<button type="button" class="chip" data-mon="${m}">${m % 12 ? m + "개월" : m / 12 + "년"} 뒤</button>`).join("")}<button type="button" class="chip" data-mon="0">날짜 없음</button></div><p class="small" style="margin:8px 0 0">${i.check ? "기한 대신 잘 켜지는지, 상하지 않았는지 살펴볼 날이에요." : i.life || (i.exp ? "포장에 적힌 날짜를 넣어야 정확하게 알려 드려요." : "기한이 없는 물품은 비워 두세요.")}</p></div>
  <div class="field"><span class="lb">두는 곳</span><div class="chips">${PLACES.map(p => `<button type="button" class="chip" data-place="${p}" aria-pressed="${p === place}">${p}</button>`).join("")}</div></div>
  <div class="foot"><button class="btn primary wide">저장</button>${l ? `<button type="button" class="btn ghost danger wide" data-dellot="${id}:${lid}">다 썼어요 (지우기)</button>` : ""}</div></form>`;
}

function sheetBag() {
  const a = bagItems();
  return bar(`${a.filter(i => db.bag[i.id]).length} / ${a.length}`) + `<div class="host">${squirrel("good", "wildfire")}<div class="bubble"><b>대피 가방</b>넣은 것을 눌러 표시하세요. 무게는 각자 메고 뛸 수 있을 만큼만이에요.</div></div>
  ${CATS.map(c => { const x = a.filter(i => i.cat === c.id); return x.length ? `<section><div class="sec-h"><h3>${c.name}</h3></div><div class="list">${x.map(i => `<button class="row has-ic" data-bag="${i.id}" aria-pressed="${!!db.bag[i.id]}"><span class="got">${pic(i)}</span><span><span class="t">${esc(label(i))}</span><span class="s">${bagNote[i.id] || ""}</span></span>${tick(db.bag[i.id])}</button>`).join("")}</div></section>` : ""; }).join("")}`;
}
// 가방에는 집 비축분 전부가 아니라 사흘 치만 넣는다
const bagNote = { cracker: "한 사람 아홉 끼까지, 들 수 있는 만큼", can: "원터치 캔으로 두세 개", toiletbag: "한 사람 15회분", tissue: "심을 빼고 눌러서 1롤", wet: "작은 팩으로", waterS: "한 사람 3병", battery: "손전등과 라디오에 맞는 크기", rx: "처방전 사본과 함께", paper: "지퍼백에 넣어서", clothes: "긴팔, 긴바지, 속옷, 양말", mask: "한 사람 3장", hotpack: "한 사람 3개", pad: "가방에는 하루 이틀 치만" };

const HOME_ROWS = [["p", "사람 수", "아기를 뺀 식구"], ["baby", "아기", "분유와 기저귀를 쓰는 아기"], ["fem", "생리용품 쓰는 사람", ""], ["pet", "반려동물", ""], ["med", "매일 먹는 약", "처방약을 먹는 식구가 있음"], ["car", "자동차", "스노체인 같은 차량 용품"]];
function homeForm() {
  return `<div class="list" style="margin-top:18px">${HOME_ROWS.map(([k, n, s]) => `<div class="set"><span>${n}${s ? `<span class="s">${s}</span>` : ""}</span>${LIMIT[k][1] === 1 ? `<div class="chips"><button class="chip" data-home="${k}:0" aria-pressed="${!db.home[k]}">없음</button><button class="chip" data-home="${k}:1" aria-pressed="${!!db.home[k]}">있음</button></div>` : `<div class="step"><button class="rnd" data-home="${k}:${db.home[k] - 1}" aria-label="${n} 줄이기" ${db.home[k] <= LIMIT[k][0] ? "disabled" : ""}><span>${svg("minus")}</span></button><b>${db.home[k]}</b><button class="rnd" data-home="${k}:${db.home[k] + 1}" aria-label="${n} 늘리기" ${db.home[k] >= LIMIT[k][1] ? "disabled" : ""}><span>${svg("plus")}</span></button></div>`}</div>`).join("")}</div>
  <div class="field"><span class="lb">며칠 치를 준비할까요</span><div class="chips">${[3, 7, 14, 30].map(d => `<button class="chip" data-home="d:${d}" aria-pressed="${db.home.d === d}">${d}일</button>`).join("")}</div><p class="small" style="margin:8px 0 0">기상청은 최소 3일, 일본은 화장실을 7일, 구청 비상대비 안내는 식량을 30일 치 권해요. 3일부터 채우고 늘려 가세요.</p></div>
  <div class="field"><span class="lb">어디까지 챙길까요</span>${levelPick()}</div>`;
}
function sheetWelcome() {
  return `<div style="padding-top:20px" class="brand">미리챙김<small>${APP_VER}</small></div><div class="host">${squirrel("good")}<div class="bubble"><b>안녕하세요!</b>식구 수를 알려주시면 뭐가 몇 개나 필요한지 세어 드릴게요. 적은 내용은 이 휴대폰에만 남아요.</div></div>${homeForm()}<div class="foot"><button class="btn primary wide" data-do="start">시작하기</button></div>${isKakao ? installHint() : ""}`;
}
const newLots = () => all().flatMap(i => lotsOf(i.id).filter(l => l.exp && left(l.exp) >= 0).map(l => ({ i, l })));
function sheetHome() {
  const L = newLots(), n = L.filter(x => !x.l.cal).length;
  return bar("설정") + `<h2>우리 집 설정</h2>${homeForm()}
  <div class="field"><span class="lb">준비할 재난</span>${sitPick()}</div>
  <section><div class="sec-h"><h3>기한 알림</h3></div><p style="margin:0">앱을 열면 기한이 다가온 물품이 첫 화면에 나와요. 앱을 열지 않아도 알림을 받으려면 휴대폰 달력에 넣어 두세요. ${db.lead}일 전과 마지막 날 아침 9시에 울립니다.</p>
  <div class="field"><span class="lb">언제부터 알릴까요</span><div class="chips">${[7, 14, 30, 60, 90].map(d => `<button class="chip" data-lead="${d}" aria-pressed="${db.lead === d}">${d}일 전</button>`).join("")}</div></div>
  <div class="foot" style="margin-top:14px"><button class="btn primary wide" data-do="cal" ${n ? "" : "disabled"}>${n ? `새 알림 ${n}개 달력에 넣기` : L.length ? "모두 달력에 넣었어요" : "기한을 넣은 물품이 없어요"}</button>${L.length && n < L.length ? `<button class="btn ghost wide" data-do="calall">전체 ${L.length}개 다시 넣기</button>` : ""}</div>
  <p class="small" style="margin:8px 0 0">다 쓴 물품의 달력 알림은 저절로 지워지지 않아요. 전체를 다시 넣으면 같은 알림이 두 번 생길 수 있어요.</p></section>
  <section><div class="sec-h"><h3>기록 옮기기</h3></div><p style="margin:0">기록은 이 휴대폰에만 있어요. 휴대폰을 바꾸거나 식구에게 줄 때 파일로 옮기세요.</p><div class="actions"><button class="btn ghost" data-do="export">파일로 저장</button><button class="btn ghost" data-do="import">파일 불러오기</button></div><input id="file" type="file" accept=".json,application/json" hidden></section>
  <section><div class="sec-h"><h3>참고한 자료</h3></div><ul class="src">${SOURCES.map(([n, u]) => `<li><a href="${u}" target="_blank" rel="noopener noreferrer">${n}</a></li>`).join("")}</ul><p class="small">공식 수량이 없는 물품은 앱에서 정한 값이고, 물품마다 그렇게 적어 두었어요. 실제 재난 때는 재난문자와 119 안내를 먼저 따르세요.</p><p class="small">미리챙김 ${APP_VER}</p></section>`;
}
function sheetCustom() {
  return bar("물품 추가") + `<h2>목록에 없는 물품</h2><form id="customForm"><div class="field"><label for="cn">이름</label><input id="cn" type="text" maxlength="40" placeholder="예: 렌즈 세척액" required></div>
  <div class="field"><span class="lb">종류</span><div class="chips">${CATS.map((c, k) => `<button type="button" class="chip" data-ccat="${c.id}" aria-pressed="${!k}">${c.name}</button>`).join("")}</div></div>
  <div class="field"><label for="cq">필요한 수량</label><div class="qty"><input id="cq" type="text" inputmode="numeric" maxlength="3" value="1"><input id="cu" type="text" maxlength="6" value="개" aria-label="단위"></div></div>
  <div class="foot"><button class="btn primary wide">추가하기</button></div></form>`;
}
// 먹을 것 굴: 끼니가 되는 물품만 모아 보여준다
const sheetHole = () => bar("내 나무") + `<div class="host">${squirrel(days().food >= db.home.d ? "good" : "so")}<div class="bubble"><b>먹을 것 ${days().food}일치</b>한 사람이 하루 세 끼로 세었어요.</div></div><div class="list" style="margin-top:18px">${["rice", "cracker", "noodle", "can"].map(id => stockRow(item(id))).join("")}</div>`;
const sheetAlerts = () => bar("기한 알림") + `<h2>기한이 다가온 물품</h2><div class="list" style="margin-top:16px">${alerts().map(alertRow).join("")}</div>`;

const SHEETS = { sit: sheetSit, item: sheetItem, lot: sheetLot, bag: sheetBag, home: sheetHome, welcome: sheetWelcome, custom: sheetCustom, alerts: sheetAlerts, scan: sheetScan, hole: sheetHole };

/* ---------- 그리기와 뒤로가기 ---------- */
let shown = null;
function render() {
  stopScan();
  $("app").innerHTML = { home: viewHome, sit: viewSit, stock: viewStock, buy: viewBuy }[ui.tab]();
  document.querySelectorAll(".tab").forEach(t => t.dataset.tab === ui.tab ? t.setAttribute("aria-current", "page") : t.removeAttribute("aria-current"));
  const v = ui.stack.at(-1), sh = $("sheet");
  sh.hidden = !v; document.body.classList.toggle("locked", !!v);
  if (v) { const [k, ...a] = v.key.split(":"); const y = shown === v ? sh.scrollTop : v.y || 0; sh.innerHTML = `<div class="sheet-in">${SHEETS[k](...a)}</div>`; sh.scrollTop = y; }
  else sh.innerHTML = "";
  shown = v || null;
  if (v?.key.startsWith("scan:")) startScan(v.key.slice(5));
}
function draw() {   // 가로로 민 분류 줄의 위치를 지키면서 다시 그린다
  const x = document.querySelector("#app .scroll")?.scrollLeft; render(); const c = document.querySelector("#app .scroll"); if (c && x) c.scrollLeft = x;
}
const mark = () => ({ tab: ui.tab, stack: ui.stack.map(v => v.key) });
function open(key) { const v = ui.stack.at(-1); if (v) v.y = $("sheet").scrollTop; ui.stack.push({ key }); history.pushState(mark(), ""); render(); }
function goTab(t) { ui.tab = t; ui.stack = []; history.pushState(mark(), ""); render(); scrollTo(0, 0); }
const close = () => history.back();
addEventListener("popstate", e => {
  if (!db.setup) { history.pushState(mark(), ""); return; }
  const s = e.state || { tab: "home", stack: [] }, old = ui.stack, moved = ui.tab !== s.tab;
  ui.tab = s.tab;
  ui.stack = s.stack.filter(k => { const [t, id] = k.split(":"); return SHEETS[t] && t !== "welcome" && (!["item", "lot", "scan"].includes(t) || item(id)); }).map((k, n) => old[n]?.key === k ? old[n] : { key: k });
  draw(); if (moved) scrollTo(0, 0);
});
function toast(m) { const t = $("toast"); t.textContent = m; t.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(() => t.hidden = true, 2600); }

/* ---------- 내보내기 ---------- */
async function sendFile(name, text, type) {   // 휴대폰은 공유 창, 컴퓨터는 내려받기. 취소하면 false
  const f = new File([text], name, { type });
  if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [f] })) {
    try { await navigator.share({ files: [f] }); return true; } catch (e) { if (e.name === "AbortError") return false; }
  }
  const a = document.createElement("a"); a.href = URL.createObjectURL(f); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
  return true;
}
// 달력 규격(RFC 5545)은 한 줄이 75바이트를 넘으면 접어야 한다
function fold(s) { const enc = new TextEncoder(); let out = "", n = 0; for (const c of s) { const b = enc.encode(c).length; if (n + b > 73) { out += "\r\n "; n = 1; } out += c; n += b; } return out; }
function makeIcs(L) {
  const by = {}, T = s => s.replace(/[\\;,]/g, "\\$&"), stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, "");
  L.forEach(({ i, l }) => (by[l.exp] ||= []).push(`${label(i)} ${l.q}${i.unit}${i.check ? " 점검" : ""}`));
  const ev = (day, title, desc) => ["BEGIN:VEVENT", `UID:miri-${uid()}@miri-app`, `DTSTAMP:${stamp}`, `DTSTART:${day.replace(/-/g, "")}T090000`, `DTEND:${day.replace(/-/g, "")}T091500`, `SUMMARY:${T(title)}`, `DESCRIPTION:${T(desc)}`, "BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:PT0S", `DESCRIPTION:${T(title)}`, "END:VALARM", "END:VEVENT"];
  const out = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//miri-app//KO", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"];
  for (const d of Object.keys(by).sort()) {
    const what = by[d].length > 2 ? `${by[d][0]} 외 ${by[d].length - 1}가지` : by[d].join(", "), all = by[d].join(", "), pre = shift(d, -db.lead);
    if (left(pre) >= 0) out.push(...ev(pre, `${what}, ${db.lead}일 남았어요`, `${all} / 날짜 ${d}`));
    out.push(...ev(d, `${what}, 오늘까지예요`, `${all} / 날짜 ${d}`));
  }
  return [...out, "END:VCALENDAR"].map(fold).join("\r\n") + "\r\n";
}
async function toCalendar(every) {
  const L = newLots().filter(x => every || !x.l.cal); if (!L.length) return;
  if (!await sendFile("미리챙김_기한알림.ics", makeIcs(L), "text/calendar")) return;
  L.forEach(x => x.l.cal = 1); save(); draw(); toast("파일을 열어 달력에 추가해 주세요");
}
async function shareBuy() {
  const b = buyList(), line = i => `- ${label(i)} ${short(i)}${i.unit}`;
  const txt = [`[미리챙김] ${b.name} 준비물 살 것`, ...b.groups.map(([g, x]) => `\n${g}\n` + x.map(line).join("\n"))].join("\n");
  if (navigator.share && matchMedia("(pointer: coarse)").matches) { try { await navigator.share({ text: txt }); return; } catch (e) { if (e.name === "AbortError") return; } }
  try { await navigator.clipboard.writeText(txt); toast("목록을 복사했어요"); } catch (e) { toast("복사하지 못했어요"); }
}

/* ---------- 누르기 ---------- */
function addLot(id, q, exp, place) {
  const a = db.lots[id] ||= [], same = a.find(l => l.exp === exp && l.place === place);
  if (same) same.q = Math.min(9999, same.q + q); else a.push({ id: uid(), q, exp, place, cal: 0 });
}
function setLots(id, a) { if (a.length) db.lots[id] = a; else delete db.lots[id]; }

const ACT = {
  close, external: () => location.href = "kakaotalk://web/openExternal?url=" + encodeURIComponent(location.href),
  install: async () => { if (!installEvt) return; installEvt.prompt(); await installEvt.userChoice; installEvt = null; render(); },
  hideinstall: () => { db.hideInstall = true; save(); render(); },
  start: () => { db.setup = true; save(); ui.stack = []; ui.tab = "stock"; history.replaceState({ tab: "home", stack: [] }, ""); history.pushState(mark(), ""); render(); scrollTo(0, 0); toast("집에 있는 것부터 더하기를 눌러 주세요"); },
  nodate: () => { ui.cat = "nodate"; goTab("stock"); },
  more: () => { ui.more = !ui.more; draw(); },
  sharebuy: shareBuy, cal: () => toCalendar(false), calall: () => toCalendar(true),
  export: () => sendFile(`미리챙김_기록_${ymd(new Date())}.json`, JSON.stringify(db), "application/json"),
  import: () => $("file").click(),
  scan: () => { const f = $("lotForm"); ui.stack.at(-1).draft = { q: int($("q").value, 1, 9999, 1), exp: $("exp").value, place: f.querySelector('[data-place][aria-pressed="true"]').dataset.place }; open("scan:" + f.dataset.item); },
  rescan: () => render(), pickphoto: () => $("photo").click(),
};
document.addEventListener("click", e => {
  const t = e.target.closest("button"); if (!t || t.disabled) return;
  const d = t.dataset, form = $("lotForm");
  if (d.do) return void ACT[d.do]();
  if (d.tab) { if (d.tab !== ui.tab || ui.stack.length) goTab(d.tab); else scrollTo({ top: 0, behavior: "smooth" }); return; }
  if (d.open) return open(d.open);
  if (d.buy) { ui.sit = d.buy; return goTab("buy"); }
  if (d.cat) { ui.cat = d.cat; return draw(); }
  if (d.sitf) { ui.sit = d.sitf; return draw(); }
  // 기한도 점검일도 없는 물품은 한 번 눌러 바로 더한다
  if (d.plus) { const i = item(d.plus); if (i.exp || i.check || ui.tab === "buy") return open(`lot:${i.id}`); addLot(i.id, 1, null, "집"); save(); return draw(); }
  if (d.minus) { const a = [...lotsOf(d.minus)].sort(byExp); if (--a[0].q <= 0) a.shift(); setLots(d.minus, a); save(); return draw(); }
  if (d.bag) { db.bag[d.bag] ? delete db.bag[d.bag] : db.bag[d.bag] = 1; save(); return draw(); }
  if (d.skip) { db.skip[d.skip] ? delete db.skip[d.skip] : db.skip[d.skip] = 1; save(); return draw(); }
  if (d.level) { db.level = +d.level; save(); return draw(); }
  if (d.off) { if (!db.off[d.off] && sits().length === 1) return toast("재난을 하나는 남겨 주세요"); db.off[d.off] ? delete db.off[d.off] : db.off[d.off] = 1; save(); return draw(); }
  if (d.lead) { db.lead = +d.lead; save(); return draw(); }
  if (d.home) { const [k, v] = d.home.split(":"); db.home[k] = int(v, ...LIMIT[k], db.home[k]); save(); return draw(); }
  if (d.checked) { const [id, lid] = d.checked.split(":"), l = lotsOf(id).find(x => x.id === lid); l.exp = addMonths(item(id).check); l.cal = 0; save(); draw(); return toast(`다음 점검일은 ${dot(l.exp)}이에요`); }
  if (d.dellot) { const [id, lid] = d.dellot.split(":"); setLots(id, lotsOf(id).filter(x => x.id !== lid)); save(); return close(); }
  if (d.delitem) { if (!confirm("이 물품과 적어 둔 재고를 지울까요?")) return; const id = d.delitem; db.custom = db.custom.filter(c => c.id !== id); [db.lots, db.bag, db.skip].forEach(o => delete o[id]); save(); return close(); }
  if (d.ccat) return document.querySelectorAll("[data-ccat]").forEach(b => b.setAttribute("aria-pressed", b === t));
  if (form) {
    if (d.q) $("q").value = int(int($("q").value, 0, 9999, 0) + +d.q, 1, 9999, 1);
    else if (d.mon) $("exp").value = +d.mon ? addMonths(+d.mon) : "";
    else if (d.place) form.querySelectorAll("[data-place]").forEach(b => b.setAttribute("aria-pressed", b === t));
  }
});
document.addEventListener("submit", e => {
  e.preventDefault();
  if (e.target.id === "lotForm") {
    const { item: id, lot } = e.target.dataset, q = int($("q").value.trim() || NaN, 0, 9999, 0), exp = isDate($("exp").value) ? $("exp").value : null, place = e.target.querySelector('[data-place][aria-pressed="true"]').dataset.place;
    if (q < 1) return toast("수량을 숫자로 적어 주세요");
    if (lot) { const l = lotsOf(id).find(x => x.id === lot); if (l) { if (l.exp !== exp) l.cal = 0; Object.assign(l, { q, exp, place }); } } else addLot(id, q, exp, place);
    if (place === "대피 가방" && item(id).bag) db.bag[id] = 1;
    save(); close(); toast(exp && left(exp) < 0 && !item(id).check ? "이미 지난 날짜예요. 재고로 세지 않아요" : "저장했어요");
  } else if (e.target.id === "customForm") {
    const name = $("cn").value.trim(); if (!name) return toast("이름을 적어 주세요");
    db.custom.push({ id: "c" + uid(), name, cat: document.querySelector('[data-ccat][aria-pressed="true"]').dataset.ccat, unit: $("cu").value.trim() || "개", n: int($("cq").value, 1, 999, 1) });
    ui.cat = "all"; save(); close(); toast("재고 목록에 넣었어요");
  }
});
document.addEventListener("change", async e => {
  if (e.target.id !== "file" || !e.target.files[0]) return;
  try {
    const r = JSON.parse(await e.target.files[0].text()); if (!r || r.v !== 1 || !r.home) throw 0;
    if (confirm("지금 기록을 파일의 기록으로 바꿀까요? 지금 기록은 사라져요.")) { db = clean({ ...r, setup: true }); save(); draw(); toast("기록을 불러왔어요"); }
  } catch (err) { toast("미리챙김 기록 파일이 아니에요"); }
  e.target.value = "";
});
// 날짜가 바뀐 뒤 앱으로 돌아오면 기한을 다시 센다 (적는 중일 때는 건드리지 않는다)
let lastDay = ymd(new Date());
document.addEventListener("visibilitychange", () => { if (!document.hidden && lastDay !== ymd(new Date()) && !document.querySelector("form")) { lastDay = ymd(new Date()); setBadge(); draw(); } });

document.documentElement.style.setProperty("--leaf", SEASONS[seasonName()].leaf);
document.querySelector('meta[name="theme-color"]').content = SEASONS[seasonName()].leaf;
document.querySelectorAll(".tab").forEach(t => t.insertAdjacentHTML("afterbegin", `<svg viewBox="0 0 48 48" aria-hidden="true"><g stroke="${LINE}" stroke-width="2.400" stroke-linejoin="round" stroke-linecap="round">${TAB_PIC[t.dataset.tab]}</g></svg>`));
matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", () => { if (!document.querySelector("form, #cam")) draw(); });

if (!db.setup) ui.stack = [{ key: "welcome" }];
history.replaceState(mark(), "");
render(); setBadge();
navigator.storage?.persist?.().catch(() => {});
if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
