(() => {
  "use strict";
  const { title, opening, ending, records, cases } = window.ARCHIVE;
  const $ = s => document.querySelector(s);
  const app = $("#app"), dialog = $("#modal"), body = $("#modal-body");
  const storageKey = "kitasakado-deposit-17-v1";
  const fresh = () => ({started:false, solved:0, ended:false, pins:{}, asks:{}, hints:{}, drafts:{}});
  let state = fresh(), storageWarning = false;
  try {
    const prior = JSON.parse(localStorage.getItem(storageKey));
    if(prior && Number.isInteger(prior.solved) && prior.solved >= 0 && prior.solved <= cases.length){
      state = {...state,...prior};
      for(const k of ["pins","asks","hints","drafts"]) if(!state[k] || typeof state[k]!=="object")state[k]={};
    }
  } catch {storageWarning=true;}
  function save(){try{localStorage.setItem(storageKey,JSON.stringify(state));}catch{storageWarning=true;}}
  function el(tag,cls="",text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;}
  function button(text,cls,action){const b=el("button",cls,text);b.type="button";b.onclick=action;return b;}
  const norm=s=>s.normalize("NFKC").toUpperCase().replace(/[\s・→\-]/g,"").replace(/／/g,"/");
  let chapter=Math.min(state.solved,3),after=null;
  function page(section,name){
    score.pause();setTimeout(syncSound,0);
    app.replaceChildren();document.title=name+"｜"+title;document.body.dataset.screen=section;
    document.querySelectorAll("[data-section]").forEach(b=>{if(b.dataset.section===section)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current");});
    window.scrollTo(0,0);
  }
  function modal(name,done=null){body.replaceChildren();$("#modal-title").textContent=name;after=done;if(!dialog.open)dialog.showModal();}
  function close(){dialog.close();}
  dialog.addEventListener("close",()=>{body.querySelector("video")?.pause();body.replaceChildren();const done=after;after=null;if(done)done();});
  $("#close-modal").onclick=close;
  const score = new Audio("desk-score.mp3?deposit17");
  score.loop=true;score.volume=.16;
  const toggle=$("#desk-sound");
  const clickTrack=new Audio("deck-switch.mp3?deposit17");clickTrack.volume=.20;
  function syncSound(){
    toggle.textContent=state.sound?"作業音を切る":"作業音を入れる";
    toggle.setAttribute("aria-pressed",String(!!state.sound));
    if(!state.sound||document.hidden||Array.from(document.querySelectorAll("video,audio")).some(m=>!m.paused&&!m.ended))score.pause();
    else score.play().catch(()=>{});
  }
  function switchSound(){if(state.sound){clickTrack.currentTime=0;clickTrack.play().catch(()=>{});}}
  toggle.onclick=()=>{state.sound=!state.sound;save();syncSound();};
  document.addEventListener("visibilitychange",syncSound);
  document.addEventListener("play",e=>{if(!e.target.matches?.("audio,video"))return;score.pause();document.querySelectorAll("audio,video").forEach(m=>{if(m!==e.target)m.pause();});},true);
  for(const event of ["pause","ended"])document.addEventListener(event,()=>setTimeout(syncSound,0),true);
  dialog.addEventListener("close",syncSound);
  function movie(kind,done){
    const op=kind==="op";modal(op?"引渡し前日　澪からの録画":"引渡し後　訂正受付",done);
    const video=el("video");video.src=kind+".mp4?handset2";video.poster=kind+"-poster.jpg?handset2";video.controls=true;video.playsInline=true;
    const transcript=el("details","transcript");transcript.append(el("summary","","全文を読む"));
    (op?opening:ending).forEach(t=>transcript.append(el("p","",t)));video.onerror=()=>{transcript.open=true;};
    body.append(video,transcript,button(done?(op?"照会を引き受ける":"受理票を開く"):"閉じる","primary",close));
    video.play().catch(()=>{});
  }
  function start(){
    chapter=Math.min(state.solved,3);
    if(state.ended)return receipt();
    if(state.started)return chat();
    state.started=true;save();movie("op",chat);
  }
  function deviceClock() {
    const value = new Intl.DateTimeFormat("ja-JP",{hour:"2-digit",minute:"2-digit",hour12:false}).format(new Date());
    const clock = $(".device-time");
    if(clock) clock.textContent = value;
    const homeClock = $(".launcher-clock");
    if(homeClock) homeClock.textContent = value;
  }
  function home(){
    page("home","作業端末");
    const launcher=el("section","launcher");
    const banner=el("div","launcher-wall"),clock=el("div","launcher-clock");
    banner.append(clock,el("h1","","資料室の作業端末"),el("p","","録音資料移管　17号箱"));
    launcher.append(banner);
    const note=button("","device-notice",start);note.id="start";
    const desc=el("span","device-notice-text");
    desc.append(el("small","",state.ended?"照会受付":state.started?"澪とのトーク":"澪からの着信"),el("strong","",state.ended?"訂正票が受理されました":state.started?cases[Math.min(state.solved,3)].title:"録画を送ります。箱書きのことで。"),el("span","",state.ended?"受理票を開く　›":state.started?"続きを開く　›":"録画を見る　›"));
    note.append(avatar(),desc);launcher.append(note);
    const grid=el("div","launcher-apps");
    const apps=[
      ["talk-icon","トーク","澪との連絡",start],
      ["book-icon","資料目録","保存資料の検索",()=>catalog()],
      ["log-icon","照会履歴","提出した根拠",journal],
      ["field-icon","外部照合",window.FieldLinks?.hasItem?.()?"控え紙の読取票":"持ち物・照合先",()=>{location.href="field.html";}]
    ];
    for(const [icon,name,detail,launch] of apps){
      const b=button("","launcher-app",launch), tile=el("span","launcher-tile");
      tile.append(el("i","nav-icon "+icon));b.append(tile,el("strong","",name),el("small","",detail));grid.append(b);
    }
    launcher.append(grid);
    if(state.started)launcher.append(button("最初の録画を再生","launcher-replay",()=>movie("op")));
    if(storageWarning)launcher.append(el("p","warning","この環境では進行を保存できない場合があります。"));
    app.append(launcher);deviceClock();
  }  function avatar(){const img=el("img","avatar");img.src="mio-avatar.webp?handset2";img.alt="";return img;}
  function msg(t,mine=false){const row=el("div","line "+(mine?"mine":"mio"));if(!mine)row.append(avatar());const text=el("p","bubble",t);text.setAttribute("aria-label",(mine?"あなた":"澪")+"　"+t);row.append(text);if(mine)row.append(el("small","read-receipt","既読"));return row;}
  function audio(i){const a=el("audio");a.controls=true;a.preload="none";a.src="tape-"+["a","b","c"][i]+".mp3?deposit17";a.setAttribute("aria-label",["断片A","断片C","編集見本・40秒"][i]);return a;}
  function heading(label,name){const h=el("header","heading");h.append(el("p","crumb",label),el("h1","",name));return h;}
  function attachment(item){
    switchSound();
    modal(item.file);const sheet=el("article","folio");sheet.append(el("small","","受入番号 17　　／　作業用複写"),el("h3","",item.file));
    for(const [label,value] of item.rows){const row=el("div","folio-row");row.append(el("b","",label),el("p","",value));sheet.append(row);}
    body.append(sheet,el("p","prompt",item.prompt),button("トークへ戻る","quiet-button",close),button("目録で裏付けを探す","primary",()=>{after=()=>catalog();close();}));
  }
  const extraRecord=["J1","控え椅子／聴取席の希望票","控え椅子","無記名・試聴会の余白","〈歩いて回る催しだと途中で帰ることになる。座ったまま、駅から店まで一緒に歩く音は聴けませんか〉。下に別の鉛筆で〈道順につなぐ。元の日付は袋へ〉。編集者名はない。"];
  function catalog(query=""){
    page("catalog","資料目録");app.append(heading("別冊　／　機材室・受付保存分","資料目録"));
    const back=button("← 照会中のトークへ","text-btn",()=>state.started?chat():home());app.append(back);
    const f=el("form","find"),field=el("input");field.type="search";field.value=query;field.placeholder="資料名・キーワード・番号";field.setAttribute("aria-label","資料を検索");
    const go=el("button","primary","検索");f.append(field,go);app.append(f);
    const results=el("div","results");app.append(results);
    function filter(){results.replaceChildren();const ts=field.value.trim().split(/\s+/).map(norm);
      const hits=records.filter(r=>ts.every(t=>norm(r.slice(0,4).join(" ")).includes(t)));
      if(norm(field.value.trim())===norm("控え椅子") || (state.seat && !field.value.trim()))hits.push(extraRecord);
      results.append(el("p","count",hits.length+"件"));
      hits.forEach(r=>{const b=button("","result",()=>record(r));b.append(el("small","",r[0]),el("strong","",r[1]),el("span","",r[3]));results.append(b);});
      if(!hits.length)results.append(el("p","","資料名を短くして検索してください。空欄で全件を表示できます。"));
    }f.onsubmit=e=>{e.preventDefault();if(window.FieldLinks?.onQuery(field.value.trim())===true)return;filter();};filter();const margin=el("details","margin-slip");margin.append(el("summary","","欄外の追記"),el("p","","索引のない紙は「裏棚:」の後ろに表題を入れる。この箱の表題は「挟み紙」。"));app.append(margin);
  }
  function record(r){
    if(r[0]==="J1"){state.seat=true;save();}
    modal(r[1]);const paper=el("article","folio");paper.append(el("small","","別冊　資料 "+r[0]),el("h3","",r[1]),el("p","crumb",r[3]),el("p","",r[4]));body.append(paper);
    const permalink=el("a","text-btn","この資料の個別ページ");permalink.href="?record="+encodeURIComponent(r[0]);body.append(permalink);
    if(state.started && chapter>=state.solved && r[0]!=="J1")body.append(button("この資料を回答の根拠にする","primary",()=>{const old=pinned(chapter);
      state.pins[chapter]=cases[chapter].extraCite?[...old.filter(id=>id!==r[0]),r[0]].slice(-2):[r[0]];
      save();after=chat;close();}));
    body.append(button("目録へ戻る","quiet-button",close));
  }
  function pinned(i){const v=state.pins[i];return Array.isArray(v)?v:v?[v]:[];}
  function chat(){
    if(!state.started)return start();
    page("mail",cases[chapter].title);const c=cases[chapter],done=chapter<state.solved;
    const work=el("div","chat-layout"),nav=el("aside","thread-nav");nav.append(el("p","side-label","受入番号 17　照会履歴"));
    for(let i=0;i<=Math.min(state.solved,3);i++)nav.append(button((i+1)+"　"+cases[i].title,"thread-link",()=>{chapter=i;chat();}));
    nav.append(button("提出済みの根拠を見る","shelf-link",journal));work.append(nav);
    const room=el("section","room"),hdr=el("header","chat-head"),who=el("div");who.append(el("h1","","澪"),el("p","","デジタル化担当・業務連絡"));hdr.append(button("‹","chat-back",home),avatar(),who,button("照会履歴","mini-link",journal));hdr.firstChild.setAttribute("aria-label","端末ホームに戻る");room.append(hdr);
    const stream=el("div","stream");stream.append(el("p","date-divider","照会 "+(chapter+1)+" / 4　"+c.title),msg(c.letter));
    const att=button("","attachment",()=>attachment(c));att.append(el("span","paper-sign","写"),el("span","attach-desc",c.file+"　↗"));stream.append(att);
    if(state.asks[chapter])stream.append(msg(c.follow[0],true),msg(c.follow[1]));
    if(done){
      stream.append(msg(c.answers[0]+"　〔"+state.pins[chapter]+"〕",true),msg(c.success));
      const note=el("div","audio-card");note.append(el("p","",c.memo));if(chapter<3)note.append(el("small","",["試聴　断片A","試聴　断片C","試聴　接続後の40秒"][chapter]),audio(chapter));stream.append(note);
      stream.append(button(chapter<3?"次の照会を読む":"訂正票を提出する","primary next-msg",()=>{if(chapter<3){chapter++;chat();}else movie("ed",()=>{state.ended=true;save();receipt();});}));
    }
    room.append(stream);const actions=el("div","composer");if(!done){
      const links=el("div","composer-actions");links.append(button(state.pins[chapter]?"根拠を変更　"+state.pins[chapter]:"目録で根拠を探す","pill",()=>catalog()),button("ヒント","pill",()=>hints(c)));
      if(!state.asks[chapter])links.append(button("澪に質問","pill",()=>{modal("澪に質問");body.append(button(c.follow[0],"question-btn",()=>{state.asks[chapter]=true;save();after=chat;close();}));}));actions.append(links);
      const f=el("form","reply-form"),label=el("label","prompt",c.prompt+(c.extraCite?"　根拠を2件添付してください。":""));label.htmlFor="answer";const input=el("input");input.id="answer";input.placeholder="照会の答えを入力";input.autocomplete="off";input.required=true;input.value=state.drafts[chapter]||"";input.oninput=()=>{state.drafts[chapter]=input.value;save();};
      const row=el("div","answer-row"),submit=el("button","primary","報告");submit.setAttribute("aria-label","回答と根拠を報告");row.append(input,submit);const status=el("p","feedback");status.setAttribute("role","status");f.append(label,row,status);
      f.onsubmit=e=>{e.preventDefault();
        if(!pinned(chapter).length){status.textContent="裏付けを添えてください。「目録で根拠を探す」から資料を選べます。";return;}
        if(c.extraCite && pinned(chapter).length<2){status.textContent="この照会には独立した根拠が二件必要です。もう一件を目録から添えてください。";return;}
        if(!pinned(chapter).includes(c.cite)||(c.extraCite&&!pinned(chapter).includes(c.extraCite))){status.textContent="この資料では結論を裏付けられません。原票の種類と有効時期を確認してください。";return;}
        if(!c.answers.some(a=>norm(a)===norm(input.value))){status.textContent="添えた資料は使えそうです。数値と記入順をもう一度確認してください。";input.select();return;}
        switchSound();state.solved=chapter+1;save();chat();$(".next-msg").focus();};
      actions.append(f);
    }
    room.append(actions);work.append(room);app.append(work);
  }
  function hints(c){modal("照合の手がかり");const n=state.hints[chapter]||0;c.hints.slice(0,n).forEach(t=>body.append(el("p","pencil",t)));if(n<3)body.append(button(n===2?"解答例を表示":"手がかりを一つ読む","hint-btn",()=>{state.hints[chapter]=n+1;save();hints(c);}));body.append(button("閉じる","quiet-button",close));}
  function journal(){page("log","照会履歴");app.append(heading("受入番号 17","照会履歴"));
    cases.slice(0,state.solved).forEach((c,i)=>{const s=el("section","entry");s.append(el("strong","",c.title),el("p","",c.memo),...pinned(i).map(id=>button("引用 "+id,"text-btn",()=>record(records.find(r=>r[0]===id)))),button("トークを見る","text-btn",()=>{chapter=i;chat();}));app.append(s);});
    if(state.seat)app.append(button("追録 J1　控え椅子","text-btn",()=>record(extraRecord)));
    if(!state.solved)app.append(el("p","","まだ提出された照会はありません。"));app.append(button("現在の照会へ","primary",start));
    if(state.started)app.append(button("この案件を最初から","subtle",()=>{modal("この案件の進行を消去しますか");body.append(button("戻る","quiet-button",close),button("消去する","primary",()=>{state=fresh();save();after=home;close();}));}));
  }
  function receipt(){page("log","訂正受付");app.append(heading("引き渡し控　17","原記述に訂正を付記"));ending.slice(1).forEach(t=>app.append(el("p","letter-body",t)));if(state.seat)app.append(el("p","pencil","添付追記　聴取席の希望票を別添した。音の中を歩けるように編集することと、それを一日の実録として残すこと。二つは別の判断だった。"));app.append(button("提出した根拠を読む","primary",journal),button("結末を再生","text-btn",()=>movie("ed")));}
  function help(){modal("調査のしかた");body.append(el("p","","澪の添付を読み、資料目録から裏付けとなる一件を選びます。トークに戻り、答えと根拠を一緒に報告してください。照会履歴から前の判断を確認できます。"),el("p","","舞台は北坂戸。人物、音源、帳票、出来事は創作です。すべての手がかりは画面内にあり、音で分かることは文字資料にも収録しています。"));const a=el("a","","音源クレジット");a.href="credits.html";body.append(a);}
  $("#brand").onclick=e=>{e.preventDefault();home();};$("#help").onclick=help;
  document.querySelectorAll("[data-section]").forEach(b=>b.onclick=()=>({home,catalog:()=>catalog(),mail:start,log:journal})[b.dataset.section]());
  home();
  deviceClock();setInterval(deviceClock,30000);
  const direct=new URLSearchParams(location.search).get("record");
  const entry=[...records,extraRecord].find(r=>r[0]===direct);
  if(entry){catalog();record(entry);}else{const view=new URLSearchParams(location.search).get("app");if(view==="catalog")catalog();if(view==="log")journal();if(view==="mail")start();}
})();
