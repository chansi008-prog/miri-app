"use strict";
// 그림 모음. 모두 직접 그린 벡터 그림이라 확대해도 깨지지 않는다.
const LINE = "#4A2A14";

/* ---------- 물품 그림 (48×48, 바닥은 아래쪽) ---------- */
const PIC = {
  water: `<path d="M19 5h10v5c0 4 6 5 6 11v21c0 2-1 3-3 3H16c-2 0-3-1-3-3V21c0-6 6-7 6-11z" fill="#CDEBF7"/><path d="M18 2.500h12V8H18zM13 24h22v11H13z" fill="#2F86C8"/><path d="M17 30q3-4 6 0t7-1" stroke="#fff" fill="none"/>`,
  rice: `<path d="M5 20h38l-5 21c-.5 2-1.500 3-3.500 3h-21c-2 0-3-1-3.500-3z" fill="#fff"/><path d="M8 19c2-9 9-8 10-10 3-3 8-2 10 0 4 0 11 3 12 10z" fill="#FFFDF6"/><path d="M3.500 18h41v5h-41z" fill="#E4572E"/><path d="M17 12l2 2M26 11l2 2M32 14l1 2M15 32h18" fill="none"/>`,
  cracker: `<path d="M8 11l31-3 2 34-31 3z" fill="#F2B63C"/><path d="M8 11l31-3 .5 7L8.500 18z" fill="#D9482B"/><circle cx="21" cy="31" r="8" fill="#F7DDA4"/><circle cx="32" cy="34" r="6.500" fill="#F7DDA4"/><path d="M18 29h.1M23 29h.1M21 34h.1M31 33h.1M34 35.500h.1" stroke-width="2.600"/>`,
  noodle: `<path d="M9 14h31l-4 28c-.3 2-1 3-3 3H16c-2 0-2.700-1-3-3z" fill="#D9302A"/><path d="M10.500 23h28l-1.700 12H12.200z" fill="#FFF7E3"/><path d="M15 31c2-6 4 2 6-2s4 3 6-1 3 2 6 0" stroke="#E8962E" stroke-width="2.600" fill="none"/><path d="M7 9h35v5.500H7z" fill="#FFF0C4"/><path d="M42 10l4-4" fill="none"/>`,
  can: `<path d="M8 13v26c0 8 32 8 32 0V13z" fill="#3F8FB5"/><ellipse cx="24" cy="13" rx="16" ry="5" fill="#E3E8EA"/><path d="M14 31c5-7 12-7 16 0-4 6-11 6-16 0zM30 31l5-4v8z" fill="#fff"/><ellipse cx="24" cy="12" rx="5" ry="1.700" fill="none"/>`,
  sweet: `<path d="M15 24L5 17l1 15zM33 24l10-7-1 15z" fill="#F4A9B8"/><circle cx="24" cy="25" r="11" fill="#E8607A"/><path d="M18 18c5 3 5 11 2 16M26 15c5 5 5 14 1 20" stroke="#FFE3E8" fill="none"/>`,
  burner: `<path d="M5 27h38v14H5z" fill="#4E6B7A"/><path d="M9 41h5v4H9zM34 41h5v4h-5z" fill="#31444E"/><circle cx="35" cy="34" r="4" fill="#F2F2EC"/><path d="M12 27c0-4 20-4 20 0z" fill="#9FB2BB"/><path d="M15 21c-3-4 1-6 1-9 3 3 5 5 2 9zM23 21c-3-5 2-7 1-12 4 4 5 8 2 12zM30 21c-2-3 1-5 1-7 2 2 4 4 2 7z" fill="#4AA8E0"/>`,
  butane: `<path d="M14 15c0-5 20-5 20 0v27c0 3-20 3-20 0z" fill="#D9482B"/><path d="M19 6h10v6H19z" fill="#E3E8EA"/><path d="M14 21h20v13H14z" fill="#FFE9A8"/><path d="M24 32c-5-2-3-5 0-9 3 4 5 7 0 9z" fill="#F08A24"/>`,
  jug: `<path d="M9 16h30v25c0 2-1 4-4 4H13c-3 0-4-2-4-4z" fill="#BFE4F4"/><path d="M9 29h30v12c0 2-1 4-4 4H13c-3 0-4-2-4-4z" fill="#6DB9DE"/><path d="M14 16c0-13 20-13 20 0" fill="none" stroke-width="3.400"/><path d="M36 35h7v5" fill="none" stroke-width="3.400"/>`,
  toiletbag: `<path d="M9 7h30l3 36c-12 3-24 3-36 0z" fill="#6FBFB2"/><path d="M9 7h30l.6 6H8.500z" fill="#3E8E82"/><path d="M17 18h6v9h11c0 7-3 9-6 10v3H18v-5c-2-2-2-5-1-8z" fill="#fff"/><path d="M22 27h13" stroke-width="3"/>`,
  tissue: `<path d="M7 14v25c0 7 27 7 27 0V14z" fill="#fff"/><path d="M34 16c5 0 9 2 9 5v22l-4.500-2-4.500 2z" fill="#F1F1EC"/><ellipse cx="20.500" cy="14" rx="13.500" ry="6" fill="#fff"/><ellipse cx="20.500" cy="14" rx="5" ry="2.300" fill="#C79A6B"/><path d="M12 28h1.500M19 31h1.500M27 28h1.500M15 37h1.500M24 38h1.500" stroke="#B7C3C6"/>`,
  wet: `<path d="M5 20c0-2 2-3 4-3h30c2 0 4 1 4 3v19c0 2-2 4-4 4H9c-2 0-4-2-4-4z" fill="#8CCBE8"/><path d="M14 23h20v13H14z" fill="#fff"/><path d="M19 29c2-4 4-15 9-20 1 6 6 8 4 13-1 4-2 5-3 7z" fill="#FDFDFB"/>`,
  pad: `<path d="M7 14l34-3 2 30-35 4z" fill="#F4A9C4"/><path d="M18 20c0-4 12-4 12 0v5c6 0 6 7 0 7v4c0 4-12 4-12 0v-4c-6 0-6-7 0-7z" fill="#fff"/><path d="M24 23v11" stroke="#F4A9C4"/>`,
  gel: `<path d="M12 22h24v20c0 2-1 3-3 3H15c-2 0-3-1-3-3z" fill="#CFEFE2"/><path d="M19 15h10v7H19z" fill="#3E8E82"/><path d="M24 15V7h-9v4" fill="none" stroke-width="3.400"/><path d="M12 31h24v9H12z" fill="#7ACDB0"/>`,
  bags: `<path d="M14 12c-5 8-9 15-8 24 1 8 8 9 18 9s17-1 18-9c1-9-3-16-8-24z" fill="#5A6570"/><path d="M14 12c-3-3-2-7 1-7 3 3 6 3 9 0 3 3 6 3 9 0 3 0 4 4 1 7z" fill="#76828D"/><path d="M14 24c-2 4-3 8-2 12" stroke="#A9B4BD" fill="none"/>`,
  soap: `<path d="M6 27c0-5 4-8 9-8h18c5 0 9 3 9 8v6c0 5-4 8-9 8H15c-5 0-9-3-9-8z" fill="#F6C6D6"/><ellipse cx="24" cy="27" rx="12" ry="4.500" fill="#FBE3EB"/><circle cx="15" cy="12" r="4" fill="#DDF2FA"/><circle cx="26" cy="9" r="5.500" fill="#DDF2FA"/><circle cx="36" cy="14" r="3" fill="#DDF2FA"/>`,
  aid: `<path d="M17 13V8h14v5" fill="none" stroke-width="3.400"/><path d="M5 14h38v27c0 2-1 3-3 3H8c-2 0-3-1-3-3z" fill="#fff"/><path d="M21 20h6v6h6v6h-6v6h-6v-6h-6v-6h6z" fill="#3E9B57"/>`,
  pill: `<path d="M13 17h22v25c0 2-1 3-3 3H16c-2 0-3-1-3-3z" fill="#F2A23A"/><path d="M11 8h26v9H11z" fill="#fff"/><path d="M13 24h22v13H13z" fill="#FFF7E3"/><path d="M24 27v7M20.500 30.500h7" stroke="#D9482B" stroke-width="2.600"/>`,
  mask: `<path d="M9 22C2 18 2 32 11 33M39 22c7-4 7 10-2 11" fill="none"/><path d="M8 20c10-1 10-6 16-6s6 5 16 6v10c-3 8-9 11-16 11S11 38 8 30z" fill="#fff"/><path d="M14 25c7 2 13 2 20 0M14 31c7 2 13 2 20 0" fill="none" stroke="#9FB2BB"/>`,
  light: `<path d="M4 20h24v12H4z" fill="#F2B63C"/><path d="M28 20l9-6v24l-9-6z" fill="#F2B63C"/><path d="M37 13h5v26h-5z" fill="#FFF3B0"/><path d="M14 20v-4h7v4" fill="#D9482B"/><path d="M8 25v3M12 25v3" fill="none"/>`,
  lantern: `<path d="M15 14C15 2 33 2 33 14" fill="none"/><path d="M14 14h20v5H14zM12 39h24v6H12z" fill="#3E8E5A"/><path d="M15 19h18l2 20H13z" fill="#FFF3B0"/><path d="M24 24v9M20 27l8 4" stroke="#F2A23A" stroke-width="2.600"/>`,
  radio: `<path d="M12 15L34 4" fill="none"/><path d="M5 15h38v29H5z" fill="#C8492F"/><circle cx="16" cy="30" r="8" fill="#F3E3C3"/><path d="M13 28h6M13 32h6" /><path d="M28 21h11v6H28z" fill="#FFF7E3"/><circle cx="31" cy="35" r="2.600" fill="#F2B63C"/><circle cx="38" cy="35" r="2.600" fill="#F2B63C"/>`,
  battery: `<path d="M9 12h12v32H9zM27 12h12v32H27z" fill="#3A4650"/><path d="M12.500 7h5v5h-5zM30.500 7h5v5h-5z" fill="#E3E8EA"/><path d="M9 12h12v11H9zM27 12h12v11H27z" fill="#F2A23A"/><path d="M15 30v6M12 33h6M33 30v6M30 33h6" stroke="#fff"/>`,
  power: `<path d="M9 8h22c2 0 3 1 3 3v31c0 2-1 3-3 3H9c-2 0-3-1-3-3V11c0-2 1-3 3-3z" fill="#4A7FB5"/><path d="M21 15l-7 12h6l-2 10 8-13h-6z" fill="#FFE27A"/><path d="M34 15c10-2 2 18 9 21v6" fill="none" stroke-width="2.600"/>`,
  fire: `<path d="M16 21h16v24H16z" fill="#D9482B"/><path d="M18 13h12v8H18z" fill="#E3E8EA"/><path d="M24 12c-5-2-3-6 0-10 3 4 5 8 0 10z" fill="#F7B733"/>`,
  whistle: `<path d="M4 17h24c10 0 15 6 15 13s-6 13-13 13-12-5-12-12v-4H4z" fill="#F08A24"/><circle cx="30" cy="30" r="6" fill="#FFE9A8"/><path d="M19 17V9h7" fill="none"/>`,
  blanket: `<path d="M6 17c0-3 2-5 5-5h27c3 0 5 2 5 5v23c0 3-2 4-4 4H10c-2 0-4-1-4-4z" fill="#D65F4B"/><path d="M6 24h37M6 33h37M18 12v32M31 12v32" stroke="#FFE0C2" fill="none" stroke-width="2.600"/><path d="M6 17c0 6 37 6 37 0" fill="none"/>`,
  shirt: `<path d="M16 8L4 16l5 9 5-3v22h21V22l5 3 4-9-12-8c-2 5-14 5-16 0z" fill="#5FA36A"/><path d="M14 30h21M14 35h21" stroke="#DDF0C8"/>`,
  rain: `<path d="M24 6c12 0 20 9 20 20-4-4-9-4-10 0-3-4-7-4-10 0-3-4-7-4-10 0-1-4-6-4-10 0C4 15 12 6 24 6z" fill="#F2C230"/><path d="M24 3v36c0 7-9 7-9 0" fill="none" stroke-width="2.800"/>`,
  ext: `<path d="M14 19c0-6 18-6 18 0v23c0 4-18 4-18 0z" fill="#D9302A"/><path d="M19 9h9v6h-9z" fill="#3A4650"/><path d="M28 10h10M19 11C8 11 8 21 9 32" fill="none" stroke-width="3"/><path d="M17 25h12v9H17z" fill="#FFF7E3"/>`,
  glove: `<path d="M13 44V28L8 20c-2-4 3-6 5-3l3 5V9c0-4 5-4 5 0V6c0-4 6-4 6 0v3c0-4 5-4 5 0v4c0-3 5-3 5 0v19l-3 12z" fill="#E8B84A"/><path d="M13 36h22" stroke="#D9482B" stroke-width="3"/>`,
  shoes: `<path d="M4 20c6 3 11 2 14-4l15 13c6 2 11 3 11 9H5c-2-5-2-12-1-18z" fill="#4A7FB5"/><path d="M4 37h40v6H5z" fill="#fff"/><path d="M20 24l5-4M25 28l4-4" stroke="#fff"/>`,
  tool: `<path d="M29 7c6-4 13 0 13 7l-7 1-4-4zM29 9L8 33c-4 5 3 12 8 7l21-23" fill="#9FB2BB"/><path d="M19 23L8 34c-4 5 3 11 8 7l11-11z" fill="#D9482B"/>`,
  backpack: `<path d="M17 9c0-8 14-8 14 0" fill="none" stroke-width="3"/><path d="M8 22C8 4 40 4 40 22v20c0 2-1 3-3 3H11c-2 0-3-1-3-3z" fill="#D9482B"/><path d="M13 27h22v13H13z" fill="#F2854F"/><path d="M13 31h22M24 31v4M15 18h18" fill="none"/>`,
  cash: `<path d="M4 15l37-4 3 22-37 4z" fill="#8CC49A"/><circle cx="24" cy="24" r="6.500" fill="#DDF0C8"/><circle cx="16" cy="39" r="6" fill="#F2B63C"/><circle cx="28" cy="40" r="5" fill="#E3E8EA"/>`,
  paper: `<path d="M10 4h20l9 9v32H10z" fill="#fff"/><path d="M30 4v9h9" fill="#E3E8EA"/><path d="M15 15h9v9h-9z" fill="#8CCBE8"/><path d="M28 19h6M15 30h19M15 36h14" fill="none"/>`,
  bottle: `<path d="M15 19h18v22c0 3-1 4-4 4H19c-3 0-4-1-4-4z" fill="#FFF7E3"/><path d="M14 13h20v6H14z" fill="#F4A9B8"/><path d="M18 13c0-5 4-4 4-8h4c0 4 4 3 4 8z" fill="#F7C99A"/><path d="M15 27h5M15 33h7" />`,
  paw: `<path d="M24 24c8 0 13 8 12 14-1 5-7 5-12 4-5 1-11 1-12-4-1-6 4-14 12-14z" fill="#A86B3C"/><ellipse cx="9" cy="22" rx="4" ry="6" fill="#A86B3C"/><ellipse cx="18" cy="13" rx="4" ry="6" fill="#A86B3C"/><ellipse cx="30" cy="13" rx="4" ry="6" fill="#A86B3C"/><ellipse cx="39" cy="22" rx="4" ry="6" fill="#A86B3C"/>`,
};
// 따로 그리지 않은 물품은 비슷한 그림을 쓴다
const PIC_OF = { waterS: "water", sweet: "sweet", salt: "pill", dish: "rice", tooth: "gel", bleach: "gel", pain: "pill", stomach: "pill", rx: "pill", test: "aid", foil: "blanket", hotpack: "blanket", clothes: "shirt", winter: "shirt", cool: "shirt", ice: "shirt", sun: "shirt", smoke: "mask", helmet: "tool", tape: "tool", rope: "tool", anchor: "tool", sand: "bags", boots: "shoes", snow: "tool", chain: "tool", pipe: "tool", gas: "mask", suit: "glove", contact: "paper", key: "paper", formula: "bottle", diaper: "pad", petfood: "paw", petgear: "paw" };
const PIC_CAT = { food: "can", toilet: "soap", med: "pill", power: "battery", warm: "shirt", tool: "tool", doc: "paper", care: "paw" };
const picName = i => PIC[i.id] ? i.id : PIC_OF[i.id] || PIC_CAT[i.cat];
const inPic = (n, x, y, s, extra = "") => `<g transform="translate(${x} ${y}) scale(${s / 48})" stroke="${LINE}" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round" ${extra}>${PIC[n]}</g>`;
const pic = i => `<svg class="pic" viewBox="0 0 48 48" aria-hidden="true">${inPic(picName(i), 0, 0, 48)}</svg>`;

