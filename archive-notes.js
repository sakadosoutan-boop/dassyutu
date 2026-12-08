(() => {
  "use strict";

  const ink = "#263c3b";
  const muted = "#4c5b51";
  const ruled = "#9b9b83";

  function sheet(heading, stock, body) {
    return '<article lang="ja" style="max-width:38rem;margin:0 auto;padding:clamp(15px,5vw,30px);background:'+stock+';color:'+ink+';border:1px solid '+ruled+';box-shadow:inset 4px 0 #0000000d;text-align:left;line-height:1.85;font:normal 1rem/1.85 Georgia,YuMincho,serif;overflow-wrap:anywhere;">'
      + '<h3 style="font:700 1.25rem/1.5 Georgia,YuMincho,serif;color:'+ink+';letter-spacing:.04em;margin:0 0 14px;padding-bottom:7px;border-bottom:2px solid '+ink+'">'+heading+'</h3>'+body+'</article>';
  }
  function fields(rows) {
    return '<dl style="margin:0">'+rows.map(([name,value])=>'<div style="display:grid;grid-template-columns:4.8em minmax(0,1fr);gap:.35em;border-bottom:1px dotted '+ruled+';padding:4px 0"><dt style="font:600 .82rem/2 system-ui,sans-serif;color:'+muted+'">'+name+'</dt><dd style="margin:0;color:'+ink+'">'+value+'</dd></div>').join("")+'</dl>';
  }
  function hand(text) {
    return '<p style="margin:1em 0 0;color:#204853;border-left:2px solid #657e86;padding-left:.7em;font-family:YuMincho,Georgia,serif">'+text+'</p>';
  }

  window.ARCHIVE_NOTES = {
    intro:"澪「母は棚札の見出しを、その日に耳にしたものから取ってた。春の束で覚えてるのは『雨だれ』。台帳に打ってみて」",
    initialQuery:"雨だれ",
    provenance:"作中資料　春待ち放送室・音の記録係",
    recovery:[
      "澪「最初の棚札は『雨だれ』。この三文字で台帳を引いてみて」",
      "澪「録音控えの下に、何の材料票へ挟んだか書いてあるね。その品名『紙風車』を調べよう」",
      "澪「材料票の『しまい先』を見て。ラベルどおり『空の封筒』で引けるはず」"
    ],
    notes:[
      {
        id:"rain",keyword:"雨だれ",searchTerms:["雨だれ","雨垂れ","あまだれ","アマダレ"],
        title:"雨だれの録音控え",date:"三月・小雨の日",medium:"罫入りの採音票",
        html:sheet("採音票　雨だれ", "#f0eddd",
          fields([["天気","小雨のち曇り"],["聞いた音","庇の先から洗面器へ。初めは高く、たまると低い。"],["採否","三つめの滴まで使う。"]])
          +hand("余白に小さい字。<br>「お母さんがマイクをかまえると、おしゃべりしてた人まで息を止める。まわってるときだけ、ひと目でわかる道具がほしい。」")
          +fields([["添付先","当番で作ること。作り方は『紙風車』の材料票へ。"]])),
        receipt:"澪「この丸い字、私のだ。洗面器も覚えてる。録り終わると二人で水を植木にあげた」"
      },
      {
        id:"pinwheel",keyword:"紙風車",searchTerms:["紙風車","紙かざぐるま","かみかざぐるま","紙の風車","風車","かざぐるま"],
        title:"紙風車の材料票",date:"三月・次の当番日",medium:"方眼紙の工作メモ",
        html:sheet("工作当番控　紙風車", "#e6eee2",
          fields([["端材","赤い折り紙一枚、竹ひご一本、丸めた消しゴム。"],["訂正","風がやむと止まる。録音中の合図には使えず。"]])
          +hand("試しに澪がひと吹き。そのあと「まわった！」と大きな声。きょう録ったのは、その声だけ。")
          +fields([["しまい先","羽根を抜いて平らにした。ラベル『空の封筒』に戻す。"]])),
        receipt:"澪「失敗作だったんだ、あれ。私、放送室でちゃんと声を出してたんだね」"
      },
      {
        id:"envelope",keyword:"空の封筒",searchTerms:["空の封筒","からのふうとう","空のふうとう","からの封筒","空封筒"],
        title:"空の封筒の内側",date:"三月・引き継ぎの朝",medium:"開いて保存したクラフト封筒",
        html:sheet("空の封筒", "#f0dec1",
          '<p style="color:'+muted+';font:.85rem/1.7 system-ui,sans-serif;margin:0">表の端に、四枚羽根の折り目。鉛筆書きは封を開くと読める向き。</p>'
          +hand("澪へ。<br><br>羽根は窓辺へ。よく回ります。<br>あの日の声、何度も巻き戻したから、そこだけテープが伸びてしまった。低くなった「まわった！」も、あなたの声です。<br><br>録音の終わりに、十秒ほど余白を取ってあります。鍵を持っている人が、その日いちばん残したい音をひとつ。<br><br>母より　追伸、今度は先にマイクを渡します。")),
        receipt:"澪「返事を録ってもいい十秒だったんだ。……見つけてくれて、ありがとう。もう一度だけ、あの風車を作ろうかな」"
      }
    ]
  };
})();
