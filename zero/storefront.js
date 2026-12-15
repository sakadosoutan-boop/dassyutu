/* Store pages share a catalogue with the site search. */
const goods = [
 ['時計塔と青い空','とけいとう 時計 時計台 駅 西口 デッキ','待ち合わせのとき、つい何度も見上げてしまう時計。文字盤の白がいちばん映える、晴れた日の一枚です。'],
 ['商店街の曲がり角','まがりかど 角 自転車 団地 路地','角を曲がると、もう一つの通りが見えてきます。手前のお店には、自転車を一台描き込みました。'],
 ['赤いひさし','あかい あかいひさし 庇 軒先 屋根','通りに長くのびるひさしを、少し下から見上げた絵です。日の当たる赤と、窓に落ちる濃い影を二色のインクで表しました。']
];
const directory=[
 ...goods.map(([title,tags,desc],i)=>['print'+i,title,'寄り道の絵札',tags+' よりみち 商品 えふだ 絵はがき 絵葉書 ポストカード 0'+(i+1),desc]),
 ['guide','引換券をお持ちの方へ','ご利用案内','ひきかえ チケット 使い方 受け取り 注文 番号 調査票 1986 交換 方法','券の下にある四つの印をご確認ください。引き換えには、印に対応する四文字が必要です。'],
 ['festival','第3回弥生祭での営業について','お知らせ','営業時間 場所 開店 閉店 出店 店舗 営業時間 アクセス 住所 祭り やよいさい','弥生祭の開催中、引換券をお持ちの方に「北坂戸の寄り道」を一枚ずつお渡しします。'],
 ['counter','店頭でのお渡し方法が変わりました','お知らせ','カウンター 変更 旧店舗 移転','これまで店頭のカウンターでお渡ししていた寄り道を、引換券で受け取れるようになりました。'],
 ['about','零番商店について','店のこと','れいばん ぜろばん 0番 ０番 北坂戸 由来','北坂戸団地商店街の風景を、小さな絵札にしてお届けしています。'],
 ['voices','お客様からのお便り','読みもの','口コミ レビュー お客様の声 感想','お帰りのあと、店に届いたお便りを二通ご紹介します。']
];
function storePage(route){
 const id=route.split('/')[1]||'home';
 const target=state.received?(state.sent?'end':'receipt'):state.found?'stock':count()===6?'cross':'book';
 const action=state.sent?'店番の記録を見る':state.received?'引換記録を見る':state.found?'保管票を開く':count()===6?'四つの印を確認する':'調査票を開く';
 const icon='<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15l7 7"/></svg>';
 const logo='<a class="wordmark" href="#shop"><svg viewBox="0 0 56 56" width="52" height="52" aria-hidden="true"><g fill="none" stroke="currentColor"><circle cx="28" cy="28" r="25" stroke-width="3"/><path d="M10 25h36M14 21h28M18 17h20M21 28v12h14V28" stroke-width="3"/><path d="M14 27q0 7 7 2 3 5 7 0 4 5 7 0 7 5 7-2M28 30v11" stroke-width="2.5"/></g></svg><span>零番商店<small>北坂戸団地商店街</small></span></a>';
 const tabs=[['home','ホーム'],['goods','絵札一覧'],['about','店のこと'],['news','お知らせ'],['guide','ご利用案内']];
 const row=([slug,title,cat])=>'<a class="item" href="#shop/'+slug+'"><small>'+cat+'</small><span>'+title+'</span><i>›</i></a>';
 const photo=i=>'<span role="img" aria-label="'+goods[i][0]+'の絵札" class="print print'+i+'"></span>';
 const list='<div class="shelf">'+goods.map(([name],i)=>'<a href="#shop/print'+i+'">'+photo(i)+'<small>北坂戸の寄り道　0'+(i+1)+'</small><b>'+name+'</b></a>').join('')+'</div>';
 const news=directory.slice(4,6).map(row).join('');
 const entry='<a class="coupon cta" href="#'+target+'"><svg viewBox="0 0 44 32" fill="none" stroke="currentColor" stroke-width="1.7" width="40" aria-hidden="true"><path d="M2 3h40v8a5 5 0 0 0 0 10v8H2v-8a5 5 0 0 0 0-10Z"/><path stroke-dasharray="3" d="M30 3v26"/><circle cx="16" cy="16" r="6"/></svg><span>引換券をお持ちの方へ<small>'+action+'</small></span><i>→</i></a>';
 const guide='<p>絵札は一枚ずつ、受け取る方が決まっています。絵柄は受け取るときのお楽しみです。</p><ol><li>調査票の六問に答えてクロスワードを埋めます。</li><li>引換券にある印を左から順に見て、同じ印のマスから一文字ずつ拾ってください。</li><li>このページ上部の検索欄に、四文字を続けて入力してください。</li></ol>'+entry;
 let content='';
 if(id==='home')content='<a href="#shop/goods" class="cover"><img src="counter.webp" alt="木のカウンターに並ぶ、時計塔と商店街の絵札" fetchpriority="high"><div><small>弥生祭 限定頒布</small><h1>北坂戸の<br>寄り道。</h1><span>三つの絵柄を見る　→</span></div></a><div class="wrap"><div class="lead">'+entry+'<a href="#shop/festival">第3回弥生祭での営業について　›</a></div><h2>寄り道の絵札</h2>'+list+'<h2>お知らせ</h2>'+news+row(directory[7])+'</div>';
 else if(id==='find')content='<div class="wrap inner"><h1>検索結果</h1><div id="matches"></div></div>';
 else{
  const item=directory.find(a=>a[0]===id);
  const heading=item?item[1]:id==='goods'?'寄り道の絵札':'お知らせ';
  let body='';
  if(id==='goods')body='<p>商店街で、ひと息つきたい場所を三つ選びました。絵札の裏には、その場所を選んだ人からの短いお便りが添えてあります。</p>'+list+entry;
  else if(!item)body=news+row(directory[7]);
  else if(id.startsWith('print')){
    let i=directory.indexOf(item);
    body='<div class="product">'+photo(i)+'<div><small>北坂戸の寄り道　0'+(i+1)+'</small><p>'+item[4]+'</p><dl><dt>頒布</dt><dd>弥生祭限定</dd><dt>価格</dt><dd>無料（要引換券）</dd><dt>枚数</dt><dd>お一人様一枚</dd></dl><a href="#shop/guide">引き換え方法を確認する　›</a></div></div>'+entry+list;
  }else{
    body='<p>'+item[4]+'</p>'+({
      guide,festival:'<p>お渡しは弥生祭の開催時間内です。決まった売り場はありません。会場で受け取った券をお手元にご用意ください。</p>'+entry,
      counter:'<p>以前は、カウンターの向こうに座った店番が、お客様の券をそのまま、手前から読んでいました。番号が合わないときは、座る位置を思い出してください。</p><a href="#shop/guide">ご利用案内　›</a>',
      about:'<img src="counter.webp" alt="零番商店の絵札"><p>買い物を終えて、駅まであと少し。そんなときに「今日はこっちから帰ってみようかな」と思えるような、ほんの短い散歩道を集める店です。</p><p>店の名前に付けた「零」は、地図に載せる番地がないから。営業する場所は、その日のお客様次第です。</p>'+row(directory[7]),
      voices:'<blockquote>店を探して商店街を二周しました。まさか、ずっと手に持っていたなんて。<small>初めてのお客様</small></blockquote><blockquote>角を曲がる手前で少し立ち止まってみました。いつもの帰り道に、あんなに長く日が差すんですね。<small>「曲がり角」を受け取った方</small></blockquote>'+list
    })[id]
  }
  content='<div class="wrap inner"><a href="#shop">ホーム</a>　›　'+(item?item[2]:heading)+'<h1>'+heading+'</h1>'+body+'</div>'
 }
 view.innerHTML='<div class="ribbon">第3回 弥生祭　｜　'+(state.sent?'次のお客様の分をお預かりしています':state.received?'ただいま品切れです':'引換券をお持ちの方に限り、お一人様一枚')+'</div><div class="mast">'+logo+'<form id="submit" role="search"><input type="search" required maxlength="48" aria-label="サイト内検索" placeholder="商品・お知らせを検索" autocomplete="off" enterkeyhint="search"><button aria-label="検索">'+icon+'</button></form></div><div class="tabs">'+tabs.map(([k,n])=>'<a '+(id===k?'aria-current="page"':'')+' href="#shop'+(k==='home'?'':'/'+k)+'">'+n+'</a>').join('')+'</div>'+content+'<footer>'+logo+'<a href="#shop/guide">ご利用案内</a><a href="#top">作品トップ</a><button id="shopHelp">遊び方</button><small>『出店番号、0番。』の作中店舗です。絵札や店の写真はイメージです。</small></footer>';
 $('#shopHelp').onclick=()=>$('#help').click();
 const input=$('#submit input');
 $('#submit').onsubmit=e=>{
   e.preventDefault();let v=clean(input.value);if(!v)return input.focus();
   if(['とりおき','取り置き','取置','取置き'].includes(v)&&count()===6){state.found=true;save();go('stock');return}
   const dest='shop/find/'+encodeURIComponent(input.value.trim());
   go(dest);
 };
 if(id==='find'){
   let query='';try{query=decodeURIComponent(route.slice(10)).slice(0,48)}catch{}
   input.value=query;
   const v=clean(query), listBox=$('#matches');
   const hits=directory.filter(item=>v&&query.trim().split(/\s+/).every(term=>clean(item.slice(1).join(' ')).includes(clean(term))));
   const label=document.createElement('p');label.textContent='「'+query+'」の検索結果　'+hits.length+'件';
   if(['とりおき','取り置き','取置','取置き'].includes(v))listBox.innerHTML='<p>調査票に未記入の欄があります。六つの答えをそろえてください。</p>'+entry;
   else if(/店番|みせばん|交代/.test(v))listBox.innerHTML='<h2>店番の心得</h2><p>カウンターの向かい側から券を読み、前のお客様の道順を逆にたどります。</p>'+row(directory[5]);
   else {listBox.innerHTML=hits.length?hits.map(row).join(''):'<p>該当する記事がありません。短い言葉でお試しください。</p>'+row(directory[3]);listBox.prepend(label)}
 }
}