/* ---------- 재난 그림 ---------- */
const SIT_PIC = {
  quake: `<path d="M3 42l10-3 6 3 7-4 7 4 12-2v5H3z" fill="#8A5A34"/><path d="M9 39V20L24 7l15 13v18l-9 2-4-3-5 4-3-3z" fill="#F3D9A4"/><path d="M5 22L24 5l19 17-4 3-15-13L9 25z" fill="#C8492F"/><path d="M25 14l-4 8 6 4-5 7 3 5" fill="none" stroke-width="2.600"/><path d="M12 27h6v6h-6zM30 27h6v6h-6z" fill="#8CCBE8"/>`,
  storm: `<path d="M12 27C3 27 3 16 12 16c1-9 15-11 18-3 9-2 13 14 3 14z" fill="#8FA9BA"/><path d="M14 32l-3 7M23 32l-3 9M32 32l-3 7M39 31l-3 7" stroke="#2F86C8" stroke-width="3" fill="none"/>`,
  cold: `<circle cx="24" cy="34" r="11" fill="#fff"/><circle cx="24" cy="18" r="8.500" fill="#fff"/><path d="M15 23c5 4 13 4 18 0l1 4c-3 2-5 2-6 2l1 7h-5l-1-7c-4 0-7-1-9-2z" fill="#D9482B"/><path d="M16 11h16M19 11V4h10v7" fill="#4A7FB5"/><path d="M21 17h.1M27 17h.1M24 20l4 1" stroke-width="2.800"/>`,
  heat: `<path d="M24 2l4 7 8-3 1 8 8 2-4 8 4 7-8 2-1 8-8-3-4 7-4-7-8 3-1-8-8-2 4-7-4-8 8-2 1-8 8 3z" fill="#F7B733"/><circle cx="24" cy="24" r="11" fill="#FFD95E"/><path d="M19 23h.1M29 23h.1" stroke-width="3"/><path d="M20 28c2 2 6 2 8 0" fill="none"/>`,
  blackout: `<path d="M24 4c16 0 18 17 9 24-2 2-2 4-2 6H17c0-2 0-4-2-6C6 21 8 4 24 4z" fill="#5E6B8C"/><path d="M18 34h12v6H18zM20 40h8v4h-8z" fill="#C9D1D6"/><path d="M26 11l-7 9h6l-3 8 8-11h-6z" fill="#FFE27A"/>`,
  nowater: `<path d="M5 14h18v-5h-5V5h15v4h-5v5h4c7 0 9 4 9 11h-9c0-2-1-3-3-3H5z" fill="#AEBBC2"/><path d="M36 31c4 5 5 7 5 9a5 5 0 0 1-10 0c0-2 1-4 5-9z" fill="#CDEBF7" stroke-dasharray="3 3"/><path d="M8 32l13 12M21 32L8 44" stroke="#D9302A" stroke-width="3.600"/>`,
  wildfire: `<path d="M15 3l10 15h-5l8 12H19v9h-7v-9H3l8-12H6z" fill="#3E8E5A"/><path d="M33 45c-9 0-12-6-10-12 1-4 5-5 5-11 6 2 7 6 7 9 2-1 2-3 2-5 5 5 6 9 5 12-1 4-4 7-9 7z" fill="#F08A24"/><path d="M33 45c-4 0-6-3-4-7l4-5c3 4 5 5 5 8s-2 4-5 4z" fill="#FFE27A"/>`,
  fire: `<path d="M24 45C10 45 6 35 9 26c2-6 9-9 8-20 10 3 13 11 12 17 3-1 4-5 4-8 8 7 9 14 7 20-2 6-7 10-16 10z" fill="#E4572E"/><path d="M24 45c-7 0-10-5-7-11 2-4 6-5 6-11 6 5 10 9 9 15-1 4-4 7-8 7z" fill="#FFC93C"/>`,
  virus: `<path d="M24 5v6M24 37v6M5 24h6M37 24h6M10 10l5 5M33 33l5 5M10 38l5-5M33 15l5-5" stroke-width="3.400"/><circle cx="24" cy="24" r="14" fill="#8CBF4B"/><path d="M18 22h.1M30 22h.1" stroke-width="3.600"/><path d="M19 31c2-3 8-3 10 0" fill="none"/><circle cx="31" cy="29" r="2" fill="#6A9C33"/>`,
  war: `<path d="M12 36V24c0-16 24-16 24 0v12z" fill="#D9302A"/><path d="M7 36h34v8H7z" fill="#4E6B7A"/><path d="M18 25c0-4 2-6 5-6" stroke="#fff" fill="none"/><path d="M24 2v4M7 9l3 3M41 9l-3 3M3 22h4M41 22h4" stroke="#F08A24" stroke-width="3"/>`,
};
const sitPic = (id, c = "ic") => `<svg class="${c}" viewBox="0 0 48 48" aria-hidden="true"><g stroke="${LINE}" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round">${SIT_PIC[id]}</g></svg>`;

