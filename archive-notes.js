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
    intro:"澪「先輩のノートに「雨だれ」ってあるよ。目録で探してみて」",
    initialQuery:"雨だれ",
    provenance:"作中資料　弥生祭の放送係",
    recovery:[
      "澪「最初の棚札は『雨だれ』。目録の検索欄に入れてみて」",
      "澪「録音控えの下に、何の材料票へ挟んだか書いてあるね。その品名『紙風車』を調べよう」",
      "澪「材料票の『しまい先』を見て。ラベルどおり『空の封筒』で引けるはず」"
    ],
    notes:[
      {
        id:"rain",keyword:"雨だれ",searchTerms:["雨だれ","雨垂れ","あまだれ","アマダレ"],
        title:"雨だれの録音控え",date:"第1回の準備中",medium:"罫入りの採音票",
        html:sheet("採音票　雨だれ", "#f0eddd",
          fields([["天気","小雨のち曇り"],["聞いた音","庇の先から洗面器へ。初めは高く、たまると低い。"],["採否","三つめの滴まで使う。"]])
          +hand("余白に小さい字。<br>「カセットが回り出すと、今の音入ったかなって、ついマイクの方を見ちゃう。遠くからでも録音中と分かる印がほしい。」")
          +fields([["添付先","当番で作ること。作り方は『紙風車』の材料票へ。"]])),
        receipt:"澪「洗面器の音まで試してたんだ。これ、祭りの準備をしてなかったら、立ち止まって聴かないよね」"
      },
      {
        id:"pinwheel",keyword:"紙風車",searchTerms:["紙風車","紙かざぐるま","かみかざぐるま","紙の風車","風車","かざぐるま"],
        title:"紙風車の材料票",date:"第1回の準備中",medium:"方眼紙の工作メモ",
        html:sheet("工作当番控　紙風車", "#e6eee2",
          fields([["端材","赤い折り紙一枚、竹ひご一本、丸めた消しゴム。"],["訂正","風がやむと止まる。録音中の合図には使えず。"]])
          +hand("当番の一年生がひと吹き。そのあと「まわった！」と大きな声。きょう録ったのは、その声だけ。")
          +fields([["しまい先","羽根を抜いて平らにした。ラベル『空の封筒』に戻す。"]])),
        receipt:"澪「先輩たち、こういう録音も消さずに取っておいたんだね」"
      },
      {
        id:"envelope",keyword:"空の封筒",searchTerms:["空の封筒","からのふうとう","空のふうとう","からの封筒","空封筒"],
        title:"空の封筒の内側",date:"第2回の片付け後",medium:"開いて保存したクラフト封筒",
        html:sheet("空の封筒", "#f0dec1",
          '<p style="color:'+muted+';font:.85rem/1.7 system-ui,sans-serif;margin:0">表の端に、四枚羽根の折り目。鉛筆書きは封を開くと読める向き。</p>'
          +hand("放送係の人へ。<br><br>羽根は窓辺に置いといた。今度はちゃんと回ります。<br>あの時の「まわった！」も、テープに残してあります。初めてマイクを持った子の声が、いちばん近くで聴こえる。<br><br>最後に十秒ほど余白があります。今日のあなたが残したい音をひとつ、どうぞ。<br><br>第2回の放送係より")),
        receipt:"澪「開場したときの、みんなの声がいいな。十秒なら、私にも録れる。ありがとう」"
      }
    ]
  };
})();
