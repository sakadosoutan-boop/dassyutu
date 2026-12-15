'use strict';
const $=s=>document.querySelector(s),view=$('#view'),box=$('dialog'),venue=new URLSearchParams(location.search).get('mode')==='venue',key='ks-zero-v1'+(venue?'-venue':'');
let state={},flipped=false;
try{if(view)state=JSON.parse(localStorage.getItem(key))||{}}catch{}
const save=()=>{try{localStorage.setItem(key,JSON.stringify(state))}catch{}};
const clean=v=>v.normalize('NFKC').replace(/[\s・ー]/g,'').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
const count=()=>clues.filter((_,i)=>state[i]).length;
const symbols=['●','▲','■','◆'],marks=[37,15,54,58];
function go(s){if(location.hash==='#'+s)render();else location.hash=s}
function modal(html){$('article').innerHTML=html;box.showModal();box.scrollTop=0}
function link(s,t){return '<a class="cta" href="#'+s+'">'+t+'　→</a>'}
function fail(t){$('#error').textContent=t}
function field(label,fn){$('#submit').innerHTML='<label>'+label+'<input required maxlength="24" autocomplete="off" enterkeyhint="send"></label><button class="cta">確かめる　→</button><p id="error" role="status"></p>';$('#submit').onsubmit=e=>{e.preventDefault();fn(clean($('#submit input').value))}}
const form='<form id="submit"></form>';
const awning='<div class="awning"></div>';
function ticket(){return '<div class="ticket"><small>北坂戸団地商店街　／　商品引換券</small><strong>0<em>番</em></strong><div class="serial"><b>1986</b><div class="signs">●▲■◆</div><small>お客様控</small></div><p>●　→　▲　→　■　→　◆</p><small>交換後も、捨てずにお持ちください。</small></div>'}
function start(){view.innerHTML='<section class="poster"><small>第３回 弥生祭　｜　街歩き謎解き</small><h1>出店番号、<br><b>0番。</b></h1>'+ticket()+'<p>会場図にない店の、<br>引換券をもらった。</p></section><section class="intro"><h2>この券、どこで使えるんだろう。</h2><p>弥生祭で手渡された一枚の券。店名はなく、書いてあるのは「0番」だけ。裏には小さな文字で、店のウェブサイトが印刷されている。</p>'+link(state.last||'shop',state.started?'続きから遊ぶ':'券に書かれたサイトを開く')+'<p class="fine">自宅で試せる試作版です。実在の商店街を舞台にしたフィクションです。<br><a href="paper.html">紙のキットを印刷する</a> ／ <a href="poster.html">ポスターを見る</a></p></section>'}
function book(){view.innerHTML='<small>北坂戸　／　取扱店調査票</small><h2>引き換えの手がかりを探す</h2><p>六つの謎を解いてクロスワードを埋めよう。どこから始めても大丈夫。自宅では各問の「現地の手がかり」を開いてください。</p><div class="rows">'+clues.map(([t,l],i)=>'<a href="#q'+i+'"><b>0'+(i+1)+'</b><span>'+t+'<small>'+l+'</small></span><strong>'+(state[i]?'済':'→')+'</strong></a>').join('')+'</div>'+link('cross','盤面を見る　'+count()+' / 6')}
function question(i){
 const [title,place,q,scene,board,h1,h2,a,,,d]=clues[i];
 view.innerHTML='<a href="#book">‹ 調査票に戻る</a><section class="slip"><small>伝票 0'+(i+1)+'　／　'+place+'</small><h2>'+title+'</h2><details><summary>現地の手がかり</summary><p>'+scene+'</p></details><p>'+q+'</p><pre>'+board+'</pre><small>'+(d?'タテ ↓':'ヨコ →')+'　'+a.length+'文字</small></section>'+(state[i]?'<h3>記入済み　'+a+'</h3>'+link(count()===6?'cross':'q'+clues.findIndex((_,j)=>!state[j]),count()===6?'クロスワードを見る':'次の未解決の謎へ'):form+'<details><summary>ヒント</summary><p>'+h1+'</p><details><summary>もう少し詳しく</summary><p>'+h2+'</p><details><summary>答えを確認する</summary>'+a+'</details></details></details>');
 if(!state[i])field('答えをひらがなで記入',v=>{if(v!==a)return fail(v.length===a.length?'文字数は合っています。拾う順番を確認してください。':a.length+'文字で答えてください。');state[i]=true;save();render();modal('<h2>'+a+'</h2><p>盤面に書き込みました。残り'+(6-count())+'問です。</p>'+grid(i)+'<button class="cta" id="next">'+(count()===6?'盤面の印を調べる':'次の謎へ')+'</button>');$('#next').onclick=()=>{box.close();go(count()===6?'cross':'q'+clues.findIndex((_,j)=>!state[j]))}})
}
function grid(active=-1){
 let cells=Array.from({length:63},()=>({}));
 clues.forEach(([,p,q,s,b,h,j,a,x,y,d],i)=>Array.from(a).forEach((c,k)=>{let tile=cells[x+y*9+k*(d?9:1)];if(!k)tile.n=i+1;tile.on=true;if(state[i])tile.c=c;if(i===active)tile.hi=true}));
 return '<div class="grid">'+cells.map(({n,on,c,hi},i)=>'<span class="'+(on?'on':'')+(hi?' hi':'')+'"><i>'+(n||'')+'</i><em>'+(symbols[marks.indexOf(i)]||'')+'</em>'+(c||'')+'</span>').join('')+'</div>'
}
function cross(){view.innerHTML='<small>取扱店調査票　／　'+count()+' 枚記入済み</small><h2>四つの印</h2>'+grid()+(count()<6?'<p>解いた答えは自動で入ります。数字は伝票の番号です。</p>'+link('book','残りの謎を解く'):'<p>引換券の下にある四つの印。その順に盤面の文字を読み、店のサイトで検索してください。</p>'+link('card','手元の券を見る')+link('shop','店のサイトを開く'))}
function card(){view.innerHTML='<small>配布物　01 ／ 01</small><div class="turn">'+ticket()+'</div><button id="flip" class="outline">↻　券を半回転させる</button><p>券の裏面　／　<a href="#shop">0番のウェブサイト</a></p>'+(state.received&&!state.sent?'<a href="#terms">出店契約書を読む</a><details><summary>前のお客様のメモを読む</summary>時計塔のあとで街灯を見た。最後は曲がり角。屋根の真下を通ってから角を曲がるまでに、もう一か所だけ寄った。<br>時計塔 ●　街灯 ▲　屋根 ■　角 ◆</details>'+form+'<details><summary>引き継ぎのヒント</summary>券を半回転して、四つの数字とその隣の印を一つずつ対応させます。三角の向きは気にしなくて大丈夫です。<details><summary>順番を確かめる</summary>帰り道は、角、街灯、屋根、時計塔。◆、三角、■、● の順に数字を読んでください。<details><summary>答え</summary>9681</details></details></details>':state.sent?link('end','店番の記録'):link('cross','盤面を見る'));
 const turn=()=>$('.turn').classList.toggle('rev',flipped);turn();$('#flip').onclick=()=>{flipped=!flipped;turn()};
 if(state.received&&!state.sent)field('引き継ぎ番号（数字4桁）',v=>{if(v!=='9681')return fail(v==='9861'?'店番の側から読めています。前の方が回った順番を逆にたどって、対応する数字を並べ替えましょう。':'契約書と前の方のメモを確認してください。');state.staff=true;save();go('staff')})
}
function shop(){
 view.innerHTML='<section class="store">'+awning+'<small>北坂戸　｜　零番商店</small><h2>本日の営業案内</h2><p class="label">'+(state.sent?'引き継ぎ済み':state.received?'在庫なし':'在庫　残り一点')+'</p><dl><dt>商品</dt><dd>北坂戸の寄り道　一回分</dd><dt>価格</dt><dd>無料・引換券が必要です</dd><dt>店番</dt><dd>'+(state.sent?'本日の担当者':state.received?'募集中':'記載なし')+'</dd></dl><p>ご来店ありがとうございます。お客様のために、一つだけお預かりしている寄り道があります。</p><details><summary>お客様の声　2件</summary><p>「お店を探して二周しました。まさか、ずっと手に持ってたなんて。」</p><p>「曲がり角を曲がる前に、少しだけ立ち止まってみました。いつもの帰り道なのに、初めて見る景色でした。」</p></details><details><summary>古いお知らせ　営業場所の変更</summary><p>以前は、店のカウンターを挟んで向かい合い、次のお客様に散歩道を紹介していました。今は引換券がカウンターの代わりです。店が見つからない方は、券の四つの印を調べてください。</p></details>'+form+'</section>'+(state.received?link(state.sent?'end':'receipt','引換記録を確認'):state.found?link('stock','保管票を開く'):link('book','引換券の使い方を調べる'));
 field('サイト内検索',v=>{
 if(['とりおき','取り置き','取置','取置き'].includes(v)){if(count()<6)return fail('調査票に未記入の欄があります。六つの答えをそろえてから照会してください。');state.found=true;save();go('stock')}
 else if(/店番|みせばん|交代/.test(v))modal('<h2>店番の心得</h2><p>カウンターの向かい側から券を読み、前のお客様の道順を逆にたどります。</p>')
 else if(/寄り道|よりみち|商品/.test(v))modal('<h2>本日の商品</h2><p>誰かが選んだ、ちょっと立ち止まってほしい場所。お一人様、一か所限り。</p>')
 else fail('該当する商品はありません。調査票の印から読める言葉を検索してください。')});
 $('#submit button').textContent='検索';$('#submit input').placeholder='商品名・キーワード';
}
function stock(){
 if(venue&&!state.checked){
    view.innerHTML='<small>零番商店　／　現地照合</small><h2>店先の掲示を確認</h2><p>ゲーム受付で案内された「零番商店」の掲示で、今日の確認番号を調べてください。一般のお店への問い合わせは不要です。</p>'+form;
    field('確認番号',async v=>{
     const data=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v));
     if(Array.from(new Uint8Array(data),b=>b.toString(16).padStart(2,'0')).join('')!=='3683a4ebfbee32d044e06712fb488b0a44b09fe9876c042c12d2c3e459b1e67f')return fail('掲示の数字をもう一度確かめてください。');
     state.checked=true;save();render()
    });return
 }
 if(venue&&state.previous==null){
  view.innerHTML='<h2>前の方から、あなたへ</h2><p>ゲーム専用の箱から、いちばん上のカードを一枚取ってください。どの寄り道が書かれていましたか？</p>'+spots.map(([t],i)=>'<button class="outline" data-i="'+i+'">'+t+'</button>').join('')+'<button id="backup" class="outline">箱が空だった</button>';
  document.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{state.previous=Number(b.dataset.i);save();render()});
  $('#backup').onclick=()=>{state.previous=1;save();render()};return
 }
 view.innerHTML='<small>サイト内検索 ／ 1件</small><h2>お取り置き品の照会</h2><p>同じ番号の券が四枚あります。あなたの品物を預けた人の足取りを、店の記録と照合してください。</p><section class="slip"><small>前のお客様が残したメモ</small><p>「時計塔のあとで街灯を見た。最後は曲がり角。屋根の真下を通ってから角を曲がるまでに、もう一か所だけ寄った。」</p><pre>時計塔　●　　　街灯　▲\n屋根　　■　　　角　　◆</pre></section><p>預けた人が回った順に、印を四つ押してください。</p><div id="seq" aria-live="polite">＿ ＿ ＿ ＿</div><div class="keys">'+symbols.map(x=>'<button>'+x+'</button>').join('')+'</div><button class="outline" id="undo">一つ戻す</button><p id="error" role="status"></p><details><summary>ヒント</summary><p>最後の角から逆算すると、屋根は二番目です。四か所に一度ずつ寄っています。</p></details>';
 let arr=[];const draw=()=>{$('#seq').textContent=arr.join(' ')+ ' ＿'.repeat(4-arr.length);document.querySelectorAll('.keys button').forEach(b=>b.disabled=arr.includes(b.textContent))};
 $('#undo').onclick=()=>{arr.pop();fail('');draw()};
 document.querySelectorAll('.keys button').forEach(b=>b.onclick=()=>{arr.push(b.textContent);draw();if(arr.length===4){
 if(arr.join('')!=='●■▲◆')return fail('預かり票の順番と違います。屋根と角の間に何か所ありますか？');
 state.received=true;save();go('receipt')
 }})
}
function receipt(){
 const id=state.previous??1;
 view.innerHTML='<section class="slip receipt"><small>零番商店　／　引換番号 1986</small><h2>お引き換え完了</h2><p class="stamp">受取済</p><h3>本日の寄り道　「'+spots[id][0]+'」</h3><p>'+spots[id][1]+'</p><hr>合計　　1点　　　　　　　¥0<hr><p>ご来店ありがとうございました。</p><small>次のお客様の分　　0点<br>引き継ぎ欄　　　　未記入</small></section><p>店のサイトに、新しい書き込みがあります。</p><details><summary>次のお客様からの問い合わせ</summary><p>「私も券を持ってるんですが、品切れって出ます。今日はもう終わりですか？」</p><p>添付資料　<a href="#terms">出店契約書の写し</a></p></details>'+link('card','引換券を見直す')+link('shop','店に戻る')
}
function terms(){view.innerHTML='<section class="slip"><small>零番商店　／　営業規約 第０条</small><h2>店番の交代について</h2><p>この店には、決まった店主を置かない。ひとつ寄り道を受け取ったお客様が、次のひとりのために店を開く。</p><p>お客様と店番は、一枚の券を向かい合って読む。券を店番の側から見ると、四つの数字がそれぞれ印と対になっている。前のお客様が歩いた道を逆にたどり、通った場所の印に対応する数字を順に読むこと。それが引き継ぎ番号となる。</p><p>最後のお客様が引き継いだ分は、次にここを通る人へ。</p></section>'+link('card','手元の券を確認')}
function staff(){view.innerHTML='<small>引き継ぎ番号 9681　／　初回の引き継ぎ</small><h2>次のひとりに、どこを勧めますか。</h2><p>あなたが選んだ寄り道が、次の一品になります。店先に残す一枚を選んでください。</p>'+spots.map(([t,s],i)=>'<button class="choice" data-i="'+i+'"><b>'+t+'</b>'+s+'</button>').join('')+'<p class="fine">試作版ではこのブラウザーに保存します。次の人が同じ端末で遊ぶと、あなたが選んだ一枚を受け取ります。</p>';
 document.querySelectorAll('.choice').forEach(b=>b.onclick=()=>{state.sent=true;state.pick=Number(b.dataset.i);save();go('end')})}