/* ---------- 다람쥐 (220×236) ---------- */
// mood: sad(텅 빔) / so(채우는 중) / good(다 채움).  look: 재난마다 다른 차림
const FUR = "#DB8B45", DK = "#5E3318", CREAM = "#FFF1D8";
function chipmunk(mood = "good", look = "") {
  const coat = look === "storm", hold = { blackout: 1, nowater: 1, fire: 1, heat: 1, war: 1 }[look];
  const mask = look === "virus" || look === "wildfire";
  const tail = `<path d="M146 208c44 4 68-36 62-84-4-34-18-60-38-62-17-1-24 15-15 27 7 9 8 20 4 33-6 20-22 30-32 44z" fill="${FUR}"/><path d="M160 196c26-10 37-42 32-74-3-22-11-42-21-46" stroke="${DK}" stroke-width="9" fill="none"/><path d="M152 186c20-12 29-36 27-60-1-13-5-24-10-31" stroke="${CREAM}" stroke-width="6" fill="none"/>`;
  const ears = `<path d="M52 52C38 34 44 12 58 14c12 1 21 13 23 23zM158 52c14-18 8-40-6-38-12 1-21 13-23 23z" fill="${FUR}"/><path d="M58 42c-7-10-5-19 1-19 6 1 10 7 12 13zM152 42c7-10 5-19-1-19-6 1-10 7-12 13z" fill="#F4B79A" stroke="none"/>`;
  const body = `<path d="M70 122c-26 16-34 58-20 88 14 14 96 14 110 0 14-30 6-72-20-88z" fill="${coat ? "#F2C230" : FUR}"/>${coat ? `<path d="M105 128v88" fill="none"/><path d="M98 186h.1M98 204h.1" stroke-width="5"/>` : `<path d="M79 214c-14-24-10-64 26-68 36 4 40 44 26 68z" fill="${CREAM}" stroke="none"/><path d="M53 166c-4 12-3 24 1 35M157 166c4 12 3 24-1 35" stroke="${DK}" stroke-width="6" fill="none"/>`}<path d="M52 216c0-12 12-15 22-13 10 2 15 7 14 14-8 5-36 5-36-1zM158 216c0-12-12-15-22-13-10 2-15 7-14 14 8 5 36 5 36-1z" fill="${coat ? "#D9482B" : "#C67535"}"/>${coat ? "" : `<path d="M62 210v5M70 210v5M140 210v5M148 210v5" stroke-width="2"/>`}`;
  const head = `<path d="M105 26c36 0 56 22 60 52 5 32-20 52-60 52S40 110 45 78c4-30 24-52 60-52z" fill="${FUR}"/>
    <g fill="none"><path d="M105 30v28" stroke="${DK}" stroke-width="8"/><path d="M90 33c-3 9-4 17-2 24M120 33c3 9 4 17 2 24" stroke="${CREAM}" stroke-width="5"/><path d="M78 38c-4 7-6 12-6 18M132 38c4 7 6 12 6 18" stroke="${DK}" stroke-width="5"/></g>
    <path d="M58 76c2-13 14-19 26-15 8 3 14 11 21 11s13-8 21-11c12-4 24 2 26 15 3 27-13 50-47 50S55 103 58 76z" fill="${CREAM}" stroke="none"/>
    <path d="M47 86c7-4 14-6 20-5M163 86c-7-4-14-6-20-5" stroke="${DK}" stroke-width="5" fill="none"/>
    <ellipse cx="62" cy="102" rx="10" ry="6.500" fill="#F39A86" opacity=".65" stroke="none"/><ellipse cx="148" cy="102" rx="10" ry="6.500" fill="#F39A86" opacity=".65" stroke="none"/>`;
  const eyes = `<g stroke="none"><ellipse cx="80" cy="82" rx="8.500" ry="${mood === "sad" ? 10.5 : 9.5}" fill="#2A1608"/><ellipse cx="130" cy="82" rx="8.500" ry="${mood === "sad" ? 10.5 : 9.5}" fill="#2A1608"/><circle cx="83" cy="78" r="3.200" fill="#fff"/><circle cx="133" cy="78" r="3.200" fill="#fff"/><circle cx="77" cy="87" r="1.600" fill="#fff"/><circle cx="127" cy="87" r="1.600" fill="#fff"/></g>`;
  const brow = mood === "sad" ? `<path d="M68 69l15-7M142 69l-15-7" stroke-width="3.600" fill="none"/>` : mood === "so" ? `<path d="M70 66q7-4 13-2M140 66q-7-4-13-2" fill="none"/>` : "";
  const mouth = mask ? `<path d="M68 96c14-4 24-10 37-10s23 6 37 10v14c-8 10-20 16-37 16s-29-6-37-16z" fill="#fff"/><path d="M76 103c20 5 38 5 58 0M78 113c18 5 36 5 54 0M68 98L48 88M142 98l20-10" fill="none" stroke="#9FB2BB" stroke-width="2.400"/>`
    : `<path d="M97 92c2-4 14-4 16 0 1 4-5 8-8 8s-9-4-8-8z" fill="${DK}"/>` + (mood === "sad" ? `<path d="M105 100v4M95 113c4-7 16-7 20 0" fill="none"/>` : `<path d="M105 109h.1M101 107h8v8h-8z" fill="#fff" stroke-width="2"/><path d="M90 104c2 6 12 7 15 0 3 7 13 6 15 0" fill="none"/>`);
  const hat = { quake: `<path d="M44 62c-2-64 124-64 122 0z" fill="#F2B63C"/><path d="M36 60h138c3 0 3 10 0 10H36c-3 0-3-10 0-10z" fill="#E09A1F"/><path d="M96 16h18v42H96z" fill="#FFD66B"/>`,
    war: `<path d="M44 62c-2-60 124-60 122 0z" fill="#6E8B4A"/><path d="M38 60h134v9H38z" fill="#56703A"/><path d="M60 42c8-4 14 2 22-3M110 34c8 4 16-3 24 3" stroke="#56703A" stroke-width="6" fill="none"/>`,
    cold: `<path d="M48 58c0-58 114-58 114 0z" fill="#D9482B"/><path d="M42 54c40-10 86-10 126 0v15c-40-9-86-9-126 0z" fill="#FFF1D8"/><circle cx="105" cy="13" r="11" fill="#FFF1D8"/><path d="M70 26l6 18M92 17l3 24M118 17l-3 24M140 26l-6 18" stroke="#F2A08F" fill="none"/>`,
    heat: `<path d="M22 60c30-16 136-16 166 0-20 13-146 13-166 0z" fill="#EBC978"/><path d="M62 52c0-46 86-46 86 0-20 6-66 6-86 0z" fill="#F4DA97"/><path d="M62 52c20 6 66 6 86 0v-9c-20 6-66 6-86 0z" fill="#D9482B"/>` }[look] || "";
  const hood = coat ? `<path d="M105 8c50 0 76 30 74 76-2 36-28 52-74 52S33 120 31 84C29 38 55 8 105 8z" fill="#F2C230"/>` : "";
  const neck = look === "cold" ? `<path d="M58 120c26 16 68 16 94 0l6 14c-10 7-20 10-28 11l6 34h-19l-5-33c-22 1-42-3-60-12z" fill="#3E8E82"/><path d="M118 168h17M116 158h17" stroke="#CDEBE2" stroke-width="3"/>` : look === "wildfire" ? `<path d="M66 128c6 20 8 50 6 84M144 128c-6 20-8 50-6 84" stroke="#C8492F" stroke-width="10" fill="none"/>` : "";
  const acorn = `<path d="M88 156c0 20 10 28 17 32 7-4 17-12 17-32z" fill="#C98A3E"/><path d="M84 158c-2-16 44-16 42 0-8 4-34 4-42 0z" fill="#8A5527"/><path d="M105 146v-7" stroke-width="4"/><path d="M95 166c0 6 2 10 4 13" stroke="#F0C27C" fill="none"/>`;
  const item = { blackout: `<path d="M118 152L196 96l22 64z" fill="#FFF3B0" opacity=".75" stroke="none"/><g transform="rotate(-8 105 165)"><path d="M62 156h42v18H62zM104 156l16-8v34l-16-8z" fill="#D9482B"/></g>`, nowater: `<path d="M72 158h66l-8 42H80z" fill="#4A9BD0"/><path d="M72 158c0-7 66-7 66 0s-66 7-66 0z" fill="#CDEBF7"/><path d="M74 158c4-28 58-28 62 0" fill="none"/>`,
    fire: `<path d="M88 152c0-8 34-8 34 0v48c0 6-34 6-34 0z" fill="#D9302A"/><path d="M98 134h14v12H98z" fill="#3A4650"/><path d="M112 138h14M98 139c-20 0-18 16-16 30" stroke-width="5" fill="none"/><path d="M94 166h22v14H94z" fill="#FFF1D8"/>`, heat: `<path d="M105 196v-22" stroke-width="6"/><path d="M105 178c-32-4-34-38 0-38s32 34 0 38z" fill="#7CC4E0"/><path d="M105 176v-34M105 176l-16-28M105 176l16-28" fill="none" stroke="#fff"/>`,
    war: `<path d="M78 158l48-22" fill="none"/><path d="M70 158h70v36H70z" fill="#C8492F"/><circle cx="90" cy="176" r="11" fill="#F3E3C3"/><path d="M110 166h22v9h-22z" fill="#FFF1D8"/><path d="M114 185h.1M126 185h.1" stroke-width="6"/>` }[look];
  const held = item || (mood === "sad" ? "" : acorn), sleeve = coat ? "#F2C230" : FUR, px = hold ? 22 : 12;
  const arms = `<path d="M64 142c-6 16 2 30 ${105 - px - 72 + 8} 30" stroke="${LINE}" stroke-width="21" fill="none"/><path d="M146 142c6 16-2 30-${105 - px - 72 + 8} 30" stroke="${LINE}" stroke-width="21" fill="none"/><path d="M64 142c-6 16 2 30 ${105 - px - 72 + 8} 30" stroke="${sleeve}" stroke-width="15" fill="none"/><path d="M146 142c6 16-2 30-${105 - px - 72 + 8} 30" stroke="${sleeve}" stroke-width="15" fill="none"/><circle cx="${105 - px}" cy="172" r="8.500" fill="#C67535"/><circle cx="${105 + px}" cy="172" r="8.500" fill="#C67535"/>`;
  const sweat = mood === "sad" && !look ? `<path d="M172 46c6 9 8 12 8 16a8 8 0 0 1-16 0c0-4 2-7 8-16z" fill="#8CCBE8"/>` : "";
  return `<g stroke="${LINE}" stroke-width="3.200" stroke-linejoin="round" stroke-linecap="round">${tail}${hood}${look === "storm" ? "" : ears}${body}${head}${eyes}${brow}${mouth}${neck}${hat}${held}${arms}${sweat}</g>`;
}
const squirrel = (mood, look, c = "sq") => `<svg class="${c}" viewBox="-4 -4 228 232" aria-hidden="true">${chipmunk(mood, look)}</svg>`;

