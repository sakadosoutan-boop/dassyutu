(() => {
  "use strict";
  const $ = selector => document.querySelector(selector);
  const app = $("#app"), dialog = $("#modal"), body = $("#modal-body");
  const data = window.GAME_DATA, notes = window.ARCHIVE_NOTES;
  if (!data?.chapters?.length) {app.textContent="資料を読み込めません。ファイル一式を同じフォルダーに置いて開いてください。";return;}
  const chapters=data.chapters, key="harumachi-radio-v1";
  const shelf=[
    {id:"広–12",title:"駅前広場　舗装の拓本",kind:"採録紙",area:"駅前広場",words:"敷石 石 拓本 地面 針跡 広場 足もと",memo:"厚紙一枚。太い線と再生印あり。鉛筆で「まっすぐなところは風ばかり」とある。"},
    {id:"商–07",title:"商店街　庇の写し（二枚組）",kind:"採録紙",area:"商店街",words:"庇 ひさし 屋根 赤 商店街 星 二枚 表裏",memo:"表と裏を別々に採ったもの。二枚とも端に星と黒丸が付く。"},
    {id:"駅–23",title:"西口デッキ　時計の収録日誌",kind:"日誌",area:"西口デッキ",words:"時計 長針 時計塔 文字盤 デッキ 西口 日誌 時間",memo:"収録を止めた時刻のスケッチ三点と、テープを回した長さの書き込み。"},
    {id:"室–05",title:"放送室　音帯の接続控え",kind:"採録紙",area:"放送室",words:"音帯 放送室 接続 つなぎ 三本 机 再生 戸鈴",memo:"細長い紙片を三本、台紙に貼ってある。端に戸鈴と針音の書き込み。"},
    {id:"室–02",title:"機材棚　空ケースの写真",kind:"写真",area:"放送室",words:"写真 箱 引き出し 箪笥 カセット 機材 棚 ケース",memo:"引き出しに残った紙箱とカセットの収蔵見本。鉛筆書きの紙片が挟まっている。",photo:true},
    {id:"商–10",title:"商店街　買い物袋の控え",kind:"覚書",area:"商店街",words:"買い物袋 紙袋 商店街 レシート 紙 買物",memo:"〈録音中は両手がふさがるので、袋を持ってもらうこと。いちごは一番上〉。日付の欄は空白。"}
  ];
  const letters=[
    {subject:"広場の音、心当たりはありますか",text:"春の放送を整理していたら、ラベルの落ちたテープが三本出てきました。一本目の袋に「広場の石を写した」とだけあります。敷石の拓本、そちらの目録から探してもらえませんか。",term:"敷石"},
    {subject:"赤いひさしを二人で写した紙",text:"一枚目、ありがとう。次の袋には「商店街の赤い庇。二人で向かい合って写す」とあります。表と裏が一組になった紙が残っていませんか。",term:"庇"},
    {subject:"西口の時計を録った日のこと",text:"今度は西口デッキで時計を録った日の日誌を探しています。母は時間を数字で書かず、文字盤を描く人でした。三枚、まとまっていればそれです。",term:"時計"},
    {subject:"三本を、一本の放送に戻したい",text:"机に三本そろいました。放送室に音帯のつなぎ方を写した接続控えが残っているはずです。それを見つけたら、最後のひと言を一緒に読んでください。",term:"接続"}
  ];
  const fresh=()=>({started:false,solved:0,ended:false,hints:{},chats:{},attached:[],found:[],read:[]});
  let state=fresh(),storageIssue=false;
  try {
    const old=JSON.parse(localStorage.getItem(key));
    if(old&&Number.isInteger(old.solved)&&old.solved>=0&&old.solved<=chapters.length){
      state={...fresh(),...old};
      for(const prop of ["attached","found","read"]) if(!Array.isArray(state[prop]))state[prop]=[];
      for(const prop of ["hints","chats"]) if(!state[prop] || typeof state[prop]!=="object")state[prop]={};
      for(let i=0;i<state.solved;i++) if(!state.attached.includes(i))state.attached.push(i);
    }
  } catch {storageIssue=true;}
  const save=()=>{try{localStorage.setItem(key,JSON.stringify(state));}catch{storageIssue=true;}};
  const norm=value=>String(value).normalize("NFKC").toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/\s+/g,"");
  const el=(tag,cls="",text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;};
  const btn=(label,cls,fn)=>{const b=el("button",cls,label);b.type="button";b.addEventListener("click",fn);return b;};
  let section="",view=0,modalDone=null,query="",filter="すべて",seeking=null;
  const current=()=>Math.min(state.solved,chapters.length-1);
  let restoring = false;
  function restoreLocation() {
    const route = history.state?.harumachi;
    restoring = true;
    try {
      if (dialog.open) { modalDone = null; close(); }
      if (route?.screen === "catalog") {
        seeking = Number.isInteger(route.letter) && state.started && route.letter >= 0 && route.letter <= current() ? route.letter : null;
        query = route.query || "";
        filter = route.filter || "すべて";
        catalog();
      } else if (route?.screen === "letter" && state.started && Number.isInteger(route.letter) && route.letter >= 0 && route.letter <= current()) {
        openLetter(route.letter);
      } else if (route?.screen === "ending" && state.ended) {
        ending();
      } else if (route?.screen === "mail") {
        inbox();
      } else if (route?.screen === "log") {
        journal();
      } else {
        home();
      }
    } finally { restoring = false; }
  }
  function page(name,title,route={screen:name}) {
    if (!history.state?.harumachi || restoring) {
      history.replaceState({harumachi:route},"");
    } else if (JSON.stringify(history.state.harumachi) !== JSON.stringify(route)) {
      history.pushState({harumachi:route},"");
    }
    if (section) app.focus({preventScroll:true});
    section=name;app.replaceChildren();document.title=title+"｜北坂戸・まちの録音資料室";
    document.querySelectorAll("[data-section]").forEach(b=>{if(b.dataset.section===name)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current");});
    window.scrollTo(0,0);
  }
  function heading(k,title){const h=el("header","heading");h.append(el("p","crumb",k),el("h1","",title));return h;}
  function modal(title,done=null){body.replaceChildren();$("#modal-title").textContent=title;modalDone=done;if(!dialog.open)dialog.showModal();}
  const close=()=>dialog.close();
  $("#close-modal").onclick=close;
  dialog.addEventListener("close",()=>{body.querySelector("video")?.pause();body.replaceChildren();const action=modalDone;modalDone=null;if(action)action();});
  document.addEventListener("play",e=>document.querySelectorAll("audio,video").forEach(p=>{if(p!==e.target)p.pause();}),true);
  function movie(kind,done){
    const op=kind==="op";modal(op?"添付映像　最初の録音":"添付映像　復元した放送",done);
    const player=el("video");player.controls=true;player.playsInline=true;player.src=kind+".mp4?v=2";player.poster=kind+"-poster.jpg?v=2";
    const transcript=el("details","transcript");transcript.append(el("summary","","内容を文章で読む"));
    (op?data.intro:data.ending).forEach(p=>transcript.append(el("p","",p)));
    player.addEventListener("error",()=>{transcript.open=true;});
    body.append(player,transcript,btn(done?(op?"手紙を読む":"澪からの返事を読む"):"閉じる","primary",close));
    player.play().catch(()=>{});
  }
  function help(){
    modal("利用案内");
    const steps=el("ol");["受付で澪からの手紙を開きます。添付の映像は手紙から見られます。","手紙の記述を頼りに資料目録を検索し、該当する資料カードを照会に添付してください。","添付した資料を読み、見つけた言葉を返信します。澪に質問したり、手がかりを一つずつ読んだりできます。","届いた録音や資料は閲覧記録から再訪できます。進行はこの端末のブラウザーに保存されます。"].forEach(t=>steps.append(el("li","",t)));
    body.append(steps,el("p","quiet","画面内の資料だけで最後まで遊べます。現地では歩行者空間で立ち止まって操作してください。住宅、車道、店舗内部、立入禁止区域は探索の対象外です。"),btn("閉じる","quiet-button",close));
  }
  $("#help").onclick=help;$("#brand").onclick=e=>{e.preventDefault();home();};
  document.querySelectorAll("[data-section]").forEach(b=>b.onclick=()=>({home,catalog:()=>openCatalog(null),mail:inbox,log:journal})[b.dataset.section]());
  function openLetter(i){
    view=i;
    if (!state.started) { state.started = true; save(); }
    casePage();
  }
  function mailButton(i){
    const b=btn("","mail-row",()=>openLetter(i));
    b.append(el("span","mail-meta","記録係・澪"),el("strong","",letters[i].subject),el("span","mail-status",i<state.solved?"返信済み":"手紙を読む →"));
    return b;
  }
  function home(){
    page("home","春待ち通信");
    const hero = el("header","program-hero");
    const lead = el("div","program-lead");
    lead.append(el("p","program-station","北坂戸・まちの録音資料室 制作"),el("h1","","春待ち通信"),
      el("p","program-intro","まちの音を、もう一度。記録係の澪と、ラベルを失った録音テープをたどる番組です。"),
      btn("▷　番組紹介映像を見る","program-trailer",()=>movie("op")));
    const cover = el("img");
    cover.src = "cover.webp";
    cover.alt = "夕日に照らされたラジカセとカセットテープ";
    hero.append(lead,cover);

    const columns = el("div","program-columns");
    const mainColumn = el("div","program-main");
    const feature = el("section","program-feature");
    feature.append(el("h2","program-label","放送室からのおたより"),
      el("h3","",state.ended ? "放送を受け取ってくれた方へ" : letters[current()].subject),
      el("p","",state.ended ? data.ending[1] : letters[current()].text));
    const mail = btn(state.ended ? "最後の返事を読む" : state.started ? "照会を再開する" : "手紙を開く","primary",()=>state.ended ? ending() : openLetter(current()));
    mail.id = "start";
    feature.append(mail);
    const archive = el("section","broadcast-archive");
    archive.append(el("h2","program-label","放送アーカイブ"));
    if (!state.solved) archive.append(el("p","","澪に最初の返信を送ると、復元した録音がここに届きます。"));
    for (let i = 0; i < Math.min(state.solved,3); i++) {
      const entry = el("article","broadcast-track");
      entry.append(el("h3","",shelf[i].title),recording(i));
      archive.append(entry);
    }
    if (state.ended) archive.append(btn("復元した放送を見る","quiet-button",()=>movie("ed")));
    mainColumn.append(feature,archive);
    const side = el("aside","program-side");
    side.append(el("h2","program-label","番組資料"));
    const photo = btn("","file-photo",()=>card(4));
    const pic = el("img");
    pic.src = "shiryo-drawer.jpg";
    pic.alt = "カセットや紙箱を収めた機材棚";
    photo.append(pic,el("span","","機材棚の記録写真"));
    side.append(photo,searchForm("",q=>openCatalog(null,q)));
    if (notes) side.append(btn("整理係の書き置き","text-btn",()=>{
      modal("整理係の書き置き");
      body.append(el("p","",String(notes.intro)),btn("目録を開く","primary",()=>{modalDone=()=>openCatalog(null);close();}));
    }));
    columns.append(mainColumn,side);
    app.append(hero,columns);
    if (storageIssue) app.append(el("p","warning","この環境では進行を保存できない場合があります。"));
  }
  function inbox(){
    page("mail","往復書簡");app.append(el("h1","","往復書簡"));
    const list=el("div","mail-list");for(let i=current();i>=0;i--)list.append(mailButton(i));app.append(list);
    if(state.ended)app.append(btn("澪からの最後の返事","text-btn",ending));
  }
  function searchForm(value,send){
    const form=el("form","find"),input=el("input");input.type="search";input.value=value;input.placeholder="地名、資料名、書き込みなど";input.setAttribute("aria-label","資料目録の検索語");
    const go=el("button","primary","検索");go.type="submit";form.append(input,go);form.onsubmit=e=>{e.preventDefault();send(input.value.trim());};return form;
  }
  function openCatalog(caseIndex,q=""){seeking=caseIndex;query=q;filter="すべて";catalog();}
  function catalog(){
    page("catalog","資料目録",{screen:"catalog",letter:seeking,query,filter});app.append(heading("収蔵資料","資料目録"));
    if(seeking!==null){const context=el("aside","pencil");context.append(el("b","","照会中　"+letters[seeking].subject),el("p","",letters[seeking].text),btn("手紙に戻る","text-btn",()=>openLetter(seeking)));app.append(context);}
    const panel=el("section","catalog");panel.append(searchForm(query,q=>{query=q;catalog();}));
    const filters=el("div","filters");["すべて","採録紙","日誌","写真","覚書"].forEach(kind=>{const b=btn(kind,"filter",()=>{filter=kind;catalog();});b.setAttribute("aria-pressed",String(filter===kind));filters.append(b);});panel.append(filters);
    const terms=query.split(/[\s　]+/).map(norm).filter(Boolean);
    const hits=shelf.map((record,i)=>({record,i})).filter(({record:r})=>(filter==="すべて"||r.kind===filter)&&terms.every(t=>norm([r.id,r.title,r.area,r.words,r.memo].join(" ")).includes(t)));
    const rare=notes?.notes.filter((r,i)=>(filter==="すべて"||filter==="覚書")&&((state.found.includes(r.id)&&(!query||norm(r.title+r.keyword).includes(norm(query))))||((i===0||state.found.includes(notes.notes[i-1].id))&&[r.keyword,...r.searchTerms].some(w=>norm(w)===norm(query)))))||[];
    const list=el("div","results");const count=el("p","count",(hits.length+rare.length)+"件の資料");count.setAttribute("role","status");panel.append(count);
    hits.forEach(({record:r,i})=>list.append(result(r.id,r.title,r.kind,()=>card(i))));
    rare.forEach(r=>list.append(result("追録",r.title,r.medium,()=>noteCard(r))));
    if(!hits.length&&!rare.length){list.append(el("p","empty","該当する資料がありません。言葉を短くするか、分類を「すべて」に戻してください。"));if(seeking!==null)list.append(btn("澪に索引語を確認する","text-btn",()=>{modal("澪の追伸");body.append(el("p","","「"+letters[seeking].term+"」で引いてみて。"),btn("目録に戻る","quiet-button",close));}));}
    panel.append(list);
    if(notes){const extra=el("details","catalog-help");extra.append(el("summary","","整理係の書き置き"),el("p","",String(notes.intro)));const h=notes.recovery?.[Math.min(state.found.length,2)];if(h&&state.found.length<notes.notes.length){const guidance=el("details");guidance.append(el("summary","","探し方の補足"),el("p","",h));extra.append(guidance);}panel.append(extra);}
    app.append(panel);
  }
  function result(id,title,kind,action){const b=btn("","result",action);b.append(el("small","",id),el("strong","",title),el("span","",kind+"　›"));return b;}
  function noteCard(r){
    modal(r.title);const doc=el("article","archive-document");doc.innerHTML=r.html;
    body.append(el("p","crumb",r.date+"　"+r.medium),doc);
    if(!state.found.includes(r.id)){state.found.push(r.id);save();}
    body.append(el("p","pencil",r.receipt),btn("台帳に挟んで閉じる","primary",close));modalDone=section==="log"?journal:catalog;
  }
  function card(i){
    const r=shelf[i];modal(r.title);body.append(el("p","crumb","棚番号 "+r.id+"　／　"+r.kind),el("p","card-memo",r.memo));
    if(r.photo){const photo=el("img","record-photo");photo.src="shiryo-drawer.jpg";photo.alt="カセットと紙箱を収めた引き出しの創作資料写真";body.append(photo);}
    const target=state.started?(section==="catalog" ? seeking??current() : current()):null;
    if(target!==null&&target===current()&&state.solved<=target){
      const feedback=el("p","feedback");feedback.setAttribute("role","status");
      body.append(btn("澪の照会に添付する","primary",()=>{
        if(i!==target){feedback.textContent="澪からの返事　「ありがとう。この紙とは書き込みが違うみたい。手紙の説明と突き合わせてもらえる？」";return;}
        if(!state.attached.includes(i))state.attached.push(i);save();modalDone=()=>openLetter(i);close();
      }),feedback);
    } else if(i<4&&state.attached.includes(i))body.append(btn("この資料を読んだ手紙へ","primary",()=>{modalDone=()=>openLetter(i);close();}));
    else body.append(btn("閉じる","quiet-button",close));
  }
  function recording(i){
    const a=el("audio");a.src="tape-"+["a","b","c"][i]+".mp3";a.controls=true;a.preload="none";a.setAttribute("aria-label","復元した録音 "+(i+1));return a;
  }
  function correspondence(c){
    const box=el("section","reply-book");box.append(el("h2","","澪への追伸"));
    const options=c.chat.flatMap((x,i)=>[{...x,key:String(i)},...(x.followups||[]).map((v,j)=>({...v,key:i+"."+j,parent:String(i)}))]);
    const history=Array.isArray(state.chats[c.id])?state.chats[c.id]:[];
    history.forEach(k=>{const m=options.find(v=>v.key===k);if(m)box.append(el("p","sent","あなた　"+m.question),el("p","received","澪　"+m.reply));});
    options.filter(v=>!history.includes(v.key)&&(!v.parent||history.includes(v.parent))).forEach(v=>box.append(btn(v.question,"question-btn",()=>{state.chats[c.id]=[...history,v.key];save();const next=correspondence(c);box.replaceWith(next);next.tabIndex=-1;next.focus({preventScroll:true});})));
    return box;
  }
  function hints(c){
    const d=el("details","hint-sheet");d.append(el("summary","","行き詰まったら、澪の付箋を読む"));
    const count=Math.min(c.hints.length,Number(state.hints[c.id])||0);
    c.hints.slice(0,count).forEach(t=>d.append(el("p","",t)));
    if(count<c.hints.length)d.append(btn("付箋 "+(count+1)+" をめくる","text-btn",()=>{state.hints[c.id]=count+1;save();const next=hints(c);next.open=true;d.replaceWith(next);next.querySelector("summary").focus({preventScroll:true});}));
    return d;
  }
  function casePage(){
    const c=chapters[view],l=letters[view],i=view;page("mail",l.subject,{screen:"letter",letter:i});
    const letter = el("article","incoming-letter");
    letter.append(heading("差出人　記録係・澪",l.subject),el("p","letter-body",l.text));
    if (i === 0) letter.append(btn("添付映像を見る","quiet-button",()=>movie("op")));
    app.append(letter);
    const grid=el("div","case-grid"),doc=el("article","file"),side=el("aside");
    if(!state.attached.includes(i)){
      doc.append(el("h2","","該当資料を照会中"),el("p","","手紙に書かれた場所や物の名前で目録を引き、該当する一枚を添付してください。"),btn("資料目録で探す","primary",()=>openCatalog(i)));
    }else{
      doc.append(el("span","crumb","添付　"+shelf[i].id),el("h2","",shelf[i].title),el("p","",c.brief));
      const fig=el("figure");fig.innerHTML=c.figure;fig.append(el("figcaption","",c.caption));doc.append(fig);
      doc.append(btn("資料を拡大する","quiet-button",()=>{
        modal(shelf[i].title);
        const sheet = el("div","sheet-zoom");
        sheet.tabIndex = 0;
        sheet.setAttribute("role","region");
        sheet.setAttribute("aria-label","拡大した資料。横にスクロールできます");
        sheet.append(fig.firstElementChild.cloneNode(true));
        body.append(sheet,el("p","quiet",c.caption));
      }));
      if(i<state.solved){
        doc.append(el("h3","","澪からの返信"),el("p","",c.success),el("p","pencil",c.fragment));
        if(i<3)doc.append(recording(i));
        doc.append(btn(i<3?"次の手紙を開く":"復元した放送を再生","primary",()=>i<3?openLetter(i+1):movie("ed",()=>{state.ended=true;save();ending();})));
      }else{
        const f=el("form","response"),label=el("label","",c.prompt),input=el("input");label.htmlFor=input.id="answer";input.placeholder=c.placeholder;input.required=true;input.autocomplete="off";
        input.value = typeof state.replyDraft === "string" ? state.replyDraft : "";
        input.addEventListener("input",()=>{state.replyDraft=input.value;save();});
        const go=el("button","primary","澪に返信する");go.type="submit";const feedback=el("p","feedback");feedback.setAttribute("role","status");f.append(label,input,go,feedback);
        f.onsubmit=e=>{e.preventDefault();if(!c.answers.some(a=>norm(a)===norm(input.value))){feedback.textContent="澪「テープと合わなかった。もう一度、一緒に見てみよう」";input.select();return;}state.solved=i+1;delete state.replyDraft;save();casePage();const h=app.querySelector(".file h3");h.tabIndex=-1;h.focus();};doc.append(f,hints(c));
      }
    }
    side.append(correspondence(c));grid.append(doc,side);app.append(grid);
  }
  function journal(){
    page("log","閲覧記録");app.append(heading("録音整理係","閲覧記録"));
    if(!state.solved&&!state.found.length)app.append(el("p","","まだ整理した資料はありません。澪から最初の封筒が届いています。"),mailButton(0));
    chapters.slice(0,state.solved).forEach((c,i)=>{const row=el("section","ledger");row.append(btn(shelf[i].title,"text-btn",()=>openLetter(i)),el("p","",c.fragment));if(i<3)row.append(recording(i));app.append(row);});
    notes?.notes.filter(n=>state.found.includes(n.id)).forEach(r=>app.append(result("追録",r.title,r.medium,()=>noteCard(r))));
    if(state.started)app.append(btn("最初の添付映像を見返す","text-btn",()=>movie("op")));
    if(state.ended)app.append(btn("最後の返事を読む","text-btn",ending));
    if(state.started||state.found.length)app.append(btn("作業記録を初期化","subtle",()=>{modal("作業記録を消しますか");body.append(el("p","","返信と目録の発見履歴が消えます。"),btn("記録を残す","quiet-button",close),btn("消して最初から読む","primary",()=>{state=fresh();seeking=null;save();modalDone=home;close();}));}));
  }
  function ending(){
    page("mail","澪からの最後の返事",{screen:"ending"});app.append(heading("差出人　澪","放送を受け取ってくれた方へ"));const letter=el("article","letter-preview");data.ending.forEach(t=>letter.append(el("p","",t)));letter.append(el("p","signature","春待ち放送室　澪"));app.append(letter,btn("添付映像をもう一度見る","primary",()=>movie("ed")),btn("閲覧記録へ","text-btn",journal));
  }
  window.addEventListener("popstate",restoreLocation);
  restoreLocation();
})();
