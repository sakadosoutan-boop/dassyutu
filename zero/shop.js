'use strict';
const $=s=>document.querySelector(s),view=$('#view'),box=$('dialog'),params=new URLSearchParams(location.search),venue=params.get('mode')==='venue',key='ks-zero-v2'+(venue?'-venue':'');
let state={},flipped=false;
try{if(view)state=JSON.parse(localStorage.getItem(key))||{}}catch{}
const save=()=>{try{localStorage.setItem(key,JSON.stringify(state))}catch{if(view)$('#help').textContent='保存不可・遊び方'}};
const clean=v=>v.normalize('NFKC').replace(/[\s・ー−–—-]/g,'').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
const count=()=>clues.filter((_,i)=>state[i]).length;
const marks=[9,50,39,56,22,29], letters='ABCDEF',symbols=['●','▲','■','◆'];
const cells=([,,,,,a,x,y,d])=>Array.from(a,(_,k)=>x+9*y+k*(d?9:1));
const unlocked=j=>!venue||state['site'+j];
const next=()=>state.sent?'end':state.contract?'terms':state.received?'receipt':state.found?'stock':count()===6?'cross':'book';
function go(s){if(location.hash==='#'+s)render();else location.hash=s}
function modal(html){$('dialog article').innerHTML=html;box.showModal();box.scrollTop=0}
function link(s,t,c='cta'){return '<a class="'+c+'" href="#'+s+'">'+t+'　→</a>'}
function fail(t){$('#error').textContent=t;state.errors=(state.errors||0)+1;save()}
function field(label,fn,num=false,draft=''){
 $('#submit').innerHTML='<label>'+label+'<input required maxlength="24" autocomplete="off" enterkeyhint="send" '+(num?'inputmode="numeric"':'')+'></label><button class="cta">確かめる　→</button><p id="error" role="status"></p>';
 const input=$('#submit input');
 if(draft){input.value=state[draft]||'';input.oninput=()=>{state[draft]=input.value;save()}}
 $('#submit').onsubmit=e=>{e.preventDefault();fn(clean(input.value))}
}
function hints(...a){
 let n=0;
 $('#hint').onclick=()=>{
  const reveal=()=>{const id=location.hash+'-'+n;state.hints??={};state.hints[id]=1;save();
   modal('<small>手がかり　'+(n+1)+' / '+a.length+'</small><p>'+a[n]+'</p>'+(n<a.length-1?'<button class="outline" id="more">'+(n===a.length-2?'答えを見る':'もう少し詳しく')+'</button>':''));
   if($('#more'))$('#more').onclick=()=>{n++;reveal()}
  };n=0;reveal()
 }
}
const hint='<button class="outline" id="hint">ヒントを見る</button>';
function ticket(){return '<div class="ticket"><small>北坂戸団地商店街　／　商品引換券</small><strong>0<em>番</em></strong><div class="serial"><b>1986</b><div class="signs"><span>●</span><span>▲</span><span>◆</span><span>■</span></div><small>お客様控</small></div><p>D → C → E → F → A → B</p><small>受取場所　'+(state.sent?'あなたのいる場所':'＿＿＿＿＿＿＿＿＿')+'</small></div>'}
function grid(){
 let html='';
 for(let k=0;k<63;k++){
  const ii=clues.map((q,i)=>cells(q).includes(k)?i:-1).filter(i=>i>=0);
  const i=ii.find(i=>!state[i])??ii[0],start=clues.findIndex(q=>cells(q)[0]===k);
  const v=ii.map(j=>state[j]?clues[j][5][cells(clues[j]).indexOf(k)]:'').join('')[0]||'';
  html+='<span class="'+(ii.length?'on ':'')+(marks.includes(k)?'hi':'')+'">'+(start>=0?'<i>'+(start+1)+'</i>':'')+(marks.includes(k)?'<em>'+letters[marks.indexOf(k)]+'</em>':'')+(view&&ii.length?'<a href="#q'+i+'" aria-label="問'+(i+1)+' '+v+'">'+v+'</a>':v)+'</span>'
 }
 return '<div class="grid">'+html+'</div>'
}
const heading=(n,t)=>'<small class="chapter">零番商店　／　'+n+'</small><h2>'+t+'</h2>';
const board=j=>'<div class="board"><b>'+sites[j][0]+'　'+sites[j][2]+'</b>'+clues.slice(2*j,2*j+2).map((a,i)=>'<small>伝票 0'+(2*j+i+1)+'</small><pre class="figure'+(2*j+i)+'">'+a[3]+'</pre>').join('')+'</div>';
function start(){
 view.innerHTML='<section class="poster"><small>第３回 弥生祭　｜　街歩き謎解き</small><h1>出店番号、<br><b>0番。</b></h1>'+ticket()+'<p>店は見つかった。<br>住所だけが、どこにもない。</p></section><section class="intro"><h2>この券、どこで使えるんだろう。</h2><p>弥生祭でもらった、絵札の引換券。受取場所が空欄だ。裏に印刷された「零番商店」のサイトを開いてみると、妙な注意書きがあった。</p><blockquote>お引き換えのあとも、券は捨てないでください。あなたの次に来る方が困ります。</blockquote>'+link(state.last||'shop',state.last?'続きから遊ぶ':'零番商店のサイトへ')+'<p class="fine">'+(venue?'会場版 ／ 受付不要。ゲームの掲示３枚を探します。':'自宅試遊版 ／ 掲示は画面で確認できます。')+'<br>目安 45〜60分（設計上の想定）・無料・音声不要<br>架空のお店が登場する物語です。実店舗へのお問い合わせやシャッターの操作は不要です。</p><a href="paper.html'+(venue?'?mode=venue':'')+'">紙の調査票</a>'+(venue?'':'　<a href="poster.html">試遊版ポスター</a>')+'</section>'
}
const rows=j=>'<div class="rows">'+clues.map(([t,,,,,a,,,d],i)=>Math.floor(i/2)===j?'<a href="#q'+i+'"><b>0'+(i+1)+'</b><span>'+t+'<br><small>'+(d?'タテ':'ヨコ')+'・'+a.length+'文字</small></span><strong>'+(state[i]?a+' ✓':'›')+'</strong></a>':'').join('')+'</div>';
function book(){
 view.innerHTML=heading('調査票　'+count()+' / 6','引換券の六つの英字')+'<p>'+(venue?'商店街のゲーム掲示を３枚探そう。見つけた順で大丈夫。':'伝票を選ぶと、会場の掲示を画面で確認できます。')+' 六問を解いてクロスワードを埋めると、店のサイトで検索する言葉がわかります。</p>'+sites.map(([id,place,mark],j)=>'<section class="batch"><h3>'+id+'　'+mark+'　<small>'+(venue?place+(unlocked(j)?' ✓':''):'掲示 '+id)+'</small></h3>'+rows(j)+'</section>').join('')+link('cross','クロスワードを見る')+(state.found?link(next(),'引換の続きへ'):'')
}
function question(i){
 const [t,q,b,s,h,a,,,d]=clues[i],j=Math.floor(i/2),[id,place,mark,digest]=sites[j];
 view.innerHTML=heading('伝票 0'+(i+1)+'　／　'+(d?'タテ':'ヨコ')+' '+a.length+'文字',t)+'<section class="slip"><p>'+q+'</p><pre>'+b+'</pre></section>';
 if(!unlocked(j)){
  view.innerHTML+='<h3>掲示 '+id+'　'+mark+'</h3><p>'+place+'。掲示下部の３桁を入力してください。</p><form id="submit"></form>'+link('book','ほかの伝票へ','outline');
  field('掲示番号',async v=>{
   const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(id+v));
   if(location.hash!=='#q'+i)return;
   if([...new Uint8Array(hash)].slice(0,8).map(b=>b.toString(16).padStart(2,'0')).join('')!==digest)return fail('掲示 '+id+' の下部にある３桁をご確認ください。');
   state['site'+j]=true;save();render()
  },true);return
 }
 view.innerHTML+='<details '+(venue?'':'open')+'><summary>掲示 '+id+'　'+mark+'を確認する</summary><div class="board"><pre class="figure'+i+'">'+s+'</pre></div></details>';
 if(state[i]){
  let k=clues.findIndex((q,k)=>k!==i&&!state[k]&&Math.floor(k/2)===j);
  view.innerHTML+='<p class="solved">照合済　'+a+'</p>'+link(k>=0?'q'+k:count()===6?'cross':'book',k>=0?'同じ掲示のもう一問へ':count()===6?'クロスワードへ':'調査票へ');return
 }
 view.innerHTML+='<form id="submit"></form>'+hint;
 field('答え　ひらがな '+a.length+'文字',v=>{
  if(v!==a){
   if(v.length!==a.length)return fail('ひらがなで'+a.length+'文字です。')
   const at=cells(clues[i]).findIndex((k,n)=>a[n]!==v[n]&&clues.some((c,m)=>state[m]&&cells(c).includes(k)));
   return fail(at<0?'伝票と掲示の番号をもう一度見比べてください。':(at+1)+'文字目が、交差する答えと合いません。')
  }
  state[i]=true;save();render()
 },false,'draft'+i);hints(...h,'答えは「'+a+'」。')
}
function cross(){
 view.innerHTML=heading('調査票　'+count()+' / 6','クロスワード')+'<p>白いマスを押すと伝票に戻れます。数字は伝票番号です。</p>'+grid()+'<p>券の矢印の順に、英字のマスを読んでください。六文字を店のサイトで検索します。</p>'+ticket()+link('shop','零番商店へ')+hint;
 hints('英字は一問につき一つ。','D は「あ」、C は「ず」。次は E です。','店のサイトで「あずかりひん」を検索。')
}
const pathNames=['時計塔','街灯','ひさし','曲がり角'];
function stock(){
 if(venue&&sites.some((_,j)=>!unlocked(j))){
  view.innerHTML=heading('預かり品','引換前の確認')+'<p>見つけていない掲示があります。紙で解いた方は各掲示の伝票を一つ開き、掲示番号だけ入力してください。</p>'+sites.map(([id],j)=>unlocked(j)?'':link('q'+j*2,'掲示 '+id)).join('');return
 }
 if(!state.verified){
  view.innerHTML=heading('預かり品　／　検品台帳','印字の薄い伝票')+'<p>券の番号だけでは、包みを特定できないらしい。六枚の伝票から荷札の番号を復元しよう。</p><section class="slip"><b>照合欄　お客様控 1986</b><p>各伝票の答えから、二重枠の一文字を拾うこと。荷札の番号に直し、伝票順にまとめる。</p><div class="lines">'+clues.map((q,i)=>'<span>0'+(i+1)+'　'+Array.from(q[5],(_,n)=>n===[2,0,2,2,0,0][i]?'▣':'□').join('')+'</span>').join('')+'</div><pre>１ め　２ ば　３ は\n４ け　５ ほ　６ よ\n７ ま　８ ひ　９ い</pre></section><form id="submit"></form>'+hint;
  field('荷札番号　６桁',v=>{if(v!=='438236')return fail('伝票01から06の順です。小さい英字の順とは異なります。');state.verified=true;save();render()},true,'labels');
  hints('伝票01の答えは「ひづけいん」。３文字目の「け」を拾います。','「け」は４。「は」は３。同じ文字には同じ数字を使います。','け・は・ひ・ば・は・よ。438236 です。');return
 }
 const route=state.route||[];
 view.innerHTML=heading('保管票　／　1986','前の人が歩いた道')+'<p>封筒に残ったのは、二行のメモと切り抜きの見出し。立ち寄った順に四つの印を押すと、包みを開けられる。</p><section class="slip"><p>「最後に角を曲がったら、店があった」</p><p>「ひさしを出てから角までに、一か所だけ寄った」</p><p>切り抜き　<a href="#shop">零番商店</a>「お客様からのお便り」第17号　……本文欠落</p></section><div id="seq" aria-live="polite">'+(route.map(i=>symbols[i]).join('　')||'＿　＿　＿　＿')+'</div><div class="keys">'+pathNames.map((t,i)=>'<button data-key="'+i+'" '+(route.includes(i)?'disabled':'')+'>'+symbols[i]+' '+t+'</button>').join('')+'</div><button id="undo">← 一つ戻す</button><p id="error" role="status"></p>'+(route.length===4?'<button class="cta" id="claim">絵札を受け取る</button>':'')+hint;
 function update(){state.route=route;save();const y=scrollY;stock();scrollTo(0,y)}
 document.querySelectorAll('[data-key]').forEach(b=>b.onclick=()=>{route.push(+b.dataset.key);update()});
 $('#undo').onclick=()=>{route.pop();update()};
 if($('#claim'))$('#claim').onclick=()=>{
  if(route.join('')!=='0213')return fail(route[3]!==3?'最後に立ち寄ったのはどこでしょう。':route[1]!==2?'ひさしと角の間の寄り道が一か所になりません。':'時計塔と街灯を見た順番が逆です。')
  state.received=true;save();go('receipt')
 };
 hints('店のサイトで「お便り」を検索。第17号とほかの人の話を混ぜないで。','角が４番目なら、ひさしは２番目。','時計塔、ひさし、街灯、曲がり角です。')
}
function receipt(){
 view.innerHTML=heading('引換記録　／　1986','引換完了　✓')+'<p>零番商店をご利用いただき、ありがとうございました。</p><button id="unpack"><small>封入された便り　● '+(state.read?'もう一度読む':'未読１件')+'</small><span class="print print1"></span><span class="writing" hidden>ここで、母とよく待ち合わせました。角を曲がるともう姿が見えるのに、母は必ず「今来たところ」って。<br>今日は私が、ここで次の人を待ちます。<br>管理番号　D-17</span><small>絵札を裏返す ↻</small></button><div class="receipt">寄り道　02　商店街の曲がり角<br>往路　● ■ ▲ ◆<br>受取場所　＿＿＿＿＿＿<br>次のお客様　お待ちです</div>'+link('shop','店のサイトへ','outline')+hint;
 $('#unpack').onclick=()=>{
  const el=$('#unpack .writing');el.hidden=!el.hidden;$('#unpack .print').hidden=!el.hidden;
  state.read=true;save();$('#unpack small').textContent=el.hidden?'封入された便り　既読':'零番商店　／　お客様からのお便り'
 };
 hints('受取場所はまだ空欄。絵札の裏にも何かあります。','店の検索欄には、商品名以外のものも入力できます。','店のサイトで管理番号「D-17」を検索。')
}
function terms(){
 view.innerHTML=heading('管理番号　D-17','店番の引き継ぎ帳')+'<section class="slip"><p>あの角で待つのが好きだった。通りの先に母を見つけると、帰り道がちょっと短くなる。</p><p>母が来られなくなってからは、私が誰かを待つことにした。通りの好きな場所を一枚、次の人に渡す。それが、私たちの店番です。</p><hr><b>店番用控え</b><p>券はお客様が置いたまま。店番の席は、カウンターを挟んでお客様の正面です。</p><p>帰りの伝票には、往路を引き返す順に、印のそばの数字を記入してください。</p></section>'+link('card','手元の券を調べる')+link('receipt','引換記録を見直す','outline')
}
function card(){
 view.innerHTML=heading('お客様控','商品引換券')+'<div class="turn '+(flipped?'rev':'')+'">'+ticket()+'</div><button id="spin" class="outline" aria-label="券の向きを変える">↻　向きを変える</button>'+(state.contract&&!state.sent?'<p>往路　● ■ ▲ ◆　／　<a href="#terms">引き継ぎ帳</a></p><form id="submit"></form>'+hint:link(next(),'続きへ'));
 $('#spin').onclick=()=>{flipped=!flipped;$('.turn').classList.toggle('rev',flipped)};
 if(!$('#submit'))return;
 field('帰りの伝票　店番用４桁',v=>{
  if(v!=='8691')return fail(v==='9861'?'店番の席から読めています。今度は帰り道に沿って印をたどってください。':v==='1986'?'これはお客様の席から見た番号です。':'帰り道は曲がり角から。６と９の向きにもご注意ください。')
  state.staff=true;save();go('staff')
 },true,'returnNo');
 hints('見ているのは、お客様と向かい合う店番です。','券を半回転すると、■９、◆８、▼６、●１。帰りは角、街灯、ひさし、時計塔。','帰りは◆、▼、■、●の順です。番号は 8691 です。')
}
function staff(){
 view.innerHTML=heading('零番商店　／　店番交代','次の人に、どの景色を渡しますか。')+'<p>あなたが今日、もう少し眺めていたいと思った場所を選んでください。絵札には、こんな便りが添えられます。</p>'+spots.map(([t,s],i)=>'<button class="choice" data-choice="'+i+'"><span class="print print'+i+'"></span><b>'+t+'</b>'+s+'</button>').join('');
 document.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{state.choice=+b.dataset.choice;state.sent=true;state.finished=Date.now();save();go('end')})
}
function end(){
 const url=new URL(location.href);url.search='?gift='+state.choice;url.hash='';const t=spots[state.choice][0];
 view.innerHTML=heading('店番交代　／　完','受取場所に、文字が浮かんだ。')+ticket()+'<p>店を探していたはずのあなたが、今度は誰かを待っている。零番商店の住所が、会場図のどこにも載っていないわけだ。</p><section class="slip"><b>次の人へ　／　'+t+'</b><p>「今来たところです。」</p><button class="cta" id="share">絵札を渡す</button><p class="fine">共有は任意です。リンクを開いた相手に絵札と便りが届きます。自動送信はされません。</p><p id="info" role="status"></p></section><p>所要時間 '+Math.max(0,Math.round((state.finished-state.started)/60000))+'分（中断含む）<br>見たヒント '+Object.keys(state.hints||{}).length+' 件　誤答 '+(state.errors||0)+' 回</p>'+link('top','作品トップへ','outline');
 $('#share').onclick=async()=>{
  try{if(navigator.share)return await navigator.share({url:url.href,title:'零番商店からの絵札'});await navigator.clipboard.writeText(url.href);$('#info').textContent='リンクをコピーしました。'}catch(e){if(e.name!=='AbortError')$('#info').textContent=url.href}
 }
}
function gift(i){
 view.innerHTML=heading('零番商店からの絵札',spots[i][0])+'<span class="print print'+i+'"></span><p>今来たところです。</p><p>'+spots[i][1]+'</p><a class="cta" href="./#top">物語をはじめる</a>'
}
function render(){
 if(box.open)box.close();
 let route=location.hash.slice(1)||'top',hash=route.split('/')[0];
 if(!location.hash&&/^[012]$/.test(params.get('gift')))hash='gift';
 if(hash==='end'&&!state.sent||hash==='terms'&&!state.contract||hash==='receipt'&&!state.received||hash==='staff'&&(!state.staff||state.sent)||hash==='stock'&&(!state.found||state.received))hash=next();
 if(hash!=='gift'&&hash!=='top'){state.started||=Date.now();state.last=hash==='shop'?route:hash;save()}
 document.body.classList.toggle('browsing',hash==='shop');
 $('nav').hidden=['top','gift'].includes(hash);
 $('nav').innerHTML=[['book','調査票'],['cross','クロスワード'],['shop','店のサイト'],['card','手元の券'],...(state.found?[[next(),state.sent?'完了':state.contract?'引継帳':state.received?'便り':'保管票']]:[])].map(([k,t])=>'<a href="#'+k+'" '+(k===hash||k==='book'&&/^q/.test(hash)?'class="here" aria-current="page"':'')+'>'+t+'</a>').join('');
 if(/^q[0-5]$/.test(hash))question(+hash[1]);
 else if(hash==='shop')storePage(route);
 else if(hash==='gift')gift(+params.get('gift'));
 else { const pages={book,cross,card,stock,receipt,terms,staff,end}; (Object.hasOwn(pages,hash)?pages[hash]:start)() }
 window.scrollTo(0,0);view.focus({preventScroll:true})
}
if(view){
 $('#help').onclick=()=>{
  modal('<h2>遊び方</h2><p>'+(venue?'会場版。花・鳥・月のゲーム掲示で、それぞれ３桁の掲示番号を確認してください。':'自宅試遊版。伝票の下にある掲示を開いてください。')+'</p><p>調査票 → クロスワード → 店のサイトの順に進みます。紙で解いた場合は、答えを再入力せずに検索できます。</p><p>住宅・車道・駐車場・立入禁止区域は対象外。安全な場所で立ち止まり、設備には触れず、実店舗への問い合わせはお控えください。</p><p>進行はこのブラウザに保存されます。</p>'+link(next(),'続きへ')+'<details><summary>最初からやり直す</summary><button id="reset">この版の記録を消して始める</button></details>');
  $('dialog a').onclick=()=>box.close();
  $('#reset').onclick=()=>{state={};flipped=false;save();go('top')}
 };
 addEventListener('hashchange',render);render()
}
