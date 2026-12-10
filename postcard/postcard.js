"use strict";
const stations = [
  {
    title:"西口デッキの待ち合わせ", place:"時計塔とデッキ",
    instruction:"地上へ下りる前に待ち合わせた。駅を出た人は、まず塔に向かい、次に階段へ。掲示の断片をその順でつなげよう。", hint:"「駅」「塔」「階段」の順。塔が何の塔かが答えです。",
    board:"【塔】いと　【階段】う　【駅】とけ", answer:"とけいとう", row:0, col:2, vertical:true,
  },
  {
    title:"ひとつの柱、いくつもの灯り", place:"デッキの多灯式街灯",
    instruction:"同じ柱の先に灯りが複数ある絵だけ残す。掲示の上から順に、それぞれの札を読もう。", hint:"「●」は灯りです。柱の本数のことではありません。",
    board:"●─柱─●　がい\n　　柱─●　まど\n●─柱─●　とう\n　　柱─●　いし", answer:"がいとう", row:0, col:0,
  },
  {
    title:"下から見えた屋根", place:"階段の曲面屋根",
    instruction:"屋根の輪郭と同じ線が通る札だけを、端から端へ。曲面屋根のある階段は、離れた位置から見る。", hint:"段々の線や水平線ではなく、なめらかな弧です。",
    board:"水平　━━━━　しかく｜の｜まど\n弧　　　⌒　　まる｜い｜やね\n段　　　┘┘　みじ｜か｜いさか", answer:"まるいやね", row:2, col:0,
  },
  {
    title:"庇が折れるところ", place:"L字の庇と柱",
    instruction:"掲示の赤い庇は途中で折れる。庇の下で、曲がり角をはさんで同じ記号がついた柱を見つけ、角に近い順に読もう。", hint:"左右に一度ずつある記号は○、△、□。片方にしかない◇は捨てます。",
    board:"左の庇　遠　□ら ─ △し ─ ○は　角\n右の庇　角　○ ─ ◇ ─ △ ─ □　遠",
    answer:"はしら", row:7, col:5,
  },
  {
    title:"色を取り戻す", place:"商店街の赤い庇",
    instruction:"塗り直し案には庇と柱の色がメモされている。掲示の見出しと商店街の庇を見比べ、色と描いた場所の両方が合う校正片をつなぐ。", hint:"既往調査の写真にあるのは、赤い庇。柱ではありません。",
    board:"校正片　青／庇「あおい」　赤／庇「あかい」\n部材札　下に人が通る張り出し「ひさし」　屋根を支える縦材「はしら」",
    answer:"あかいひさし", row:2, col:6, vertical:true,
  },
  {
    title:"開いている店から", place:"協力区画の店先に置く掲示",
    instruction:"二枚の絵を、駅からお客さんが歩いてきた順に並べる。それぞれの絵の、視点がある高さの行を読もう。", hint:"最初は西口デッキ、次は地上の店先です。",
    board:"絵B　戸口から広場　　高い段「ひろば」／地上「んがい」\n絵A　時計塔のそば　　高い段「しょうて」／地上「えきまえ」",
    answer:"しょうてんがい", row:4, col:0,
  },
];
const sender = [[5,6],[7,7],[1,2]];
const recipient = [[4,2],[1,2],[0,2],[2,1]];
const size = 8;
const cells = new Map();
const starts = new Map();
stations.forEach(({answer,row,col,vertical}, index) => {
  starts.set(row * size + col,index + 1);
  [...answer].forEach((letter, offset) => {
    const key = (row + (vertical ? offset : 0)) * size + col + (vertical ? 0 : offset);
    if(cells.has(key) && cells.get(key) !== letter) throw new Error("交差マス不一致");
    cells.set(key, letter);
  });
});
const $ = selector => document.querySelector(selector);
const key = "yayoi-postcard-demo-v1";
function persist() {
  try { localStorage.setItem(key,JSON.stringify(state)); } catch { /* trial remains usable */ }
}
function createState() { return {entries:{},stage:0,receipt:false,guest:""}; }
let state = createState();
try {
  const old = JSON.parse(localStorage.getItem(key));
  if (old && [0,1,2].includes(old.stage) && old.entries) state = {...state,...old};
} catch { /* start with a blank kit */ }
function create(tag, text, cls) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (cls) node.className = cls;
  return node;
}
function makeGrid(kind) {
  const grid = create("div","","cross-grid");
  const marks = (kind === "receipt" || kind === "receipt-paper") ? recipient : sender;
  const overlay = kind === "address" || kind === "receipt" || kind === "stencil" || kind === "receipt-paper";
  if(kind !== "play") grid.classList.add("print-grid");
  for(let i=0;i<size*size;i++) {
    const mark = marks.findIndex(([r,c]) => r*size+c===i);
    const occupied = cells.has(i);
    const cls = "cell" + ((overlay ? mark < 0 : !occupied) ? " block" : "") + (mark >= 0 && overlay ? " window-cell" : "");
    const cell = create("div","",cls);
    if(kind==="play" && occupied) {
      const input = create("input");
      input.autocomplete = "off";
      input.maxLength = 2;
      input.setAttribute("aria-label",`行${Math.floor(i/size)+1} 列${i%size+1}`);
      input.value = state.entries[i] || "";
      input.addEventListener("input",() => { state.entries[i] = input.value; persist(); $("#grid-feedback").textContent=""; });
      cell.append(input);
    } else if(overlay && mark >= 0) {
      cell.append(create("span",state.entries[i] && !["stencil","receipt-paper"].includes(kind) ? state.entries[i] : "○"));
    }
    if (!overlay && starts.has(i)) cell.append(create("small",String(starts.get(i))));
    if (overlay && mark >= 0) cell.append(create("small",String(mark+1),"mark"));
    grid.append(cell);
  }
  return grid;
}
function stationContent(s, index, printMode) {
  const wrapper=create(printMode ? "section" : "details","","station");
  wrapper.append(create(printMode ? "h3" : "summary",`${index+1}　${s.title}`));
  const content=create("div","","station-body");
  content.append(create("p",s.place,"fine"));
  if(printMode!=="signs") content.append(create("p",s.instruction));
  if(printMode==="signs" || !printMode) {
    const board = create("div","","clue-board");
    board.append(create("pre",s.board));
    content.append(board);
  }
  if(!printMode) {
    const hint = create("details");
    hint.append(create("summary","ヒント"),create("p",s.hint));
    content.append(hint);
  }
  if(printMode==="kit") content.append(create("p", `答え（${s.answer.length}文字）　${"□".repeat(s.answer.length)}`));
  wrapper.append(content);
  return wrapper;
}
const route = $("#route-list");
const printed = $("#paper-stations");
const signs = $("#paper-signs");
if (route || printed || signs) stations.forEach((s,i) => {
  if(route) route.append(stationContent(s,i,false));
  if(printed) printed.append(stationContent(s,i,"kit"));
  if(signs) signs.append(stationContent(s,i,"signs"));
});
if($("#paper-grid")) $("#paper-grid").append(makeGrid("paper"));
if($("#paper-address")) $("#paper-address").append(makeGrid("stencil"));
if($("#paper-receipt")) $("#paper-receipt").append(makeGrid("receipt-paper"));
const play = $("#play");
if(play) {
  function showTab(tab) {
    document.querySelectorAll("[data-screen]").forEach(section => section.hidden = section.dataset.screen !== tab);
    document.querySelectorAll(".game-nav button").forEach(button => button.setAttribute("aria-pressed",String(button.dataset.tab===tab)));
    if(tab==="card") updateCard();
    play.scrollIntoView({block:"start"});
  }
  function normalize(value) {
    return value.normalize("NFKC").trim().toLowerCase().replace(/[ァ-ヶ]/g,c => String.fromCharCode(c.charCodeAt(0)-96));
  }
  function correctEntries() {
    return [...cells].every(([i,char]) => normalize(state.entries[i] || "") === char);
  }
  let side="front";
  function updateCard() {
    if(side==="receipt" && !state.receipt) side="address";
    $("#postcard-front").hidden=side!=="front";
    $("#postcard-address").hidden=side!=="address";
    $("#postcard-receipt").hidden=side!=="receipt";
    $("#address-grid").replaceChildren(makeGrid("address"));
    $("#receipt-grid").replaceChildren(makeGrid("receipt"));
    $("#card-side").textContent=side==="front" ? "宛名面へ返す" : "絵の面へ返す";
    $("#card-overlay").hidden=!state.receipt || side==="receipt";
  }
  function updateProgress() {
    $("#delivered").hidden=state.stage<1;
    $("#ending").hidden=state.stage<2;
    $("#submit-stage").hidden=state.stage===2 || (state.stage===1 && !state.receipt);
    $("#stage-label").textContent=state.stage ? "受取の合図" : "配達の合図";
    $("#stage-instruction").textContent=state.stage ? "受付台帳にあった受取控えを使って、合図を読んでください。" : "絵はがきの宛名面にある窓を盤面に重ね、①から順に読んでください。";
    $("#guest").value=state.guest;
    $("#guest-note").textContent=state.guest ? `${state.guest}さんへ。北坂戸でお待ちしています。` : "";
  }
  $("#grid").append(makeGrid("play"));
  $("#check-grid").onclick=() => { $("#grid-feedback").textContent=correctEntries() ? "全部埋まりました。絵はがきの出番です。" : "空欄か、違う文字があります。小さい「ょ」も一マスです。"; };
  $("#start").onclick=() => { play.hidden=false;showTab(state.stage ? "cross" : "route"); };
  document.querySelectorAll("[data-tab]").forEach(button => button.onclick=() => showTab(button.dataset.tab));
  $("#card-side").onclick=() => { side=side==="front" ? "address" : "front";updateCard(); };
  $("#card-overlay").onclick=() => { side="receipt";updateCard(); };
  $("#submit-stage").onsubmit=event => {
    event.preventDefault();
    const phase=state.stage;
    const marks=phase===0 ? sender : recipient;
    const expected=marks.map(([r,c])=>cells.get(r*size+c)).join("");
    if(state.stage===2 || normalize($("#phrase").value)!==expected) {
      $("#stage-feedback").textContent="その合図では届きません。窓の位置と番号の順を確かめてください。";
      return;
    }
    state.stage=phase+1;persist();updateProgress();
    $("#phrase").value="";$("#stage-feedback").textContent="";
    (phase ? $("#ending") : $("#delivered")).scrollIntoView({block:"start"});
  };
  $("#lookup").onsubmit=event => {
    event.preventDefault();
    const result=$("#archive-result");
    result.replaceChildren();
    const query=normalize($("#archive-code").value).replace(/[ －-]/g,"");
    if(query!=="k03" || state.stage<1) {
      result.append(create("p","その番号の預かり物は見つかりませんでした。"));
      return;
    }
    state.receipt=true;persist();updateProgress();
    result.append(create("h3","K-03　受取控え"),create("p","配達した人の印は三つ。受け取る人は、元の絵はがきの角印を合わせ、四つの丸を使う。差出人の欄で止めずに、受取欄まで。"));
    const reflect=create("button","受取控えを重ねる","secondary");
    reflect.type="button";
    reflect.onclick=() => { side="receipt";showTab("card"); };
    result.append(reflect);
  };
  $("#sign").onclick=() => {
    state.guest=$("#guest").value.trim();
    persist();updateProgress();
    if(!state.guest) $("#guest-note").textContent="名前を空欄にして持ち帰れます。";
  };
  $("#reset").onclick=() => {
    if(!window.confirm("このブラウザーに保存した盤面と進み具合を消しますか？")) return;
    state=createState();persist();location.reload();
  };
  updateProgress();
}