function end(){view.innerHTML='<section class="store open">'+awning+'<small>第３回 弥生祭　／　出店番号 0</small><h2>本日、開店しました。</h2><p>「あ、在庫が一つ増えました。ありがとうございます！」</p><p>店の名前を探していたあなたが、今は誰かを迎える側にいる。</p><p>会場図に載っていなかったのも当然だ。この店は、誰かが次のひとりに寄り道を選ぶたびに、その人のいる場所に開く。</p><hr><small>本日の店番　あなた</small><h3>取扱商品　'+spots[state.pick][0]+'</h3><p>在庫　1点　／　次のお客様のために取り置き中</p></section><button class="cta" id="handoff">次の人に引き継ぐ</button><p class="fine">今の進行を消し、選んだ寄り道だけを残して最初に戻ります。</p>';
 $('#handoff').onclick=()=>{if(confirm('選んだ寄り道を残して、次の人のために最初に戻りますか？')){state={previous:state.pick};save();flipped=false;go('top')}}}
function render(){
 let hash=location.hash.slice(1)||'top';
 const allowed={stock:state.found,receipt:state.received,terms:state.received,staff:state.staff,end:state.sent};
 if(Object.hasOwn(allowed,hash)&&!allowed[hash])hash='shop';
 if(hash==='stock'&&state.received)hash='receipt';
 if(hash==='staff'&&state.sent)hash='end';
 $('nav').hidden=hash==='top';if(hash!=='top'){state.started=true;state.last=hash;save()}
 if(box.open)box.close();
 const pages={top:start,book,cross,shop,card,stock,receipt,terms,staff,end};
 if(/^q[0-5]$/.test(hash))question(+hash[1]);else if(Object.hasOwn(pages,hash))pages[hash]();else {go('top');return}
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('here',a.hash==='#'+(/^q/.test(hash)?'book':hash)));
 if(venue&&hash==='top')$('.intro .fine').textContent='会場版 ／ 店先の掲示にある確認番号が必要です。';
 if(venue&&hash==='end'&&state.sent)view.querySelector('h3').textContent='箱に入れるカード　'+spots[state.pick][0];
 if(venue&&hash==='staff')$('.fine').textContent='選んだ寄り道と同じ名前の紙のカードを、次の方のためにゲーム専用の箱へ入れてください。';
 if(venue&&hash==='end'){$('#handoff').remove();$('.fine').textContent='ゲーム専用の箱にカードを残したら終了です。ご参加ありがとうございました。'}
 window.scrollTo(0,0)
}
if(view) $('#help').onclick=()=>{modal('<h2>遊び方</h2><p>引換券の店で、取り置いてある商品を受け取りましょう。まず「調査票」の六問を解き、盤面に現れる言葉を店のサイトで検索します。最後まで券を捨てないでください。</p><p>自宅では「現地の手がかり」を開いてください。記号と伝票はゲーム用です。実際の店舗への問い合わせ、住宅・車道・駐車場への立ち入りやシャッターの操作は不要です。歩きながらの操作はお控えください。</p><a href="paper.html">印刷用キット</a><button class="outline" id="reset">進行を消してやり直す</button>');$('#reset').onclick=()=>{if(confirm('0番の記録だけを消しますか？')){state={};flipped=false;save();box.close();go('top')}}};
if(view){window.onhashchange=render;render()}


