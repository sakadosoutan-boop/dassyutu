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
  let section="",view=0,tab="chat",modalDone=null,query="",filter="すべて",seeking=null;
  const current=()=>Math.min(state.solved,chapters.length-1);
  function page(name,title) {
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
    const player=el("video");player.controls=true;player.playsInline=true;player.src=kind+".mp4?v=spring3";player.poster=kind+"-poster.jpg?v=spring3";
    const transcript=el("details","transcript");transcript.append(el("summary","","内容を文章で読む"));
    (op?(window.OPENING_LINES||data.intro):data.ending).forEach(p=>transcript.append(el("p","",p)));
    player.addEventListener("error",()=>{transcript.open=true;});
    const proceed=btn(done?(op?"映像をスキップしてトークへ":"澪からの返事を読む"):"閉じる","primary",close);player.addEventListener("ended",()=>{if(done){proceed.textContent=op?"澪からのメッセージを読む　→":"澪からの返事を読む　→";proceed.focus({preventScroll:true});}});body.append(player,transcript,proceed);
    player.play().catch(()=>{});
  }
  function help(){
    modal("利用案内");
    const steps=el("ol");["「物語をはじめる」でオープニングを再生します。映像を閉じると澪とのトークが開きます。","澪が送った添付を開き、図と書き込みを読んでください。資料目録では別の記録も自由に調べられます。","トークの返信欄から見つけた言葉を送ります。澪に質問したり、手がかりを一つずつ読んだりできます。","届いた録音や資料は作業台帳から再訪できます。進行はこの端末のブラウザーに保存されます。"].forEach(t=>steps.append(el("li","",t)));
    body.append(steps,el("p","quiet","画面内の資料だけで最後まで遊べます。現地では歩行者空間で立ち止まって操作してください。住宅、車道、店舗内部、立入禁止区域は探索の対象外です。"),btn("閉じる","quiet-button",close));
  }
  $("#help").onclick=help;$("#brand").onclick=e=>{e.preventDefault();home();};
  document.querySelectorAll("[data-section]").forEach(b=>b.onclick=()=>({home,catalog:()=>openCatalog(null),mail:inbox,log:journal})[b.dataset.section]());
  function openLetter(i){ seeking=null;
    view=i;tab="chat";
    if(!state.started){state.started=true;save();movie("op",casePage);}
    else casePage();
  }
  function mailButton(i){
    const b=btn("","mail-row",()=>openLetter(i));
    b.append(el("span","mail-meta","記録係・澪"),el("strong","",letters[i].subject),el("span","mail-status",i<state.solved?"返信済み":"返事を書く →"));
    return b;
  }
  function home(){
    seeking=null;page("home","春待ち通信");const cover=el("section","opening-cover");
    const art=el("div","portrait");const img=el("img");img.src="mio-portrait.webp";img.alt="録音資料を抱えた記録係の澪";art.append(img);
    const msg=el("div","cover-message");msg.append(el("span","","澪"),el("p","","この音、一緒に聴いてくれませんか。"));art.append(msg);
    const copy=el("div","cover-copy");copy.append(el("p","cover-location","北坂戸駅西口　春の音声記録"),el("h1","","春待ち通信"),el("p","tagline","帰る人を待つ、三月のテープ。"),el("p","synopsis","毎年三月、北坂戸で録った音を、帰ってくる人への便りにしていた母。放送されなかった最後の一本を、娘の澪が見つけた。"));
    const start=btn(!state.started?"物語をはじめる　▶":state.ended?"最後の通信を開く　→":"トークの続きへ　→","primary start",()=>state.ended?ending():openLetter(current()));start.id="start";
    copy.append(start,btn("遊び方","help-link",help));if(state.started)copy.append(btn("序章を再生","help-link",()=>movie("op")));copy.append(el("p","play-info","全4章　・　映像字幕付き　・　自動保存"));cover.append(copy,art);app.append(cover);
    if(storageIssue)app.append(el("p","warning","この環境では進行を保存できない場合があります。"));
  }
  function inbox(){if(!state.started)return home();openLetter(current());}  function searchForm(value,send){
    const form=el("form","find"),input=el("input");input.type="search";input.value=value;input.placeholder="地名、資料名、書き込みなど";input.setAttribute("aria-label","資料目録の検索語");
    const go=el("button","primary","検索");go.type="submit";form.append(input,go);form.onsubmit=e=>{e.preventDefault();send(input.value.trim());};return form;
  }
  function openCatalog(caseIndex,q=""){seeking=caseIndex;query=q;filter="すべて";catalog();}
  function catalog(){
    page("catalog","資料目録");app.append(heading("収蔵資料","資料目録"));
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
    if(i<4&&state.started&&i<=current())body.append(btn("この資料が届いたトークへ","primary",()=>{modalDone=()=>openLetter(i);close();}));
    else body.append(btn("閉じる","quiet-button",close));
  }
  function audio(i){
    const a=el("audio","recording");a.controls=true;a.preload="none";a.src=["tape-a.mp3","tape-b.mp3","tape-c.mp3"][i];a.setAttribute("aria-label","復元した音帯 "+["A","B","C"][i]);return a;
  }
  function avatar(){const img=el("img","avatar");img.src="mio-avatar.webp";img.alt="";return img;}
  function line(text,from="mio"){
    const row=el("div","line "+from);
    const content=el("div","bubble");content.append(el("span","sr-only",from==="mine"?"あなた　":"澪　"),document.createTextNode(text));
    if(from!=="mine")row.append(avatar());row.append(content);return row;
  }
  function letterHistory(){
    const p=el("aside","thread-nav");p.append(el("p","side-label","トークの記録"));
    for(let i=0;i<=current();i++){
      const b=btn("","thread-link",()=>openLetter(i));if(view===i)b.setAttribute("aria-current","step");
      b.append(el("small","","第"+(i+1)+"章　"+(i<state.solved?"返信済み":"受信中")),el("strong","",chapters[i].title));p.append(b);
    }
    p.append(el("div","side-rule"),btn("資料目録を引く","shelf-link",()=>openCatalog(null)),btn("作業台帳を開く","shelf-link",journal),btn("遊び方","shelf-link",help));
    return p;
  }
  function options(c){
    const all=[];c.chat.forEach((o,i)=>{all.push({...o,id:String(i)});(o.followups||[]).forEach((f,j)=>all.push({...f,id:i+"."+j,parent:String(i)}));});return all;
  }
  function piece(i){
    const c=chapters[i];modal(shelf[i].title);
    body.append(el("p","crumb",shelf[i].id+"　／　"+shelf[i].kind+"　／　"+c.location),el("p","brief",c.brief));
    const fig=el("figure","evidence"),diagram=el("div","diagram");diagram.innerHTML=c.figure;fig.append(diagram,el("figcaption","",c.caption));body.append(fig,el("p","prompt",c.prompt));
    if(!state.attached.includes(i)){state.attached.push(i);save();}
    body.append(btn(i<state.solved?"トークに戻る":"返信を書く","primary",()=>{modalDone=()=>{casePage(false);const field=$("#answer");if(field){field.focus({preventScroll:true});field.scrollIntoView({block:"center"});}};close();}));
  }
  function sideQuestions(c){
    modal("澪に聞く");const all=options(c),asked=Array.isArray(state.chats[c.id])?state.chats[c.id]:[];
    const possible=all.filter(o=>!asked.includes(o.id)&&(!o.parent||asked.includes(o.parent)));
    if(!possible.length)body.append(el("p","","この記録について聞いたことは、すべてトークに残っています。"));
    possible.forEach(o=>body.append(btn(o.question,"question-btn",()=>{state.chats[c.id]=[...asked,o.id];save();modalDone=()=>{casePage(false);app.querySelector(".exchange:last-of-type")?.scrollIntoView({block:"nearest"});};close();})));
    if(!possible.length)body.append(btn("トークへ","quiet-button",close));
  }
  function hints(c){
    modal("澪のヒント");const count=Math.min(Number(state.hints[c.id])||0,c.hints.length);
    if(!count)body.append(el("p","","澪が見方を少しずつ教えてくれます。"));
    c.hints.slice(0,count).forEach((t,i)=>body.append(el("p","pencil","手がかり "+(i+1)+"　"+t)));
    if(count<c.hints.length)body.append(btn("手がかり "+(count+1)+" を読む","hint-btn",()=>{state.hints[c.id]=count+1;save();hints(c);}));
    body.append(btn("トークに戻る","quiet-button",close));
  }
  const firstMessages=[
    "届いてる？　北坂戸の録音資料室にいる澪です。母の最後の放送に使うテープが三本あって。どれもラベルが取れてたの。",
    "最初の録音、ちゃんと戻せたね。二枚目には商店街の赤い庇が写ってた。",
    "残りは一本。西口デッキで時計を録った日の、母の日誌を送るね。",
    "三本そろったよ。最後に、音と音がつながる順に並べたい。机の上を写して送るね。"
  ];
  function casePage(top=true){
    const c=chapters[view],solved=view<state.solved;page("mail",c.title);
    const work=el("div","chat-layout");work.append(letterHistory());const room=el("section","room");
    const hdr=el("header","chat-head"),contact=el("div");contact.append(el("h1","","澪"),el("p","","北坂戸・録音資料室"));hdr.append(avatar(),contact,btn("台帳","mini-link",journal));room.append(hdr);
    const stream=el("div","stream");stream.append(el("p","date-divider","第"+(view+1)+"章　"+c.title),line(firstMessages[view]));
    const task=["広場の拓本を送ります。図を開いて、針が曲がった場所に残った四文字を返してほしい。","向かい合って採った、表と裏の写しだよ。二枚に共通する窓の四文字を教えて。","この日誌の文字盤と録音時間を見て。録り始めに残る三文字が知りたい。","音帯の両端を見てつないでみて。一本の放送に戻ったら、母のひと言を送って。"][view];stream.append(line(task));
    const attachment=btn("","attachment",()=>piece(view));const pic=el("span","attach-diagram");pic.innerHTML=c.figure;pic.setAttribute("aria-hidden","true");const desc=el("span","attach-desc");desc.append(el("small","","澪からの添付　／　"+shelf[view].kind),el("strong","",shelf[view].title),el("span","",state.attached.includes(view)?"資料をもう一度開く　↗":"資料を開く　↗"));attachment.append(pic,desc);stream.append(attachment);
    const all=options(c),asked=Array.isArray(state.chats[c.id])?state.chats[c.id]:[];
    asked.forEach(id=>{const opt=all.find(o=>o.id===id);if(opt){const ex=el("div","exchange");ex.append(line(opt.question,"mine"),line(opt.reply));stream.append(ex);}});
    if(solved){
      stream.append(line(c.answers[0],"mine"),line(c.success));const receipt=el("div","audio-card");receipt.append(el("small","",view<3?"復元した音帯":"復元した放送"),el("p","",c.fragment));if(view<3)receipt.append(audio(view));stream.append(receipt);
      const next=btn(view<3?"次のメッセージを読む　→":"最後の放送を見る　▶","primary next-msg",()=>{if(view<3)return openLetter(view+1);movie("ed",()=>{state.ended=true;save();ending();});});stream.append(next);
    }
    room.append(stream);
    const composer=el("div","composer"),actions=el("div","composer-actions");actions.append(btn("澪に聞く","pill",()=>sideQuestions(c)),btn("ヒント","pill",()=>hints(c)),btn("添付を開く","pill",()=>piece(view)));composer.append(actions);
    if(!solved){
      const form=el("form","reply-form"),prompt=el("label","prompt",c.prompt);prompt.htmlFor="answer";const row=el("div","answer-row"),field=el("input");field.id="answer";field.required=true;field.autocomplete="off";field.placeholder=c.placeholder;const send=el("button","primary","送信");send.type="submit";const feedback=el("p","feedback");feedback.setAttribute("role","status");feedback.id="feedback";field.setAttribute("aria-describedby","feedback");
      row.append(field,send);form.append(prompt,row,feedback);form.onsubmit=e=>{
        e.preventDefault();
        if(!c.answers.some(a=>norm(a)===norm(field.value))){feedback.textContent="澪「うまく音がつながらないみたい。添付をもう一度見てみよう」";field.focus();field.select();return;}
        state.solved=Math.max(state.solved,view+1);if(!state.attached.includes(view))state.attached.push(view);save();casePage(false);const next=app.querySelector(".next-msg");next.focus({preventScroll:true});next.scrollIntoView({block:"nearest"});
      };composer.append(form);
    }
    room.append(composer);work.append(room);app.append(work);if(top)window.scrollTo(0,0);
  }
  function journal(){
    page("log","作業台帳");app.append(heading("北坂戸・まちの録音資料室","作業台帳"));const log=el("section","journal");
    log.append(el("h2","","復元した録音　"+Math.min(state.solved,3)+" / 3"));
    if(!state.solved)log.append(el("p","quiet","澪に言葉を返信すると、ここに録音が追加されます。"));
    chapters.slice(0,Math.min(state.solved,3)).forEach((c,i)=>{const r=el("article","entry");r.append(el("strong","",c.fragment),audio(i),btn("トークを読む","text-btn",()=>openLetter(i)));log.append(r);});
    log.append(el("h2","","追録の資料"));if(!state.found.length)log.append(el("p","quiet","資料目録で見つけた整理係の記録を綴じます。"));
    notes?.notes.filter(n=>state.found.includes(n.id)).forEach(n=>log.append(result("追録",n.title,n.medium,()=>noteCard(n))));
    if(state.started)log.append(btn("最初の添付映像を見る","text-btn",()=>movie("op")));
    if(state.ended)log.append(btn("最後の返事を読む","text-btn",ending));
    log.append(btn("進行を消去する","subtle",restart));app.append(log);
  }
  function restart(){modal("進行を消去しますか");body.append(el("p","","このブラウザーに保存した澪とのトーク、復元した録音、発見した資料を消去します。"),btn("進行を残す","quiet-button",close),btn("消去して表紙へ","primary",()=>{state=fresh();save();seeking=null;view=0;modalDone=home;close();}));}
  function ending(){
    page("mail","最後の返事");const out=el("section","ending");out.append(avatar(),el("p","crumb","澪からの最後の返事"),el("h1","","ただいま。"));data.ending.slice(1).forEach(t=>out.append(el("p","",t)));out.append(btn("最後の放送をもう一度","primary",()=>movie("ed")),btn("作業台帳を開く","quiet-button",journal));app.append(out);
  }
  home();
})();
