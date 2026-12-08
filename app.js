(() => {
  "use strict";
  const data = window.GAME_DATA;
  const app = document.querySelector("#app");
  const dialog = document.querySelector("#modal");
  const modalBody = document.querySelector("#modal-body");
  if (!data?.chapters?.length) {
    app.textContent = "通信記録を読み込めませんでした。ゲーム一式を同じフォルダーに置いてから開いてください。";
    return;
  }
  const chapters = data.chapters;
  const key = "harumachi-radio-v1";
  const fresh = () => ({started:false, solved:0, ended:false, hints:{}, chats:{}});
  let state = fresh(), storageIssue = false;
  try {
    const old = JSON.parse(localStorage.getItem(key));
    if (old && Number.isInteger(old.solved) && old.solved >= 0 && old.solved <= chapters.length) {
      state = {started:!!old.started, solved:old.solved, ended:!!old.ended && old.solved===chapters.length, hints:old.hints || {}, chats:old.chats || {}};
    }
  } catch { storageIssue = true; }
  let view = 0, tab = "chat", modalDone = null;
  document.addEventListener("play", e => {
    document.querySelectorAll("audio,video").forEach(media => { if (media !== e.target) media.pause(); });
  }, true);
  function save() {
    try { localStorage.setItem(key, JSON.stringify(state)); }
    catch { storageIssue = true; }
  }
  function node(tag, cls, value) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (value != null) el.textContent = value;
    return el;
  }
  function button(label, cls, callback) {
    const el = node("button", cls, label);
    el.type = "button"; el.addEventListener("click", callback);
    return el;
  }
  function modal(title, onDone) {
    modalBody.replaceChildren();
    document.querySelector("#modal-title").textContent = title;
    modalDone = onDone;
    if (!dialog.open) dialog.showModal();
  }
  function close() { dialog.close(); }
  document.querySelector("#close-modal").addEventListener("click", close);
  dialog.addEventListener("close", () => {
    modalBody.querySelector("video")?.pause();
    modalBody.replaceChildren();
    const after = modalDone; modalDone = null;
    if (after) after();
  });
  function movie(kind, onDone) {
    const op = kind === "op";
    modal(op ? "オープニング｜途切れた放送" : "エンディング｜春の再送信", onDone);
    const player = node("video");
    player.controls = true; player.playsInline = true;
    player.preload = "metadata"; player.poster = kind + "-poster.jpg"; player.src = kind + ".mp4";
    const transcript = node("details", "transcript");
    transcript.append(node("summary", "", "物語をテキストで読む"));
    (op ? data.intro : data.ending).forEach(line => transcript.append(node("p", "", line)));
    player.addEventListener("error", () => { transcript.open = true; });
    const actions = node("div","actions");
    const next = button(op ? "映像をスキップして受信する →" : "受信記録へ →","primary",close);
    player.addEventListener("ended", () => { next.textContent = op ? "澪の通信を受け取る →" : "受信記録へ →"; next.focus(); });
    actions.append(next);
    modalBody.append(player, transcript, actions);
    player.play().catch(() => {});
  }
  function help() {
    modal("遊び方");
    const steps = node("ol");
    ["「受信を開始」でオープニングを開きます。動画は字幕付きで、スキップもできます。","章ごとの記録図を観察し、質問の答えを入力してください。図と通信だけで全章を解けます。","「澪と通信」で聞きたいことを選びます。返信によって新しい話題が開きます。困ったときは「ヒント」を開いてください。","最後の章では集めた断片を使います。進行と通信履歴はこのブラウザーに保存されます。"].forEach(t => steps.append(node("li","",t)));
    modalBody.append(steps, node("p","note","現地で遊ぶ場合は通行の妨げにならない歩行者空間で立ち止まって操作してください。住宅、店舗内部、車道、立入禁止区域に入る必要はありません。"), button("閉じる","primary",close));
  }
  function home() {
    app.replaceChildren(document.querySelector("#cover").content.cloneNode(true));
    const art = app.querySelector(".cover-art img");
    art.addEventListener("error", () => {art.src="op-poster.jpg";}, {once:true});
    const start = document.querySelector("#start");
    start.textContent = !state.started ? "受信を開始　→" : state.ended ? "完了した記録を開く　→" : "続きから受信　→";
    start.onclick = () => {
      if (state.ended) return ending();
      view = Math.min(state.solved, chapters.length-1);
      if (state.started) return chapter();
      state.started = true; save();
      movie("op", chapter);
    };
    document.querySelector("#how").onclick = help;
    if (storageIssue) app.append(node("p","note","このブラウザーでは進行を保存できない場合があります。"));
    window.scrollTo(0,0);
  }
  document.querySelector("#brand").addEventListener("click", ev => { ev.preventDefault(); home(); });
  function normalized(value) {
    return String(value).normalize("NFKC").toLowerCase().replace(/[ァ-ヶ]/g, c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/\s+/g,"");
  }
  function historyFor(c) {
    const out = [];
    c.chat.forEach((item, i) => {
      out.push({...item,code:String(i)});
      (item.followups || []).forEach((follow, j) => out.push({...follow,code:i+"."+j,parent:String(i)}));
    });
    return out;
  }
  function comms(panel, c) {
    panel.replaceChildren();
    const tabs = node("div","console-tabs");
    for (const [id,label] of [["chat","澪と通信"],["hint","ヒント"]]) {
      const b = button(label, "tab"+(tab === id ? " active" : ""), () => { tab=id; comms(panel,c); panel.querySelector(".active").focus({preventScroll:true}); });
      b.setAttribute("aria-pressed", String(tab===id)); tabs.append(b);
    }
    const inside = node("div","console-inner");
    panel.append(tabs,inside);
    if (tab === "hint") {
      const total = c.hints.length, count = Math.min(Number(state.hints[c.id])||0,total);
      inside.append(node("p","item-kicker","HINT LOG　"+count+" / "+total));
      if (!count) inside.append(node("p","note","考える手がかりを、一つずつ受信できます。"));
      c.hints.slice(0,count).forEach((t,i)=>inside.append(node("p","hint-text","手がかり "+(i+1)+"　"+t)));
      if (count<total) inside.append(button("手がかり "+(count+1)+" を受信する","hint-btn",()=>{state.hints[c.id]=count+1;save();comms(panel,c);}));
      return;
    }
    const contact=node("div","contact"), label=node("div","","澪"), avatar=node("span","avatar","澪");
    avatar.setAttribute("aria-hidden","true"); label.append(node("small","","北坂戸・放送記録室")); contact.append(avatar,label);
    const thread=node("div","thread"); thread.setAttribute("role","log");thread.setAttribute("aria-label","この章の通信履歴");
    const options=historyFor(c), stored=state.chats[c.id], asked=Array.isArray(stored)?stored:[];
    thread.append(node("div","bubble",["こちら澪。記録は届いた？　気になることがあったら聞いて。","次の記録、そっちにも届いたね。続きを調べよう。","雑音の奥が、少しずつ聞こえてきた。私もここにいるよ。","ここまで来たんだね。最後の復元、一緒にやろう。"][view] || "こちら澪。通信できるよ。"));
    asked.forEach(code=>{
      const found=options.find(opt=>opt.code===code);if(found)thread.append(node("div","bubble mine",found.question),node("div","bubble",found.reply));
    });
    inside.append(contact,thread);
    const available=options.filter(opt=>!asked.includes(opt.code)&&(!opt.parent||asked.includes(opt.parent)));
    inside.append(node("p","item-kicker",available.length?"返信を選ぶ":"この章の通信記録は以上です"));
    available.forEach(opt=>inside.append(button(opt.question,"question-btn",()=>{
      state.chats[c.id]=[...asked,opt.code];save();comms(panel,c);
      const log=panel.querySelector(".thread");log.scrollTop=log.scrollHeight;
      (panel.querySelector(".question-btn")||panel.querySelector(".tab")).focus({preventScroll:true});
    })));
    if (asked.length) requestAnimationFrame(()=>{thread.scrollTop=thread.scrollHeight;});
  }
  function navCurrent(i) { view=i;tab="chat";chapter(); }
  function recording(i) {
    const player = node("audio","recording"); player.controls=true; player.preload="none";
    player.src=["tape-a.mp3","tape-b.mp3","tape-c.mp3"][i];
    player.setAttribute("aria-label","復元音帯 "+["A","B","C"][i]+" を再生");
    return player;
  }
  function records() {
    const box=node("details","records");box.append(node("summary","","受信した断片　"+state.solved+" / "+chapters.length));
    if (!state.solved) box.append(node("p","note","謎を解くと、ここに復元した断片が残ります。"));
    chapters.slice(0,state.solved).forEach((c,i)=>{
      const row=node("div","record-row");row.append(node("p","","記録 "+String(i+1).padStart(2,"0")+"　"+c.fragment));
      if(i<3)row.append(recording(i));
      box.append(row);
    });
    return box;
  }
  function menu() {
    modal("受信機メニュー");
    const actions=node("div","actions");
    actions.append(button("オープニングを再生","secondary",()=>movie("op")),button("遊び方","secondary",help),button("タイトルに戻る","secondary",()=>{modalDone=home;close();}),button("最初から遊ぶ","link-btn",restart));
    modalBody.append(actions);
  }
  function restart() {
    modal("最初から遊ぶ");
    modalBody.append(node("p","","このブラウザーに保存した進行と通信履歴を消して、第1章から始めますか？"));
    const actions=node("div","actions");
    actions.append(button("進行を残す","secondary",close),button("消去して始める","primary",()=>{state=fresh();save();view=0;tab="chat";modalDone=home;close();}));
    modalBody.append(actions);
  }
  function chapter() {
    const c=chapters[view], solved=view<state.solved;
    app.replaceChildren();
    const wrap=node("div","game"), head=node("div","game-head"), hgroup=node("div");
    hgroup.append(node("p","overline","KITASAKADO / FIELD RECEIVER"),node("h1","","放送記録室"));
    head.append(hgroup,button("受信機メニュー","utility",menu));
    const index=node("nav","index"); index.setAttribute("aria-label","章を選ぶ");
    chapters.forEach((item,i)=>{
      const locked=i>state.solved, active=i===view;
      const b=button("",active?"current":i<state.solved?"done":"",()=>navCurrent(i));
      if(active)b.setAttribute("aria-current","step");
      b.append(node("b","",String(i+1).padStart(2,"0")+(i<state.solved?" ✓":"")),node("span","",locked?"未受信":item.title));b.disabled=locked;index.append(b);
    });
    const space=node("div","workspace"), doc=node("article","document"), dh=node("div","doc-head"), meta=node("div","doc-meta");
    meta.append(node("b","","記録 "+String(view+1).padStart(2,"0")+" / "+String(chapters.length).padStart(2,"0")),node("span","",c.location));
    dh.append(meta,node("h2","",c.title),node("p","brief",c.brief));
    const db=node("div","doc-body"), fig=node("figure","evidence"), illustration=node("div","figure");
    illustration.innerHTML=c.figure;
    fig.append(illustration,node("figcaption","",c.caption));db.append(fig);
    if(solved){
      const success=node("div","resolved");success.append(node("b","","復元完了"),node("p","",c.success),node("p","","受信した断片　"+c.fragment));db.append(success);
      if(view<3) success.append(node("p","track-label","復元した録音を聴く"),recording(view));
      db.append(button(view===chapters.length-1?"最後の放送を再生　→":"次の記録へ　→","primary",()=>{
        if(view<chapters.length-1)return navCurrent(view+1);
        movie("ed",()=>{state.ended=true;save();ending();});
      }));
    }else{
      const form=node("form"), prompt=node("label","prompt",c.prompt), row=node("div","answer-row"), field=node("input");
      field.id="answer";field.required=true;field.autocomplete="off";field.placeholder=c.placeholder||"答えを入力";prompt.htmlFor=field.id;
      const submit=node("button","primary","照合する");submit.type="submit";row.append(field,submit);
      const feedback=node("p","feedback");feedback.setAttribute("role","status");field.setAttribute("aria-describedby","feedback");feedback.id="feedback";
      form.append(prompt,row,feedback);form.onsubmit=e=>{
        e.preventDefault();
        if (!normalized(field.value)) {feedback.textContent="答えを入力してから照合してください。";field.focus();return;}
        if (!c.answers.some(a=>normalized(a)===normalized(field.value))) {feedback.textContent="まだ信号が合いません。図か澪のヒントをもう一度確認してみよう。";field.select();return;}
        state.solved=Math.max(state.solved,view+1);save();chapter();
        const next=app.querySelector(".doc-body>.primary");next.focus({preventScroll:true});next.scrollIntoView({block:"nearest"});
      };db.append(form);
    }
    doc.append(dh,db);
    const panel=node("aside","console");panel.id="communications";panel.setAttribute("aria-label","通信端末");comms(panel,c);
    const jump=button("澪と通信・ヒント ↓","mobile-comms",()=>{panel.scrollIntoView({block:"start"});panel.querySelector(".active").focus({preventScroll:true});});
    space.append(doc,panel);wrap.append(head,index,jump,space,records());app.append(wrap);window.scrollTo(0,0);
  }
  function ending() {
    app.replaceChildren();
    const end=node("article","ending");end.append(node("p","overline","KITASAKADO / TRANSMISSION COMPLETE"),node("h1","","春の放送、受信完了。"));
    data.ending.forEach(line=>end.append(node("p","",line)));
    end.append(records());
    const actions=node("div","actions");actions.append(button("エンディングを再生","primary",()=>movie("ed")),button("通信履歴を読む","secondary",()=>navCurrent(0)),button("最初から遊ぶ","link-btn",restart));end.append(actions);app.append(end);window.scrollTo(0,0);
  }
  home();
})();
