(() => {
  "use strict";
  const stats = window.PlayStats;
  const art = window.ArchiveArt;
  const { title, opening, ending, records, cases } = window.ARCHIVE;
  const $ = s => document.querySelector(s);
  const app = $("#app"), dialog = $("#modal"), body = $("#modal-body");
  const mobileViewport = window.visualViewport;
  function fitViewport(){
    if(!mobileViewport) return;
    document.body.style.setProperty("--handset-height",Math.round(mobileViewport.height)+"px");
  }
  mobileViewport?.addEventListener("resize",fitViewport);
  fitViewport();
  const storageKey = "kitasakado-yayoi3-invitation-v1";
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
    app.replaceChildren();app.scrollTop=0;document.title=name+"｜"+title;document.body.dataset.screen=section;
    document.querySelectorAll("[data-section]").forEach(b=>{if(b.dataset.section===section)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current");});
    window.scrollTo(0,0);
  }
  function modal(name,done=null){body.replaceChildren();$("#modal-title").textContent=name;after=done;if(!dialog.open)dialog.showModal();}
  function close(){dialog.close();}
  dialog.addEventListener("close",()=>{body.querySelectorAll("video,audio").forEach(media=>media.pause());body.replaceChildren();const done=after;after=null;if(done)done();});
  $("#close-modal").onclick=close;
  const score = new Audio("desk-score.mp3?deposit17");
  score.loop=true;score.volume=.16;
  const toggle=$("#desk-sound");
  const clickTrack=new Audio("deck-switch.mp3?deposit17");clickTrack.volume=.20;
  function syncSound(){
    toggle.textContent=state.sound?"作業音をオフ":"作業音をオン";
    toggle.setAttribute("aria-pressed",String(!!state.sound));
    if(!state.sound||document.querySelector(".mix.playing")||document.hidden||Array.from(document.querySelectorAll("video,audio")).some(m=>!m.paused&&!m.ended))score.pause();
    else score.play().catch(()=>{});
  }
  function switchSound(){if(state.sound){clickTrack.currentTime=0;clickTrack.play().catch(()=>{});}}
  toggle.onclick=()=>{state.sound=!state.sound;save();syncSound();};
  document.addEventListener("visibilitychange",syncSound);
  document.addEventListener("play",e=>{if(!e.target.matches?.("audio,video"))return;score.pause();document.querySelectorAll("audio,video").forEach(m=>{if(m!==e.target)m.pause();});},true);
  for(const event of ["pause","ended"])document.addEventListener(event,()=>setTimeout(syncSound,0),true);
  dialog.addEventListener("close",syncSound);
  function movie(kind,done){
    const op=kind==="op";modal(op?"開場前　澪からの動画":"澪からの最後の質問",done);
    const video=el("video");video.src=kind+"-illustrated.mp4?v=film3";video.poster=kind+"-illustrated.jpg?v=film3";video.controls=true;video.playsInline=true;video.preload="metadata";
    const transcript=el("details","transcript");transcript.append(el("summary","","動画の内容を文字で読む"));
    (op?opening:ending).forEach(t=>transcript.append(el("p","",t)));video.onerror=()=>{transcript.open=true;};
    body.append(video,transcript,button(done?(op?"封筒の中を見る":"録音を聴いて返事を書く"):"閉じる","primary",close));
    video.play().catch(()=>{});
  }
  function start(){
    chapter=Math.min(state.solved,3);
    if(state.ended)return receipt();
    if(state.started)return chat();
    stats.start(state);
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
    page("home","来場者用ページ");
    const launcher=el("section","launcher");
    const banner=el("div","launcher-wall"),clock=el("div","launcher-clock");
    banner.append(clock,el("h1","","弥生祭の招待状"),el("p","",state.ended?"第3回弥生祭　放送終了":"第3回弥生祭　開場前"));
    launcher.append(banner);
    const note=button("","device-notice",start);note.id="start";
    const desc=el("span","device-notice-text");
    desc.append(el("small","",state.started&&!state.ended?"澪とのトーク":"澪からのメッセージ"),el("strong","",state.ended?"姉から、返事が来ました":state.started?cases[Math.min(state.solved,3)].title:"二年前、姉に嘘をつきました"),el("span","",state.ended?"招待状を読み返す　›":state.started?"続きを開く　›":"動画を見る　›"));
    note.append(avatar(),desc);launcher.append(note);
    const grid=el("div","launcher-apps");
    const apps=[
      ["talk-icon","トーク","澪との連絡",start],
      ["book-icon","資料目録","先輩たちの記録",()=>catalog()],
      ["log-icon","調査メモ","返信に添えた資料",journal],
      ["field-icon","地域資料",window.FieldLinks?.hasItem?.()?"控え紙の読取票":"市と駅の資料",()=>{location.href="field.html";}]
    ];
    for(const [icon,name,detail,launch] of apps){
      const b=button("","launcher-app",launch), tile=el("span","launcher-tile");
      tile.append(el("i","nav-icon "+icon));b.append(tile,el("strong","",name),el("small","",detail));grid.append(b);
    }
    launcher.append(grid);
    if(state.started)launcher.append(button("澪の最初の動画を見る","launcher-replay",()=>movie("op")));
    if(storageWarning)launcher.append(el("p","warning","このブラウザーでは、次に開いたときに続きから遊べない場合があります。"));
    app.append(launcher);deviceClock();
  }  function avatar(){const img=el("img","avatar");img.src="illustrated/mio-icon.webp";img.alt="";return img;}
  function msg(t,mine=false){const row=el("div","line "+(mine?"mine":"mio"));if(!mine)row.append(avatar());const text=el("p","bubble",t);text.setAttribute("aria-label",(mine?"あなた":"澪")+"　"+t);row.append(text);if(mine)row.append(el("small","read-receipt","既読"));return row;}
  function audio(i){const a=el("audio");a.controls=true;a.preload="none";a.src="tape-"+["a","b","c","fragment-b"][i]+".mp3?deposit17";a.setAttribute("aria-label",["断片A","断片C","つなぎ合わせた録音・40秒","断片B"][i]);return a;}
  function heading(label,name){const h=el("header","heading");h.append(el("p","crumb",label),el("h1","",name));return h;}
  function attachment(item,index){
    switchSound();
    modal(item.file);const sheet=el("article","folio");sheet.append(el("small","","放送係の共有ファイル"),el("h3","",item.file));
    for(const [label,value] of item.rows){const row=el("div","folio-row");row.append(el("b","",label),el("p","",value));sheet.append(row);}
    art.mount(sheet,"clip-"+(index+1),item.file,{eager:true});
    if(item.listen) {
      const tracks=el("section","audio-card");
      body.append(button("A・B・Cの試聴へ","quiet-button jump-audio",()=>tracks.scrollIntoView({block:"nearest"})));
      tracks.append(el("h4","","編集前の試聴"));
      for(const [label,index] of [["断片A",0],["断片B",3],["断片C",1]]) tracks.append(el("p","",label),audio(index));
      if(index===state.solved)tracks.append(button("音を並べて試聴する","mix-launch",()=>{after=tapeDesk;close();}));
      sheet.append(tracks);
    }
    const controls=el("footer","record-controls");
    controls.append(button("トークへ戻る","quiet-button",close),button("目録で資料を探す","primary",()=>{after=()=>catalog();close();}));
    body.append(sheet,el("p","prompt",item.prompt),controls);
  }
  const extraRecord=["J1","受付の椅子","控え椅子 受付の椅子","先輩が放送ノートに挟んだ付箋","「去年は私、ずっと受付だった。駅前がどんな感じだったのか、帰ってからみんなに聞いた。今度の放送は、持ち場を離れられない人にも聴いてほしい」。端に、小さく椅子の絵がある。"];
  function catalog(query=""){
    page("catalog","資料目録");app.append(heading("前の二回の放送係が残したノートと資料","資料目録"));
    const back=button(state.started?"← トークに戻る":"← 端末ホームに戻る","text-btn",()=>state.started?chat():home());app.append(back);
    const f=el("form","find"),field=el("input");field.type="search";field.value=query;field.placeholder="資料名・キーワード・番号";field.setAttribute("aria-label","資料を検索");
    const go=el("button","primary","検索");f.append(field,go);app.append(f);
    const results=el("div","results");app.append(results);
    function filter(){results.replaceChildren();const ts=field.value.trim().split(/\s+/).map(norm);
      const hits=records.filter(r=>ts.every(t=>norm(r.slice(0,4).join(" ")).includes(t)));
      if(["控え椅子","受付の椅子"].includes(norm(field.value.trim())) || (state.seat && !field.value.trim()))hits.push(extraRecord);
      results.append(el("p","count",hits.length+"件"));
      hits.forEach(r=>{const b=button("","result",()=>record(r));b.append(art.image(r[0].toLowerCase(),{className:"catalog-thumb"}),el("small","",r[0]),el("strong","",r[1]),el("span","",r[3]));results.append(b);});
      if(!hits.length)results.append(el("p","","見つかりませんでした。短い言葉で検索してみてください。検索欄を空にすると全件表示に戻ります。"));
    }field.addEventListener("input",filter);f.onsubmit=e=>{e.preventDefault();if(window.FieldLinks?.onQuery(field.value.trim())===true)return;filter();};filter();const margin=el("details","margin-slip");margin.append(el("summary","","欄外の追記"),el("p","","一覧に載っていない紙を探すときは、検索欄に「裏棚:」と書いてから紙の名前を続けること。放送ノートに挟んだ紙の名前は「挟み紙」。"));app.append(margin);
  }
  function record(r){
    if(r[0]==="J1"){state.seat=true;save();}
    modal(r[1]);const paper=el("article","folio");paper.append(el("small","","別冊　資料 "+r[0]),el("h3","",r[1]),el("p","crumb",r[3]),el("p","",r[4]));body.append(paper);
    art.mount(paper,r[0].toLowerCase(),r[1],{eager:true});
    const controls=el("footer","record-controls");
    const permalink=el("a","text-btn","この資料のページを開く");permalink.href="?record="+encodeURIComponent(r[0]);controls.append(permalink);
    if(state.started && chapter>=state.solved && r[0]!=="J1")controls.append(button("この資料を返信に添える","primary",()=>{const old=pinned(chapter);
      state.pins[chapter]=cases[chapter].extraCite?[...old.filter(id=>id!==r[0]),r[0]].slice(-2):[r[0]];
      save();after=chat;close();}));
    controls.append(button("目録へ戻る","quiet-button",close));body.append(controls);
  }
  function evidenceTray(index){
    const tray=el("div","evidence-tray");
    const selected=pinned(index);
    if(!selected.length) return tray;
    tray.append(el("small","evidence-label","この返信に添付"));
    for(const id of selected){
      const item=records.find(r=>r[0]===id);
      if(!item)continue;
      const chip=el("div","evidence-chip");
      const read=button(item[1],"evidence-open",()=>record(item));
      const remove=button("×","evidence-remove",()=>{
        state.pins[index]=pinned(index).filter(p=>p!==id);
        save();chat();
        $(".composer-actions .pill").focus({preventScroll:true});
      });
      remove.setAttribute("aria-label",item[1]+"を添付から外す");
      chip.append(read,remove);tray.append(chip);
    }
    return tray;
  }
  function pinned(i){const v=state.pins[i];return Array.isArray(v)?v:v?[v]:[];}
  function recovered(i){
    const box=el("section","memory");
    const rows=[
      ["第１回 弥生祭　／　姉とのトーク","姉　もう着いた？","澪　もう着いたよ。","姉　よかった。受付から動けなくてごめんね"],
      ["第２回 弥生祭　／　姉とのトーク","姉　ねえ、去年お店に入ったとき、何が聞こえた？","澪　なんで？","姉　来られなかった人にも、お祭りの雰囲気を伝えたくてさ"],
      ["昨夜　／　姉とのトーク","澪　明日は何時に来る？","姉　お客さんって、どこで待てばいいの？","姉　いつも準備からいたから、わかんないや"],
      ["今朝　／　姉とのトーク","澪　もう着いた？","姉　もう着いたよ。"]
    ][i];
    box.append(el("small","",rows[0]));
    for(const t of rows.slice(1)){
      const line=el("p",t.startsWith("澪")?"right":"",t);
      if(t.endsWith("。")){
        const dot=button("。","period",()=>{
          const note=box.querySelector(".aside-note");
          if(note){note.remove();return;}
          box.append(el("small","aside-note",i===0?"澪「送る前に『一人じゃ入れない』って打って、消しました。」":"澪「姉、いつも文の最後はスタンプなのに。あのときの私の文と、最後の丸まで一緒だ。」"));
          box.scrollIntoView({block:"nearest"});
        });
        dot.setAttribute("aria-label","文末の丸を調べる");
        line.textContent=t.slice(0,-1);line.append(dot);
      }
      box.append(line);
    }
    return box;
  }
  function replyScene(){
    const scene=el("section","scene");
    scene.append(el("small","","西口　／　開場５分前"),el("h2","","澪からの相談"),recovered(3));
    if(!state.route){
      scene.append(msg("これ、二年前の私と同じだったらどうしよう。姉に何て送ろう。"));
      for(const text of ["あの日のことを話そう","時計塔で待ち合わせよう"]){
        scene.append(button(text,"route-choice",()=>{state.route=text;save();receipt();$(".scene").scrollIntoView({block:"start"});}));
      }
    }else{
      const truth=state.route.startsWith("あの日");
      scene.append(msg(state.route,true));
      const box=el("section","memory");box.append(el("small","","澪が転送したトーク"));
      for(const line of truth?
        ["澪　ごめん。最初の年、私、駅で帰ったんだ。一人で入れなくて。","姉　なんとなくね。澪、平気なふりするときだけ、最後に「。」つけるでしょ。","澪　じゃあ、今日のお姉ちゃんの「。」は？","姉　私もいま、駅でぐるぐるしてる。お客さんって緊張するね。","澪　そこにいて。今度は私が迎えに行く。"]:
        ["澪　時計塔の下で、手を一回たたいて。","姉　ここで？　人いっぱいいるよ","澪　じゃあ私がやる。二年前、私もそこから先に行けなかったんだ。","姉　……あのときの「もう着いたよ。」？","澪　うん。今日は一緒に歩きたい。"]){
        box.append(el("p",line.startsWith("澪")?"right":"",line));
      }
      scene.append(box,msg(truth?"受付、隣の子が代わってくれました。行ってきます！":"手をたたいたら、向こうからも一回。すぐ見つかりました。"));
      if(state.seat)scene.append(el("p","pencil","澪「『去年は私、ずっと受付だった』。あの椅子の付箋、姉に見せたら『まだ取ってあったの！』って。あれ、姉が書いたんだ。」"));
      scene.append(button("もう一つの返事を試す","text-btn",()=>{delete state.route;save();receipt();$(".scene").scrollIntoView({block:"start"});}));
    }
    return scene;
  }
  function tapeDesk(){
    modal("録音をつなぐ");
    const panel=el("section","mix");
    const names=["A","B","C"],order=Array.from(state.mixOrder||"");
    const slots=el("div","mix-row"),rack=el("div","rack");
    const hint=el("p","","A・B・Cを聴き、再生したい順に＋を押してください。下に並んだ文字を押すと、その録音を外せます。");
    const status=el("p","mix-status");status.setAttribute("role","status");
    const play=button("つなぎ目を試聴","primary",preview);
    const parts=names.map((name,j)=>{
      const a=audio([0,3,1][j]);a.preload="metadata";
      const r=el("div","track");
      const label=el("strong","",name);
      const add=button("＋","",()=>{stop();order.push(name);draw();});
      add.setAttribute("aria-label","断片"+name+"を追加");
      a.onplay=()=>{if(mixing)stop();status.textContent="断片 "+name+" を再生中";};
      a.onended=()=>{if(!mixing)status.textContent="";};
      r.append(label,a,add);rack.append(r);return {a,add};
    });
    const overlap=el("select");overlap.setAttribute("aria-label","重ねる秒数");
    for(let j=0;j<=4;j++)overlap.add(new Option(j+"秒重ね",j));
    overlap.value=state.overlap||"0";overlap.onchange=()=>{stop();state.overlap=overlap.value;save();};
    const count=el("input");count.type="text";count.inputMode="numeric";count.placeholder="Bの足音（回）";count.setAttribute("aria-label",count.placeholder);count.value=state.steps||"";
    count.oninput=()=>{state.steps=count.value;save();};
    const settings=el("div","mix-row");settings.append(overlap,count);
    let ctx,mixing=false,serial=0,timer,frame;
    const wave=el("canvas","wave");wave.width=900;wave.height=144;wave.hidden=true;
    wave.setAttribute("aria-hidden","true");
    function drawSplice(engine,left,right,at,cross){
      const pen=wave.getContext("2d");
      const samples=[left.getChannelData(0),right.getChannelData(0)];
      const size=8+cross;
      const peaks=samples.map((data,k)=>{
        const base=k?0:data.length-Math.round((4+cross)*engine.sampleRate);
        return Array.from({length:150},(_,x)=>{
          const offset=base+Math.floor((x*size/150-(k?4:0))*engine.sampleRate);
          if(offset<base||offset>=data.length||offset>=base+(4+cross)*engine.sampleRate)return 0;
          let peak=0;
          for(let j=offset;j<Math.min(data.length,offset+size*engine.sampleRate/150);j+=8)peak=Math.max(peak,Math.abs(data[j]));
          return 2+32*Math.sqrt(peak);
        });
      });
      wave.hidden=false;
      function paint(){
        pen.fillStyle="#10282a";pen.fillRect(0,0,900,144);
        pen.fillStyle="#ffffff16";pen.fillRect(900*4/size,0,900*cross/size,144);
        peaks.forEach((row,k)=>{
          pen.fillStyle=k?"#b8e6d1":"#f9da99";
          row.forEach((v,x)=>pen.fillRect(x*6,36+k*72-v,4,v*2));
        });
        const t=engine.currentTime-at;
        pen.fillStyle="white";pen.fillRect(900*t/size,0,3,144);
        if(t<size&&mixing)frame=requestAnimationFrame(paint);
      }
      cancelAnimationFrame(frame);paint();
    }
    const put=button("返信欄に反映","primary",()=>{
      if(!/^\d+$/.test(norm(count.value))){status.textContent="Bの冒頭で聞こえた足音の回数を入れてください。";count.focus();return;}
      state.drafts[2]=order.join("")+"/"+(44-2*Number(overlap.value))+"/"+norm(count.value);save();after=chat;close();
    });
    function draw(){
      slots.replaceChildren();
      for(let i=0;i<3;i++){
        const b=button(order[i]||"·","slot",()=>{stop();order.splice(i,1);draw();});
        b.disabled=!order[i];b.setAttribute("aria-label",order[i]?order[i]+"を外す":(i+1)+"番目");slots.append(b);
      }
      parts.forEach(({add},i)=>{add.disabled=order.includes(names[i]);add.textContent=add.disabled?"✓":"＋";});
      put.disabled=play.disabled=order.length!==3;
      state.mixOrder=order.join("");save();
    }
    function stop(){
      serial++;clearTimeout(timer);ctx?.close().catch(()=>{});ctx=null;mixing=false;
      play.textContent="つなぎ目を試聴";status.textContent="";
      panel.classList.remove("playing");cancelAnimationFrame(frame);wave.hidden=true;
      slots.querySelectorAll(".live").forEach(e=>e.classList.remove("live"));syncSound();
    }
    async function preview(){
      if(mixing)return stop();
      const token=++serial;
      mixing=true;score.pause();play.textContent="■ 停止";status.textContent="音を読み込み中…";
      panel.classList.add("playing");parts.forEach(({a})=>a.pause());
      try{
        const engine=ctx=new AudioContext();await engine.resume();
        const clips=await Promise.all(order.map(async name=>engine.decodeAudioData(await (await fetch(parts[names.indexOf(name)].a.src)).arrayBuffer())));
        if(serial!==token)return;
        const cross=Number(overlap.value);
        let t=engine.currentTime+.08;
        // Play the last and first four seconds around each splice.
        for(let i=0;i<2;i++){
          const at=t;
          setTimeout(()=>{if(token!==serial)return;
            drawSplice(engine,clips[i],clips[i+1],at,cross);
            status.textContent=order[i]+" → "+order[i+1]+"　／　"+cross+"秒重ね";
            [...slots.children].forEach((b,k)=>b.classList.toggle("live",k===i||k===i+1));
          },(at-engine.currentTime)*1000);
          for(let k=0;k<2;k++){
            const src=engine.createBufferSource(),g=engine.createGain();
            src.buffer=clips[i+k];src.connect(g).connect(engine.destination);
            const begin=at+(k?4:0),length=4+cross;
            g.gain.setValueAtTime(0,begin);g.gain.linearRampToValueAtTime(.85,begin+(k?cross:.03));
            g.gain.setValueAtTime(.85,begin+length-(k?.03:cross));g.gain.linearRampToValueAtTime(0,begin+length);
            src.start(begin,k?0:src.buffer.duration-length,length);
          }
          t+=8+cross+.35;
        }
        timer=setTimeout(stop,(t-engine.currentTime)*1000);
      }catch{if(serial===token){stop();status.textContent="試聴できません。各断片の再生ボタンで聴き比べてください。";}}
    }
    dialog.addEventListener("close",stop,{once:true});
    panel.append(hint,rack,slots,settings,play,wave,status,put);body.append(panel);draw();
  }

  function chat(){
    if(!state.started)return start();
    page("mail",cases[chapter].title);const c=cases[chapter],done=chapter<state.solved;
    const work=el("div","chat-layout"),nav=el("aside","thread-nav");nav.append(el("p","side-label","音の招待状"));
    for(let i=0;i<=Math.min(state.solved,3);i++) {
      const thread=button((i+1)+"　"+cases[i].title,"thread-link",()=>{chapter=i;chat();});
      if(i===chapter)thread.setAttribute("aria-current","page");
      nav.append(thread);
    }
    nav.append(button("これまでの調査を見る","shelf-link",journal));work.append(nav);
    const room=el("section","room"),hdr=el("header","chat-head"),who=el("div");who.append(el("h1","","澪"),el("p","","弥生祭の放送係"));hdr.append(button("‹","chat-back",home),avatar(),who,button("調査メモ","mini-link",journal));hdr.firstChild.setAttribute("aria-label","端末ホームに戻る");room.append(hdr);
    const stream=el("div","stream");stream.append(el("p","date-divider","調査 "+(chapter+1)+" / 4　"+c.title),...c.letter.split("|").map(t=>msg(t)));
    const att=button("","attachment",()=>attachment(c,chapter));
    const attachmentTitle=el("span","attach-desc");
    attachmentTitle.append(el("small","attachment-type",c.listen?"画像・音声":"画像資料"),el("strong","",c.file));
    att.append(art.image("clip-"+(chapter+1),{className:"attachment-thumb"}),attachmentTitle,el("span","attachment-arrow","›"));
    stream.append(att);
    if(c.listen&&!done)stream.append(button("＋　音を並べて試聴する","mix-launch",tapeDesk));
    if(c.choices&&!done){
      const list=el("div","proposals");
      for(const [code,t] of c.choices){
        const pick=button("","pick",()=>{
          const field=$("#answer");field.value=code;field.oninput();
        });
        pick.dataset.code=code;pick.setAttribute("aria-pressed",String(state.drafts[3]===code));
        pick.append(el("b","",code),el("span","",t));list.append(pick);
      }
      stream.append(list);
    }
    if(state.asks[chapter])stream.append(msg(c.follow[0],true),msg(c.follow[1]));
    if(done){
      stream.append(msg(c.answers[0]+"　〔"+state.pins[chapter]+"〕",true),msg(c.success),recovered(chapter));
      const note=el("div","audio-card");if(chapter<3)note.append(el("small","",["試聴　断片A","試聴　断片C","試聴　つなぎ合わせた録音（40秒）"][chapter]),audio(chapter));if(chapter<3)stream.append(note);
      stream.append(button(chapter<3?"澪の次のメッセージへ":"澪からの動画を見る","primary next-msg",()=>{if(chapter<3){chapter++;chat();}else movie("ed",()=>{state.ended=true;stats.finish(state);save();receipt();});}));
    }
    room.append(stream);const actions=el("div","composer");if(!done){
      const links=el("div","composer-actions");links.append(button(pinned(chapter).length?(c.extraCite&&pinned(chapter).length<2?"資料を追加":"資料を変更"):"＋ 資料を添える","pill",()=>catalog()),button("ヒント","pill",()=>hints(c)));
      if(!state.asks[chapter])links.append(button("澪に質問","pill",()=>{modal("澪に質問");body.append(button(c.follow[0],"question-btn",()=>{state.asks[chapter]=true;save();after=chat;close();}));}));actions.append(evidenceTray(chapter),links);
      const f=el("form","reply-form"),label=el("label","prompt",c.prompt+(c.extraCite?"　資料は2件。":""));label.htmlFor="answer";const input=el(c.choices?"select":"input");input.id="answer";input.required=true;
      if(c.choices){
        const placeholder=el("option","","紹介文を選ぶ");placeholder.value="";input.append(placeholder);
        for(const [code,text] of c.choices){const opt=el("option","",code+" の紹介文");opt.value=code;input.append(opt);}
        input.style.cssText="min-width:0;width:100%;font:inherit;padding:.55em;border-radius:.5em";
      }else{input.placeholder="答えを入力";input.autocomplete="off";input.enterKeyHint="send";}
      input.value=state.drafts[chapter]||"";input.oninput=()=>{state.drafts[chapter]=input.value;save();stream.querySelectorAll(".pick").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.code===input.value)));};
      const row=el("div","answer-row"),submit=el("button","primary","返信");submit.setAttribute("aria-label","答えと資料を澪に送る");row.append(input,submit);const status=el("p","feedback");status.setAttribute("role","status");f.append(label,row,status);
      f.onsubmit=e=>{e.preventDefault();
        if(!pinned(chapter).length){status.textContent="どの資料をもとに考えましたか？　「＋ 資料を添える」から資料を選んでください。";return;}
        if(c.evidence){
          const missing=Object.keys(c.evidence).filter(id=>!pinned(chapter).includes(id));
          if(missing.length){status.textContent="まだ確かめられない欄があります。"+missing.map(id=>c.evidence[id]).join(" ／ ") +"。該当する資料を添えてください。";return;}
        }
        if(c.extraCite && pinned(chapter).length<2){status.textContent="この質問には資料が2件必要です。「資料を追加」から目録を開いて、もう1件選んでください。";return;}
        if(!pinned(chapter).includes(c.cite)||(c.extraCite&&!pinned(chapter).includes(c.extraCite))){status.textContent="添付した資料だけでは答えを確かめられません。誰が何を記録した資料か、もう一度読んでみてください。";return;}
        if(!c.answers.some(a=>norm(a)===norm(input.value))){if(state.stats) stats.wrong(state);save();status.textContent=c.listen?"添付資料は合っています。再生順、長さ、Bの足音の三つを入れてください。":"資料は合っています。澪の質問をもう一度読んで、手がかりと答えが合っているか確かめてください。";if(input.select)input.select();return;}
        switchSound();state.solved=chapter+1;save();chat();$(".next-msg").focus({preventScroll:true});};
      actions.append(f);
    }
    room.append(actions);work.append(room);app.append(work);if(done||state.asks[chapter])stream.scrollTop=stream.scrollHeight;
    if(done){
      const latest=stream.querySelector(".memory").previousElementSibling;
      if(latest.getBoundingClientRect().top<stream.getBoundingClientRect().top)
        stream.scrollTop+=latest.getBoundingClientRect().top-stream.getBoundingClientRect().top-8;
    }

  }
  function hints(c){modal("調査のヒント");const n=state.hints[chapter]||0;c.hints.slice(0,n).forEach(t=>body.append(el("p","pencil",t)));if(n<3)body.append(button(n===2?"答えを見る":"ヒントを一つ読む","hint-btn",()=>{state.hints[chapter]=n+1;if(state.stats) stats.hint(state,chapter+"-"+n);save();hints(c);}));body.append(button("閉じる","quiet-button",close));}
  function journal(){page("log","調査メモ");app.append(heading("音の道案内","調査メモ"));
    cases.slice(0,state.solved).forEach((c,i)=>{const s=el("section","entry");s.append(el("strong","",c.title),el("p","",c.memo),...pinned(i).map(id=>button("参照した資料 "+id,"text-btn",()=>record(records.find(r=>r[0]===id)))),button("トークを見る","text-btn",()=>{chapter=i;chat();}));app.append(s);});
    if(state.seat)app.append(button("付箋 J1　受付の椅子","text-btn",()=>record(extraRecord)));
    if(!state.solved)app.append(el("p","","澪に答えを送ると、ここに調べたことが残ります。"));app.append(button(state.ended?"招待状を読み返す":"調査を開く","primary",start));
    if(state.started)app.append(button("最初から遊び直す","subtle",()=>{modal("本編の進み具合を消して、最初から遊びますか？");body.append(button("戻る","quiet-button",close),button("消して最初から遊ぶ","primary",()=>{state=fresh();save();after=home;close();}));}));
  }
  const guestReplies = [
    ["拍手が聞こえたとき","あの一回だけの拍手、私にも「こっちだよ」って聞こえました。"],
    ["戸の鈴が鳴ったとき","姉に伝えますね。あの鈴で、お店に着いた気がしたって。"],
    ["誰かの足音が重なったとき","一人で歩いていたのが、いつのまにか二人になったみたいでしたね。"]
  ];
  function guestPostcard(){
    const card=el("section","audio-card");
    card.append(el("small","","返信はがき"),el("h2","","どの音を聴いたときに「お祭りに着いた」と感じましたか？"));
    const reply=guestReplies.find(([sound])=>sound===state.guestReply);
    if(reply){
      card.append(msg(reply[0],true),msg(reply[1]),el("p","crumb","この端末の招待状に、あなたの返事が残りました。"));
    }else{
      card.append(el("p","","上の録音を聴いて、一番印象に残った音を選んでください。"));
      for(const [sound] of guestReplies){
        card.append(button(sound,"quiet-button",()=>{state.guestReply=sound;save();receipt();const confirmation=document.querySelector(".guest-confirmation");confirmation.focus();$(".scene").scrollIntoView({block:"start"});}));
      }
    }
    if(reply){card.classList.add("guest-confirmation");card.tabIndex=-1;}
    return card;
  }
  function receipt(){page("log","完成した放送");app.append(heading("第3回弥生祭　今日来てくれた方へ","あなたへの招待状"));const player=el("section","audio-card");player.append(el("h2","","北坂戸駅西口から、北坂戸団地商店街へ"),el("p","","完成した音を聴く（40秒）"),audio(2));app.append(player,guestPostcard());
    if(state.guestReply)app.append(replyScene());
    if(state.seat&&!state.route)app.append(el("p","pencil","受付の椅子に残された付箋が、調査メモに加わりました。"));
    if(state.guestReply)app.append(stats.render(state));
    else {const results=el("details");results.append(el("summary","","調査の記録"),stats.render(state));app.append(results);}app.append(button("返信に添えた資料を読む","primary",journal),button("澪の最後の動画をもう一度見る","text-btn",()=>movie("ed")));}
  function help(){modal("調査のしかた");body.append(el("p","","トークに届いた資料を開き、澪が知りたいことを確かめます。次に「目録」で当時の記録を探し、「この資料を返信に添える」を押してください。トークに戻ったら、答えを入力して「返信」を押します。"),el("p","","困ったらトークの「ヒント」を開いてください。返信した内容は「調査メモ」で読み返せます。オープニングとエンディングは、動画の説明欄でも確認できます。"));const a=el("a","","制作クレジット");a.href="credits.html";body.append(a);}
  $("#brand").onclick=e=>{e.preventDefault();home();};$("#help").onclick=help;
  document.querySelectorAll("[data-section]").forEach(b=>b.onclick=()=>({home,catalog:()=>catalog(),mail:start,log:journal})[b.dataset.section]());
  home();
  deviceClock();setInterval(deviceClock,30000);
  const direct=new URLSearchParams(location.search).get("record");
  const entry=[...records,extraRecord].find(r=>r[0]===direct);
  if(entry){catalog();record(entry);}else{const view=new URLSearchParams(location.search).get("app");if(view==="catalog")catalog();if(view==="log")journal();if(view==="mail")start();}
})();
