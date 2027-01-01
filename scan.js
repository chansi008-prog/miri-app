"use strict";
// 카메라로 비춘 포장에서 날짜를 읽는다. 글자 읽기는 이 휴대폰 안에서 하고, 사진은 어디로도 보내지 않는다.
const OCR_SRC = "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js", OCR_SRI = "sha384-GJqSu7vueQ9qN0E9yLPb3Wtpd7OrgK8KmYzC8T1IysG1bcvxvIO4qtYR/D3A991F";

/* ---------- 읽은 글자에서 날짜 찾기 ---------- */
// 돌려주는 값: 그럴듯한 날짜 목록. 앞에 있을수록 유통기한일 가능성이 높다(또렷한 모양 먼저, 그다음 늦은 날짜)
// full: 연·월·일이 다 있는 날짜만. 날짜가 네모 밖으로 잘렸을 때 연·월만 보고 잘못 읽는 일을 막는다
function findDates(text, full) {
  const t = text.replace(/[Oo](?=[\d.\-/ ]*\d)|(?<=\d)[OoQD]/g, "0").replace(/[Il|](?=\d)|(?<=\d)[Il|]/g, "1").replace(/\n/g, " ; ");
  const now = new Date().getFullYear(), out = new Map();
  const put = (y, m, d, score) => {
    y = +y; m = +m; if (y < 100) y += 2000;
    if (y < now - 12 || y > now + 15 || m < 1 || m > 12) return;
    const last = new Date(y, m, 0).getDate(); d = d === undefined ? last : +d;
    if (d < 1 || d > last) return;
    const k = `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    out.set(k, Math.max(out.get(k) || 0, score));
  };
  const S = "[^\\d;]{1,3}", run = (re, f) => { for (const m of t.matchAll(new RegExp(re, "g"))) f(m); };
  run(`(?<!\\d)(20\\d\\d)${S}(\\d{1,2})${S}(\\d{1,2})(?!\\d)`, m => put(m[1], m[2], m[3], 5));
  run("(?<!\\d)(20\\d\\d)(\\d\\d)(\\d\\d)(?!\\d)", m => put(m[1], m[2], m[3], 4));
  run(`(?<!\\d)(\\d{1,2})${S}(\\d{1,2})${S}(20\\d\\d)(?!\\d)`, m => { put(m[3], m[2], m[1], 4); put(m[3], m[1], m[2], 3); });   // 수입품: 일·월·년 또는 월·일·년
  if (!out.size) {
    run(`(?<![\\d.])(\\d\\d)[^\\d;:]{1,3}(\\d{1,2})[^\\d;:]{1,3}(\\d{1,2})(?!\\d)`, m => put(m[1], m[2], m[3], 3));
    if (!full) run(`(?<!\\d)(20\\d\\d)${S}(\\d{1,2})(?!\\d)`, m => put(m[1], m[2], undefined, 2));
    run("(?<!\\d)(\\d\\d)(\\d\\d)(\\d\\d)(?!\\d)", m => put(m[1], m[2], m[3], 1));
  }
  return [...out].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? 1 : -1)).map(x => x[0]);
}

/* ---------- 글자 읽는 도구 (처음 쓸 때만 내려받는다) ---------- */
let ocr = null;
function getOcr() {
  return ocr ||= (async () => {
    if (!window.Tesseract) await new Promise((ok, no) => { const s = document.createElement("script"); s.src = OCR_SRC; s.integrity = OCR_SRI; s.crossOrigin = "anonymous"; s.onload = ok; s.onerror = () => { s.remove(); no(new Error("load")); }; document.head.append(s); });
    const w = await Tesseract.createWorker("kor", 1, { errorHandler: () => {} });
    await w.setParameters({ tessedit_pageseg_mode: "6", user_defined_dpi: "200" });
    return w;
  })().catch(e => { ocr = null; throw e; });
}
// 그림의 한 부분을 잘라 읽기 좋게 다듬는다. soft: 살짝 흐리기, grow: 글자를 굵게 해 점으로 찍힌 글자를 잇기
function prep(src, x, y, w, h, outW, soft, grow) {
  const c = document.createElement("canvas"), k = outW / w; c.width = outW; c.height = Math.max(40, Math.round(h * k));
  const g = c.getContext("2d", { willReadFrequently: true }); g.imageSmoothingQuality = "high";
  if (soft) {   // 작게 줄였다 키우면 흐려진다 (사파리에는 canvas 필터가 없는 버전이 있다)
    const s = document.createElement("canvas"), q = soft; s.width = Math.round(c.width / q); s.height = Math.round(c.height / q);
    const sg = s.getContext("2d"); sg.imageSmoothingQuality = "high"; sg.drawImage(src, x, y, w, h, 0, 0, s.width, s.height); g.drawImage(s, 0, 0, c.width, c.height);
  } else g.drawImage(src, x, y, w, h, 0, 0, c.width, c.height);
  const im = g.getImageData(0, 0, c.width, c.height), d = im.data, hist = new Uint32Array(256);
  for (let i = 0; i < d.length; i += 4) hist[d[i] = (d[i] * 77 + d[i + 1] * 151 + d[i + 2] * 28) >> 8]++;
  const n = d.length / 4; let lo = 0, hi = 255, a = 0; while ((a += hist[lo]) < n * .02) lo++; a = 0; while ((a += hist[hi]) < n * .02) hi--;
  const r = 255 / Math.max(30, hi - lo);
  for (let i = 0; i < d.length; i += 4) d[i] = d[i + 1] = d[i + 2] = Math.max(0, Math.min(255, (d[i] - lo) * r));
  if (grow) {
    const W = c.width, H = c.height; let a = new Uint8ClampedArray(n), sum = 0;
    for (let i = 0; i < n; i++) sum += a[i] = d[i * 4];
    if (sum / n < 120) a = a.map(v => 255 - v);      // 어두운 바탕에 흰 글자면 뒤집는다
    for (const [step, lim] of [[1, W], [W, H]]) {
      const o = new Uint8ClampedArray(n);
      for (let i = 0; i < n; i++) { const p = step === 1 ? i % W : (i / W) | 0; let m = 255; for (let j = -grow; j <= grow; j++) if (p + j >= 0 && p + j < lim && a[i + j * step] < m) m = a[i + j * step]; o[i] = m; }
      a = o;
    }
    for (let i = 0; i < n; i++) d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = a[i];
  }
  g.putImageData(im, 0, 0); return c;
}
const WAYS = [[600, 0, 0], [900, 3, 1], [900, 2, 2], [600, 3, 1], [600, 4, 0], [600, 2, 1]];   // 다듬는 방법 [너비, 흐리기, 굵게]. 돌아가며 써 본다
// 여러 번 읽어 많이 나온 차례로 세운다. 점 글자는 8과 3을 헷갈리기 쉬워서, 갈리면 둘 다 보여주고 사람이 고른다
const rank = seen => Object.entries(seen).sort((a, b) => b[1] - a[1]);
async function readDates(src, x, y, w, h, way, full) { const o = await getOcr(); return findDates((await o.recognize(prep(src, x, y, w, h, ...way))).data.text, full); }

/* ---------- 화면 ---------- */
let scan = null;   // { id, stream, photo, stop }
function sheetScan(id) {
  return bar(esc(label(item(id)))) + `<h2>날짜 비추기</h2><p class="lead" id="scanMsg">카메라를 준비하고 있어요.</p>
  <div class="cam" id="cam"><video id="vid" playsinline muted></video><canvas id="shot" hidden></canvas><div class="band" id="band"></div></div>
  <div id="found"></div>
  <div class="foot" style="margin-top:14px"><button class="btn ghost wide" data-do="pickphoto">사진으로 찍거나 고르기</button><button class="btn ghost wide" data-do="close">직접 적기</button></div>
  <input id="photo" type="file" accept="image/*" hidden><p class="small">사진은 휴대폰 밖으로 나가지 않아요. 글자 읽는 도구를 내려받으니 인터넷이 되는 곳에서 쓰세요. 처음 한 번만 조금 걸려요.</p>`;
}
const say = t => { const e = $("scanMsg"); if (e) e.textContent = t; };
function stopScan() { if (!scan) return; scan.stop = true; scan.stream?.getTracks().forEach(t => t.stop()); scan = null; }
async function startScan(id) {
  const me = scan = { id, stop: false };
  getOcr().catch(() => { if (!me.stop) say("글자 읽는 도구를 받지 못했어요. 인터넷을 확인하거나 날짜를 직접 적어 주세요."); });
  try {
    const st = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1080 } } });
    if (me.stop || me.photo) return st.getTracks().forEach(t => t.stop());
    me.stream = st; const v = $("vid"); v.srcObject = st; await v.play();
  } catch (e) { if (!me.stop && !me.photo) { $("cam").hidden = true; say("카메라를 열지 못했어요. 아래에서 사진으로 찍어 주세요."); } return; }
  say("글자 읽는 도구를 준비하고 있어요.");
  try { await getOcr(); } catch (e) { return; }
  if (me.stop || me.photo) return;
  say("날짜가 네모에 꽉 차게 맞추고 잠시 멈춰 주세요.");
  const seen = {}, t0 = Date.now();
  for (let n = 0; !me.stop && !me.photo; n++) {
    const v = $("vid"); if (!v?.videoWidth) { await new Promise(r => setTimeout(r, 200)); continue; }
    const b = bandRect(v); let L = [];
    try { L = await readDates(v, b.x, b.y, b.w, b.h, WAYS[n % WAYS.length], Date.now() - t0 < 7000); } catch (e) {}
    if (me.stop || me.photo) return;
    if (L[0]) {
      seen[L[0]] = (seen[L[0]] || 0) + 1; const k = rank(seen), lead = k[0][1] - (k[1]?.[1] || 0);
      if (lead >= 2 || k[0][1] >= 4) { v.pause(); me.stream.getTracks().forEach(t => t.stop()); return showDates([...new Set([...k.map(x => x[0]), ...L])], k.length > 1); }
    }
    if (n > 3 && Date.now() - t0 > 12000) say("잘 안 읽히면 밝은 곳에서 반 뼘쯤 떼고 비춰 보세요. 사진으로 찍어도 돼요.");
    await new Promise(r => setTimeout(r, 80));
  }
}
function bandRect(v) {   // 화면의 네모가 영상에서는 어디인지 (영상은 화면을 꽉 채우도록 잘려 보인다)
  const a = v.getBoundingClientRect(), b = $("band").getBoundingClientRect(), k = Math.max(a.width / v.videoWidth, a.height / v.videoHeight);
  return { x: (b.left - a.left - (a.width - v.videoWidth * k) / 2) / k, y: (b.top - a.top - (a.height - v.videoHeight * k) / 2) / k, w: b.width / k, h: b.height / k };
}
function showDates(L, split) {
  const i = item(scan.id), fix = d => i.made ? shiftMonths(d, i.made) : d, d = L[0], n = left(fix(d));
  say(split ? "숫자가 흐려서 다르게 읽혔어요. 포장과 견주어 맞는 것을 골라 주세요." : L.length > 1 ? "날짜가 여러 개 보여요. 유통기한을 골라 주세요." : "이 날짜가 맞는지 포장과 견주어 보세요.");
  $("found").innerHTML = `<div class="card"><p class="small">${i.made ? `제조일 ${dot(d)}에서 ${i.made / 12}년` : n < 0 ? "이미 지난 날짜예요. 제조일을 읽은 것은 아닌지 보세요." : expText(i, n)}</p><p class="date">${dot(fix(d))}</p>
  <div class="actions"><button class="btn primary" data-usedate="${fix(d)}">이 날짜 쓰기</button><button class="btn ghost" data-do="rescan">다시 비추기</button></div>
  ${L.length > 1 ? `<div class="chips" style="margin-top:12px">${L.slice(1, 4).map(x => `<button class="chip" data-usedate="${fix(x)}">${dot(fix(x))}</button>`).join("")}</div>` : ""}</div>`;
  $("found").scrollIntoView({ block: "nearest", behavior: "smooth" });
}
function shiftMonths(s, n) { const d = at(s), day = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n); d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return ymd(d); }

/* ---------- 사진으로 읽기 ---------- */
async function readPhoto(file) {
  if (!scan) return; const me = scan; me.photo = true; me.stream?.getTracks().forEach(t => t.stop());
  const img = new Image(); img.src = URL.createObjectURL(file);
  try { await img.decode(); } catch (e) { return say("이 사진은 열 수 없어요. 다른 사진을 골라 주세요."); }
  if (me.stop) return;
  const c = $("shot"), k = Math.min(1, 2400 / Math.max(img.naturalWidth, img.naturalHeight)); c.width = img.naturalWidth * k; c.height = img.naturalHeight * k;
  c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(img.src);
  $("cam").hidden = false; $("cam").classList.add("still"); $("vid").hidden = true; $("band").hidden = true; c.hidden = false; $("found").innerHTML = "";
  await tryAreas(me, [[0, 0, c.width, c.height, 2]]);
}
async function tryAreas(me, areas) {
  const job = me.job = {}; say("날짜를 찾고 있어요."); $("found").innerHTML = "";
  for (const [x, y, w, h, big = 1] of areas) {
    const seen = {}; let more = [];
    for (const [o, ...f] of WAYS) {
      let L; try { L = await readDates($("shot"), x, y, w, h, [o * big, ...f]); } catch (e) { return; }
      if (me.stop || me.job !== job) return;
      if (L[0]) { seen[L[0]] = (seen[L[0]] || 0) + 1; more = more.concat(L); const k = rank(seen); if (k[0][1] - (k[1]?.[1] || 0) >= 2) break; }
    }
    const k = rank(seen);   // 사진 전체에서 한 번만 읽힌 날짜는 믿지 않고 날짜 자리를 눌러 달라고 한다
    if (k.length && (big === 1 || k[0][1] > 1)) { showDates([...new Set([...k.map(x => x[0]), ...more])], k.length > 1 || k[0][1] < 2); return $("scanMsg").append(" 다르면 사진에서 날짜를 눌러 주세요."); }
  }
  say("날짜를 찾지 못했어요. 사진에서 날짜가 있는 곳을 손가락으로 눌러 주세요.");
}
document.addEventListener("click", e => {
  const d = e.target.closest("[data-usedate]")?.dataset.usedate;
  if (d) { const v = ui.stack.at(-2); if (v) v.draft = { ...v.draft, exp: d }; return close(); }
  if (e.target.id !== "shot" || !scan?.photo) return;
  const c = e.target, r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * c.width, y = (e.clientY - r.top) / r.height * c.height;
  tryAreas(scan, [.6, .8, .45].map(f => { const w = c.width * f, h = Math.min(c.height, w * .3); return [Math.max(0, Math.min(c.width - w, x - w / 2)), Math.max(0, Math.min(c.height - h, y - h / 2)), w, h]; }));
});
document.addEventListener("change", e => { if (e.target.id === "photo" && e.target.files[0]) { readPhoto(e.target.files[0]); } });
document.addEventListener("visibilitychange", () => { if (document.hidden && scan?.stream && !scan.photo) { const id = scan.id; stopScan(); document.addEventListener("visibilitychange", function f() { if (document.hidden) return; document.removeEventListener("visibilitychange", f); if (ui.stack.at(-1)?.key === "scan:" + id) render(); }); } });