/* ---------- 나무 (390×650) ---------- */
// 달마다 나무가 바뀐다
const SEASONS = {
  spring: { sky: "#BFE3EE", leaf: "#4F8B3F", leaf2: "#6AA653", leaf3: "#3C7230", hill: "#A9D18E", grass: "#7DB757", dot: "#F7B7CB" },
  summer: { sky: "#9AD5EC", leaf: "#2F7A3F", leaf2: "#469654", leaf3: "#22602F", hill: "#8CC98A", grass: "#58A349", dot: "#E0503A" },
  autumn: { sky: "#CFE2E4", leaf: "#B4521F", leaf2: "#D5762C", leaf3: "#8E3D14", hill: "#D9B66A", grass: "#B9A04A", dot: "#F2C230" },
  winter: { sky: "#BCD6E6", leaf: "#3F7360", leaf2: "#588C78", leaf3: "#2E5A4A", hill: "#DCE9F0", grass: "#F4F9FC", dot: "#FFFFFF" },
};
const seasonName = (m = new Date().getMonth()) => m < 2 || m === 11 ? "winter" : m < 5 ? "spring" : m < 8 ? "summer" : "autumn";
const isNight = () => matchMedia("(prefers-color-scheme: dark)").matches;
// 굴 하나: list = [그림 이름 또는 빈칸(null)]
function hollow(cx, cy, rx, list, late) {
  const gap = rx * 1.72 / list.length, s = 44, x0 = cx - gap * list.length / 2 + (gap - s) / 2, y = cy + 30 - s;
  return `<path d="M${cx - rx - 9} ${cy + 3}c-3-38 34-58 ${rx + 7}-59 50-1 ${rx + 10} 20 ${rx + 11} 55 1 34-36 54-${rx + 12} 54-44 0-${rx + 4}-16-${rx + 6}-50z" fill="#B87B47" stroke="${LINE}" stroke-width="3"/>
  <path d="M${cx - rx} ${cy + 2}c-1-30 30-47 ${rx}-47s${rx + 1} 16 ${rx} 46c0 28-32 43-${rx} 43s-${rx - 1}-14-${rx}-42z" fill="#3B2111"/>
  <path d="M${cx - rx + 4} ${cy + 20}c24-7 ${rx * 1.5}-7 ${rx * 2 - 8} 0-8 18-38 25-${rx - 4} 25s-${rx - 12}-7-${rx - 4}-25z" fill="#6B4223"/>
  ${list.map((n, k) => n ? inPic(n, x0 + k * gap, y + (k % 2) * 3, s) : `<rect x="${x0 + k * gap + 7}" y="${y + 5 + (k % 2) * 3}" width="${s - 14}" height="${s - 7}" rx="6" fill="none" stroke="#D9B48C" stroke-width="2" stroke-dasharray="4 4.500"/>`).join("")}
  ${late ? `<g transform="rotate(-7 ${cx + 40} ${cy - 24})"><path d="M${cx + 6} ${cy - 36}h72v23h-72z" fill="#fff" stroke="#C42B1C" stroke-width="2.600"/><text x="${cx + 42}" y="${cy - 19.500}" text-anchor="middle" font-size="14" fill="#C42B1C">기한 지남</text></g>` : ""}`;
}
const sign = (x, y, t, n, bad, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M2 1l132-2 3 15-4 15-131 2-3-16z" fill="${bad ? "#FFD9CC" : "#FBE3AE"}" stroke="${LINE}" stroke-width="2.800" stroke-linejoin="round"/><path d="M12 6h16M98 25h24" stroke="#D9B26A" stroke-width="2" opacity="${bad ? 0 : 1}"/><circle cx="8" cy="14" r="2" fill="${LINE}"/><circle cx="128" cy="14" r="2" fill="${LINE}"/><text x="17" y="21" font-size="16.500" fill="#3E2612">${t}</text><text x="121" y="21" font-size="18" text-anchor="end" fill="${bad ? "#B3261A" : "#2F6B3A"}">${n > 99 ? "99+" : n}일</text></g>`;
const cloud = (x, y, s, o = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M10 30C-4 28 0 10 14 13 18-4 44-4 47 11c16-5 22 18 6 19z" fill="#fff" opacity="${o}"/>`;
function crown(c, h = 176) {   // 나뭇잎 더미
  return `<path d="M-20-20h430v${h - 30}c-10 26-44 34-62 18-12 22-50 28-68 8-16 22-56 24-72 4-18 20-56 20-72 0-16 18-54 16-66-6-20 16-58 10-70-16-8 6-16 6-20 4z" fill="${c.leaf}"/>`;
}
function leaves(c, win) {
  const bumps = [[24, 76], [78, 108], [140, 92], [196, 122], [252, 96], [312, 116], [360, 84], [46, 132], [284, 140], [112, 138]];
  return bumps.map(([x, y], k) => `<path d="M${x - 17} ${y}q7 12 17 1 9 11 18-2" fill="none" stroke="${k % 2 ? c.leaf2 : c.leaf3}" stroke-width="5" stroke-linecap="round"/>`).join("")
    + [[60, 88], [168, 110], [228, 84], [338, 100], [20, 112], [376, 122], [270, 122]].map(([x, y], k) => win ? "" : `<circle cx="${x}" cy="${y}" r="${4 + k % 3}" fill="${c.dot}"/>`).join("");
}
// d: {water, food, toilet} 날 수, goal: 목표, list: 굴마다 놓을 그림, late: 먹을 것 기한 지남, mood, bag: [넣은 수, 전체]
function treeScene({ d, goal, list, late, mood, bag }) {
  const name = seasonName(), c = { ...SEASONS[name] }, win = name === "winter", night = isNight();
  if (night) Object.assign(c, { sky: "#1F2C4A", hill: win ? "#5F7791" : "#2F4A3E", grass: win ? "#A9BED0" : "#3A6138" });
  const flakes = win ? [[16, 190], [52, 340], [30, 420], [350, 220], [372, 300], [342, 380], [366, 470], [84, 350], [12, 470], [356, 548]].map(([x, y], k) => `<circle cx="${x}" cy="${y}" r="${2.4 + k % 3}" fill="#fff"/>`).join("") : "";
  return `<svg class="tree" viewBox="0 0 390 672" font-family="Jua, sans-serif" aria-hidden="true">
  <path d="M0 0h390v672H0z" fill="${c.sky}"/>
  ${night ? `<circle cx="352" cy="214" r="21" fill="#FCEBAE"/><circle cx="343" cy="208" r="18" fill="${c.sky}"/>${[[22, 232], [44, 300], [372, 290], [350, 340], [14, 372]].map(([x, y]) => `<path d="M${x} ${y - 5}l1.500 3.500 3.500 1.500-3.500 1.500-1.500 3.500-1.500-3.500-3.500-1.500 3.500-1.500z" fill="#FCEBAE"/>`).join("")}` : `${cloud(-14, 300, 1)}${cloud(322, 250, 1.1)}${cloud(338, 400, .7, .8)}`}
  <path d="M-10 540c50-44 110-46 150-18 60-40 180-44 260 0v140H-10z" fill="${c.hill}"/>
  <path d="M-10 592c70-26 120-10 200-16 80-8 130-4 210 12v100H-10z" fill="${c.grass}"/>
  <g transform="translate(-32 0) scale(1.16 1)"><path d="M112 128c10 60 8 140 2 214-6 76-16 150-44 210-10 22-32 34-50 40 30 10 62 4 84-8 10 14 30 20 52 20 14 0 26-4 34-12 14 14 40 18 66 10 20 12 62 18 96 12-24-10-44-34-52-62-18-62-22-140-22-212 0-74 2-150 12-210-62 30-130 30-178 0z" fill="#94603A" stroke="${LINE}" stroke-width="3.400" stroke-linejoin="round"/>
  <path d="M126 168c6 54 5 120 0 186-4 60-12 116-28 168M274 172c-5 60-6 124-4 186 2 56 8 112 22 164M160 156c2 10 1 16 0 22M238 158c-2 10-2 14 0 20M146 540c-4 18-10 30-18 42M246 560c4 12 10 22 18 30M196 556c-2 10-2 20 0 30M256 300c3 8 3 16 0 26" fill="none" stroke="#6F4324" stroke-width="4" stroke-linecap="round"/>
  <path d="M138 300c3 8 2 14 0 22M274 440c3 10 4 18 2 28M262 168c-3 8-3 12-1 20" fill="none" stroke="#B98355" stroke-width="4" stroke-linecap="round"/></g>
  <path d="M118 236C92 226 60 224 30 204c-6-4-2-12 5-10 28 12 56 14 86 14z" fill="#94603A" stroke="${LINE}" stroke-width="3.200" stroke-linejoin="round"/>${win ? `<path d="M30 200c3-9 12-6 20-3 24 9 44 11 66 12l-2 7c-30 0-60-4-84-16z" fill="#fff"/>` : `<path d="M34 196c-16-16-26-8-26 4 10 6 20 4 26-4z" fill="${c.leaf2}" stroke="${LINE}" stroke-width="2.600"/>`}
  ${crown(c)}${leaves(c, win)}
  ${win ? [[6, 92, 1.1], [116, 106, 1.2], [214, 76, .9], [296, 104, 1.1], [84, 58, .8], [330, 62, .7]].map(([x, y, s]) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 18c2-15 20-20 31-11 9-14 33-12 38 2 13-3 20 5 17 12-4 7-11 1-15 3-3 8-11 8-14 1-7-2-9 5-16 4-6-1-6-6-12-5-6 0-6 7-13 6-9-1-16-3-16-12z" fill="#fff"/>`).join("") : ""}
  ${hollow(204, 236, 82, list.water)}${hollow(200, 366, 86, list.food, late)}${hollow(208, 494, 86, list.toilet)}
  ${sign(214, 172, "물", d.water, d.water < goal, 2)}${sign(92, 306, "먹을 것", d.food, d.food < goal, -3)}${sign(206, 430, "화장실", d.toilet, d.toilet < goal, 2)}
  <path d="M53 212c-2 6-1 10 0 16" stroke="${LINE}" stroke-width="3.400" fill="none"/>${inPic("backpack", 22, 222, 60)}<path d="M12 280h80v24H12z" fill="#FBE3AE" stroke="${LINE}" stroke-width="2.600" transform="rotate(-3 52 292)"/><text x="52" y="297" text-anchor="middle" font-size="15" fill="#3E2612" transform="rotate(-3 52 292)">가방 ${bag[0]}/${bag[1]}</text>
  <g stroke="${LINE}" stroke-width="2.600" stroke-linejoin="round"><path d="M350 604v-16h12v16z" fill="#FFF1D8"/><path d="M338 590c0-22 36-22 36 0-8 5-28 5-36 0z" fill="#D9482B"/></g><circle cx="349" cy="582" r="2.600" fill="#fff"/><circle cx="361" cy="584" r="3.200" fill="#fff"/>
  ${win ? "" : `<path d="M316 614l4-14 5 14 6-17 2 18" fill="${c.leaf2}" stroke="${c.leaf3}" stroke-width="2"/>`}
  <ellipse cx="66" cy="630" rx="58" ry="8" fill="#000" opacity=".13"/><g transform="translate(0 496) scale(.6)">${chipmunk(mood)}</g>
  ${flakes}</svg>`;
}
// 다른 화면 위쪽의 나뭇잎 띠
const canopy = () => { const c = SEASONS[seasonName()]; return `<svg class="canopy" viewBox="0 0 390 84" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g transform="translate(0 -72)">${crown(c, 160)}<g transform="translate(0 -6)">${leaves(c, seasonName() === "winter").replace(/<circle cx="\d+" cy="1[3-9]\d"[^>]*>/g, "")}</g></g></svg>`; };

/* ---------- 아래 메뉴 그림 ---------- */
const TAB_PIC = {
  home: `<path d="M20 28h8v16h-8z" fill="#A86B3C"/><path d="M24 4c9 0 13 7 11 12 7 2 7 14-3 14H16C6 30 6 18 13 16 11 11 15 4 24 4z" fill="#5FA353"/>`,
  sit: SIT_PIC.storm,
  stock: `<path d="M12 22c0 14 7 20 12 23 5-3 12-9 12-23z" fill="#D9973F"/><path d="M8 23c-2-16 34-16 32 0-6 4-26 4-32 0z" fill="#8A5527"/><path d="M24 11V4" stroke-width="3.600"/>`,
  buy: `<path d="M13 21C13 3 35 3 35 21" fill="none" stroke-width="3.400"/><path d="M5 20h38l-5 24H10z" fill="#E0A85A"/><path d="M8 28h32M9 36h30M17 20l2 24M31 20l-2 24" fill="none"/>`,
};
