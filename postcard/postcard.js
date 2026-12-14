"use strict";
const stations = [
  {
    title:"西口デッキの待ち合わせ", place:"時計塔とデッキ",
    instruction:"「改札を出てから、地面に降りるまで」。受付の配布図に載っていた目印を、歩いた順にたどります。地上に着いた後に見えるものは欄から外します。", hint:"「駅」「塔」「階段」の順。塔が何の塔かが答えです。",
    board:"◆　改札の外　　　とけ\n○　時計のある塔　いと\n△　階段の入口　　う\n□　地上の店先　　まち\n配布順　□　○　◆　△", answer:"とけいとう", row:0, col:2, vertical:true,
  },
  {
    title:"ひとつの柱、いくつもの灯り", place:"デッキの多灯式街灯",
    instruction:"デッキで見たのは、一本の柱に複数の灯りがついたもの。別の係が、同じ灯りを左右から見ています。柱の左右を入れ替えても一致する二枚を探し、控え番号の小さい順に読みます。", hint:"「●」は灯りです。左に二つ・右に一つの絵は、反対から見ると左に一つ・右に二つになります。",
    board:"04　●●｜●　がい\n09　　●｜　　まど\n12　　●｜●● とう\n21　　　｜●● いし", answer:"がいとう", row:0, col:0,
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
    instruction:"店先を描いた二人の下書きを照合します。「水平に続いて途中で折れる、頭上の部分」に当てはまる記号を拾い、対応する校正片を札番号順につなげます。", hint:"柱は縦。広場に沿って水平に続く同じ部材の○を二枚から拾います。",
    board:"観察図　○ ━━━┓　△ ┃\n20　店先の下書き　○ひさし　｜△はしら\n07　広場の下書き　△しろい　〜○あかい",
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
const stats = window.PlayStats;
const requestMode = new URLSearchParams(location.search).get("mode");
let mode = requestMode === "venue" ? "venue" : "home";
try {
  const savedMode = localStorage.getItem("yayoi-postcard-mode");
  if(!requestMode && savedMode==="venue") mode="venue";
  if(requestMode==="venue" || requestMode==="home") localStorage.setItem("yayoi-postcard-mode",mode);
} catch { /* use the mode on the current link */ }
const venue = mode==="venue";
const key = venue ? "yayoi-postcard-venue-v1" : "yayoi-postcard-archive-v2";
function persist() {
  try { localStorage.setItem(key,JSON.stringify(state)); } catch { /* trial remains usable */ }
}
function createState() { return {entries:{},stage:0,receipt:false,guest:"",checkpoint:false}; }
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
const margins=[
  "「こっちです」って手を振ると、みんな手を振り返してくれる。何回やっても、ちょっとうれしい。",
  "灯りを一つ描くうちに、三組、階段の向こうへ消えた。",
  "この屋根の先が、どうしても描けない。下りたら、次の人が迷うから。",
  "封筒に入ってた駅の絵、途中で終わってた。じゃあ私はこっちの端から描こう。",
  "赤鉛筆、短くなっちゃった。あと一本、線を引くぶんだけ取っておく。",
  "二枚を並べて、赤い線を引いた。あの人が見送った誰かが、こっちに着くように。"
];
function stationKeys(s) {
  return Array.from(s.answer,(_,n)=>s.row*size+s.col+n*(s.vertical?size:1));
}
function pencilled(s) {
  return stationKeys(s).map(i=>state.entries[i]||"").join("");
}
function refreshRoute() {
  let count=0;
  stations.forEach((s,index)=>{
    const form=$("#entry-"+index);
    const value=pencilled(s);
    const complete=stationKeys(s).every(i=>state.entries[i]?.trim());
    if (complete) count++;
    const wrap=form.closest(".station");
    wrap.classList.toggle("filled",complete);
    wrap.querySelector(".margin").hidden=!complete;
    if(document.activeElement!==form.elements.word) form.elements.word.value=complete ? value : "";
  });
  $("#thread").value=count;
  $("#thread-label").textContent=state.stage===2?"受取済":state.stage===1?"配達済　／　受取待ち":"巡回票　"+count+" / 6 枚記入";
}
function addEntry(content,s,index) {
  const form=create("form","","word-entry");
  form.id="entry-"+index;
  const label=create("label","答え　"+(s.vertical?"タテ":"ヨコ")+" "+s.answer.length+"文字");
  const input=create("input");
  input.name="word";
  input.id=label.htmlFor="word-"+index;
  input.placeholder="ひらがな";
  input.required=true;
  input.autocomplete="off";
  const row=create("div","","entry");
  const feedback=create("p","","fine");
  feedback.setAttribute("role","status");
  row.append(input,create("button","控えに写す"));
  form.append(label,row,feedback);
  const margin=create("div","","margin");
  margin.append(create("small",index<3?"余白の走り書き　／　鉛筆":"余白の走り書き　／　赤鉛筆"),create("p",margins[index]));
  const next=create("button",index===5?"発送控えを見る":"次の票を開く","secondary");
  next.type="button";
  next.onclick=()=>{
    if(index===5) { $(".game-nav [data-tab=cross]").click(); return; }
    const target=$("#entry-"+(index+1)).closest(".station");
    target.open=true;
    target.querySelector("summary").focus();
    target.scrollIntoView({block:"start"});
  };
  margin.append(next);
  form.onsubmit=e=>{
    e.preventDefault();
    const word=input.value.normalize("NFKC").replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/\s/g,"");
    if(!/^[ぁ-ゖー]+$/.test(word)||word.length!==s.answer.length) {
      feedback.textContent="ひらがな"+s.answer.length+"文字で書いてください。";
      return;
    }
    const keys=stationKeys(s);
    keys.forEach((i,n)=>{
      state.entries[i]=word[n];
      $("#grid .cross-grid").children[i].querySelector("input").value=word[n];
    });
    persist();
    refreshRoute();
    $("#grid-feedback").textContent="";
    $("#open-window").hidden=true;
    feedback.textContent="発送控えに写しました。交差するマスにも反映されます。";
    margin.scrollIntoView({block:"nearest"});
  };
  content.append(form,margin);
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
      input.addEventListener("input",() => { state.entries[i] = input.value; persist(); refreshRoute(); $("#grid-feedback").textContent=""; $("#open-window").hidden=true; });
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
    window.ArchiveArt.mount(board,"survey-"+(index+1),s.title,{eager:printMode==="signs"});
  }
  if(!printMode) {
    const hint = create("details");
    hint.append(create("summary","ヒント"),create("p",s.hint));
    trackHint(hint,index);
    content.append(hint);addEntry(content,s,index);
  }
  if(printMode==="kit"){
    window.ArchiveArt.mount(content,"workbook-"+(index+1),s.title,{eager:true});
    content.append(create("p", `答え（${s.answer.length}文字）　${"□".repeat(s.answer.length)}`));
  }
  wrapper.append(content);
  return wrapper;
}
function trackHint(details,index) {
  details.addEventListener("toggle",() => {
    if(!details.open || state.stage===2 || !stats) return;
    stats.hint(state,"station-"+index);
    persist();
  });
}
const route = $("#route-list");
const printed = $("#paper-stations");
const signs = $("#paper-signs");
if (route || printed || signs) stations.forEach((s,i) => {
  if(route) route.append(stationContent(s,i,false));
  if(printed) printed.append(stationContent(s,i,"kit"));
  if(signs) signs.append(stationContent(s,i,"signs"));
});
for(const [selector,id,label] of [
  ["#paper-grid","grid-print","書き込み用クロスワード。タテは1と5、ヨコは2、3、4、6"],
  ["#paper-address","address-print","宛名面の窓は、1が6行7列、2が8行8列、3が2行3列"],
  ["#paper-receipt","receipt-print","控えの窓は、1が5行3列、2が2行3列、3が1行3列、4が3行2列"],
]){
  const printSlot=$(selector);
  if(printSlot)printSlot.append(window.ArchiveArt.image(id,{className:"print-grid",alt:label,eager:true}));
}
const survey = $("#survey-document");
if((survey || $("#play")) && state.stage<2 && !state.stats && !state.stage && !Object.keys(state.entries).length && stats) {
  stats.start(state);
  persist();
}
if(survey) {
  const index = Number(new URLSearchParams(location.search).get("n")) - 1;
  const station = stations[index];
  if(!station) {
    survey.append(create("h1","巡回票が見つかりません"));
  } else {
    const number = String(index + 1).padStart(2,"0");
    document.title = `巡回票 ${number}｜北坂戸 店先資料室`;
    survey.append(create("p",`展示資料　／　巡回票 ${number}`,"kicker"),create("h1",station.title));
    survey.append(create("p",`観察地点　${station.place}`,"meta-line"));
    const sheet = create("div","","sheet");
    sheet.append(create("p",station.instruction),create("pre",station.board,"survey-board"));
    window.ArchiveArt.mount(sheet,"survey-"+(index+1),station.title);
    survey.append(sheet);
    const hint = create("details");
    hint.append(create("summary","補足のメモ"),create("p",station.hint));
    trackHint(hint,index);
    survey.append(hint);
    [index-1,index+1].filter(i => stations[i]).forEach(i => {
      const link=create("a",`${String(i+1).padStart(2,"0")}　${stations[i].title}`);
      link.href=`?n=${i+1}`;
      $("#survey-nav").append(link);
    });
  }
}
const play = $("#play");
if(play) {
  function showTab(tab) {
    document.querySelectorAll("[data-screen]").forEach(section => section.hidden = section.dataset.screen !== tab);
    document.querySelectorAll(".game-nav button").forEach(button => button.setAttribute("aria-pressed",String(button.dataset.tab===tab)));
    if(tab==="card") updateCard();
    if(tab==="route") refreshRoute();
    if(location.hash !== "#" + tab) history.replaceState(null,"","#" + tab);
    play.scrollIntoView({block:"start"});
  }
  function normalize(value) {
    return value.normalize("NFKC").trim().toLowerCase().replace(/[ァ-ヶ]/g,c => String.fromCharCode(c.charCodeAt(0)-96));
  }
  function correctEntries() {
    return [...cells].every(([i,char]) => normalize(state.entries[i] || "") === char);
  }
  let side="front";
  let traceIndex=0;
  $("#trace").onclick=()=>{
    const marks=side==="receipt"?recipient:sender;
    const grid=$(".postcard.address:not([hidden]) .cross-grid");
    if(!grid) return;
    if(traceIndex===marks.length) traceIndex=0;
    const [r,c]=marks[traceIndex++];
    const index=r*size+c;
    grid.querySelectorAll(".traced").forEach(cell=>cell.classList.remove("traced"));
    grid.children[index].classList.add("traced");
    $("#reading").textContent=traceIndex+"番目　"+(r+1)+"行 "+(c+1)+"列　「"+(state.entries[index]||"空欄")+"」";
    $("#trace").textContent=traceIndex===marks.length?"もう一度たどる":"次の窓を読む";
  };
  function updateCard() {
    if(side==="receipt" && !state.receipt) side="address";
    traceIndex=0;
    $("#tracing").hidden=side==="front";
    $("#reading").textContent="";
    $("#trace").textContent="番号を順にたどる";
    $("#postcard-front").hidden=side!=="front";
    $("#postcard-address").hidden=side!=="address";
    $("#postcard-receipt").hidden=side!=="receipt";
    $("#address-grid").replaceChildren(makeGrid("address"));
    $("#receipt-grid").replaceChildren(makeGrid("receipt"));
    $("#card-side").textContent=side==="front" ? "宛名面へ返す" : "絵の面へ返す";
    $("#card-overlay").hidden=!state.receipt || side==="receipt";
  }
  const checkpoint=$("#venue-checkpoint");
  async function acceptCheckpoint(value) {
    const normalized=value.normalize("NFKC").toUpperCase().replace(/[\s-]/g,"");
    if(!/^[A-Z0-9]{10}$/.test(normalized)) return false;
    const bytes=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(normalized));
    const fingerprint=Array.from(new Uint8Array(bytes),byte=>byte.toString(16).padStart(2,"0")).join("");
    if(fingerprint!=="9e874465232c72bfa127a1d749b5ff43b8942795f3946063254853100d0ded71") return false;
    const latest=JSON.parse(localStorage.getItem(key));
    state={...state,...latest,checkpoint:true};
    persist();
    updateProgress();
    return true;
  }
  function updateProgress() {
    checkpoint.hidden=!venue;
    $("#checkpoint-form").hidden=state.checkpoint;
    $("#checkpoint-status").textContent=state.checkpoint ? "店先の通過印を確認しました。" : "展示区画の店先で、掲示のQRを読むか、掲示された文字を入力してください。";
    $("#venue-status").textContent=venue ? "会場モード" : "卓上モード";
    if(state.stage===2 && stats) $("#result-stats").replaceChildren(stats.render(state));
    $("#delivered").hidden=state.stage<1;
    $("#ending").hidden=state.stage<2;
    $("#submit-stage").hidden=state.stage===2 || (state.stage===1 && !state.receipt);
    $("#stage-label").textContent=state.stage ? "受取の合図" : "配達の合図";
    $("#stage-instruction").textContent=state.stage ? "受付台帳にあった受取控えを使って、合図を読んでください。" : "絵はがきの宛名面にある窓を盤面に重ね、①から順に読んでください。";
    $("#take-to-desk").textContent=state.stage===2?"記念はがきを見る":state.stage===1&&!state.receipt?"店先の札を見る":"発送控えで合図を書く";
    $("#guest").value=state.guest;
    $("#reply").selectedIndex=state.reply||0;
    $("#recipient-name").textContent=(state.guest||"今日、ここまで来たあなた")+" 様";
    $("#ink").textContent=$("#reply").value;
    $("#guest-note").textContent=state.guest ? state.guest+"さんの宛名を書き添えました。" : "";
    $("#jump").textContent=state.stage===2?"記念はがきへ":state.stage===1&&!state.receipt?"店先の札へ":"紙で解いた方はこちら";
    $("#jump").href=state.stage===2?"#ending":state.stage===1&&!state.receipt?"#delivered":"#submit-stage";
    refreshRoute();
  }
  $("#jump").onclick=e=>{
    e.preventDefault();
    $($("#jump").hash).scrollIntoView({block:"start"});
  };
  $("#reply").onchange=()=>{
    state.reply=$("#reply").selectedIndex;
    $("#ink").textContent=$("#reply").value;
    persist();
  };
  $("#save-card").onclick=async()=>{
    if($("#guest").value.trim()!==state.guest) $("#sign").click();
    const img=$(".keepsake img");
    try {
      img.loading="eager";
      await img.decode();
      const canvas=create("canvas");
      canvas.width=1320;canvas.height=1190;
      const ctx=canvas.getContext("2d");
      ctx.fillStyle="#fff6df";ctx.fillRect(0,0,1320,1190);
      ctx.drawImage(img,0,0,1320,880);
      ctx.fillStyle="#233b38";
      ctx.font="bold 46px Yu Mincho, serif";
      ctx.fillText($("#recipient-name").textContent,70,965,945);
      ctx.font="38px Yu Mincho, serif";
      ctx.fillText($("#ink").textContent,70,1045,960);
      ctx.font="26px sans-serif";
      ctx.fillText("第３回弥生祭　／　北坂戸 店先資料室　　宛名のない商店街",70,1140);
      ctx.translate(1170,1020);ctx.rotate(-.16);
      ctx.strokeStyle=ctx.fillStyle="#aa3c25";ctx.lineWidth=5;
      for(const r of [98,88]) {ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();}
      ctx.textAlign="center";ctx.font="bold 37px serif";
      ctx.fillText("第３回",0,-10);ctx.fillText("受取済",0,40);
      const link=create("a");
      link.download="北坂戸の絵はがき.png";
      link.href=canvas.toDataURL("image/png");
      link.click();
    } catch {
      $("#save-status").textContent="画像に変換できませんでした。画面を撮影してお持ち帰りください。";
    }
  };
  $("#open-window").onclick=()=>{side=state.receipt?"receipt":"address";showTab("card");};
  $("#take-to-desk").onclick=()=>{
    showTab("cross");
    $(state.stage===2?"#ending":state.stage&&!state.receipt?"#delivered":venue&&!state.checkpoint?"#venue-checkpoint":"#submit-stage").scrollIntoView({block:"center"});
  };
  $("#grid").append(makeGrid("play"));
  $("#check-grid").onclick=() => {
    if(state.stage<2 && stats && [...cells.keys()].every(i=>state.entries[i]?.trim()) && !correctEntries()) {
      stats.wrong(state);
      persist();
    }
    $("#open-window").hidden=!correctEntries();
    $("#grid-feedback").textContent=correctEntries() ? "全部埋まりました。絵はがきの出番です。" : "見直す巡回票　"+stations.flatMap((s,i)=>normalize(pencilled(s))===s.answer?[]:[i+1]).join("・")+"。小さい「ょ」も一マスです。";
  };
  async function verifyCheckpoint(value) {
    try {
      if(!await acceptCheckpoint(value)) $("#checkpoint-status").textContent="通過印を確認できません。掲示と入力を見比べてください。";
    } catch {
      $("#checkpoint-status").textContent="通過印を確認できません。公開ページをブラウザーで開き直してください。";
    }
  }
  $("#checkpoint-form").onsubmit=event=>{
    event.preventDefault();
    verifyCheckpoint($("#checkpoint-code").value);
  };
  window.addEventListener("storage",event=>{
    if(!venue || event.key!==key || state.checkpoint || !event.newValue) return;
    try {
      if(JSON.parse(event.newValue).checkpoint){
        state.checkpoint=true;
        updateProgress();
      }
    } catch { /* a later valid read can still apply */ }
  });

  document.querySelectorAll("[data-tab]").forEach(button => button.onclick=() => showTab(button.dataset.tab));
  $("#card-side").onclick=() => { side=side==="front" ? "address" : "front";updateCard(); };
  $("#card-overlay").onclick=() => { side="receipt";updateCard(); };
  $("#submit-stage").onsubmit=event => {
    event.preventDefault();
    const phase=state.stage;
    if(venue && !state.checkpoint){
      $("#stage-feedback").textContent="発送には店先の通過印が必要です。";
      checkpoint.scrollIntoView({block:"center"});
      $("#checkpoint-code").focus({preventScroll:true});
      return;
    }
    const marks=phase===0 ? sender : recipient;
    const expected=marks.map(([r,c])=>cells.get(r*size+c)).join("");
    if(state.stage===2 || normalize($("#phrase").value)!==expected) {
      if(state.stage<2 && stats){stats.wrong(state);persist();}
      $("#stage-feedback").textContent="その合図では届きません。窓の位置と番号の順を確かめてください。";
      return;
    }
    state.stage=phase+1;
    if(phase && stats) stats.finish(state);
    persist();updateProgress();
    $("#phrase").value="";$("#stage-feedback").textContent="";
    (phase ? $("#ending") : $("#delivered")).scrollIntoView({block:"start"});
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
  const initialTab = location.hash.slice(1);
  if(venue && initialTab.startsWith("code=")){
    const token=new URLSearchParams(initialTab).get("code");
    showTab("cross");
    if(token) verifyCheckpoint(token);
  } else if(initialTab==="reverse" && state.receipt){
    side="receipt";
    showTab("card");
  } else if(["route","cross","card","archive"].includes(initialTab)){
    showTab(initialTab);
  }
}
