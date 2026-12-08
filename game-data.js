(() => {
  "use strict";

  // All diagrams are illustrations of the fictional recordings. No field measurements are depicted.
  const ink = "#172b32";
  const teal = "#197269";
  const orange = "#ad492c";
  const paper = "#f3efdf";
  const label = (x,y,value,size=19,color=ink,anchor="middle",weight=650) =>
    '<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" fill="'+color+'" font-size="'+size+'" font-weight="'+weight+'">'+value+'</text>';
  function card(height, title, description, content) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 '+height+'" role="img" aria-label="'+description+'" style="display:block;width:100%;height:auto;background:'+paper+';border-radius:5px;font-family:system-ui,sans-serif"><title>'+title+'</title><desc>'+description+'</desc>'+content+'</svg>';
  }
  const rule = (x1,y1,x2,y2,color,width=2) =>
    '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+color+'" stroke-width="'+width+'"/>';

  const letters = [
    ["▶","こ","あ","す","と","■"],
    ["ふ","も","ま","え","つ","れ"],
    ["う","ゆ","し","ら","お","か"]
  ];
  const tileX = c => 40+64*c;
  const tileY = r => 62+58*r;
  let paving = label(19,22,"録音面の拓本　／　針跡 A",14,ink,"start");
  for (let r=0;r<3;r++) for (let c=0;c<6;c++) {
    paving += '<rect x="'+(tileX(c)-26)+'" y="'+(tileY(r)-24)+'" width="52" height="48" rx="3" fill="#e5decb"/>';
  }
  paving += '<path d="M40 62 H168 V178 H296 V62 H360" fill="none" stroke="'+teal+'" stroke-width="32" stroke-linejoin="round" stroke-linecap="round"/>';
  for (let r=0;r<3;r++) for (let c=0;c<6;c++) {
    const onPath = (r===0 && (c<=2||c>=4)) || c===2 || c===4 || (r===2 && c===3);
    paving += label(tileX(c),tileY(r)+8,letters[r][c],23,onPath?"#fff":ink);
  }
  const pavingCard = card(218,"敷石の針跡","六列三行の拓本。上段は左から再生印、こ、あ、す、と、停止印。中段はふ、も、ま、え、つ、れ。下段はう、ゆ、し、ら、お、か。線は再生印から右に二ます、下に二ます、右に二ます、上に二ます、右に一ますで止まる。",paving);

  // Faces of two tape strips as seen from opposite sides of the archive sheet.
  const outside = ["○","△","□","△","○","□"];
  const inside = ["□","△","△","□","○","○"];
  const windows = ["ひ","よ","と","い","め","き"];
  let eaves = label(18,23,"表から採った紙片",15,ink,"start");
  const wave = '<path d="M20 39 H380 V55 Q365 77 350 55 Q335 77 320 55 Q305 77 290 55 Q275 77 260 55 Q245 77 230 55 Q215 77 200 55 Q185 77 170 55 Q155 77 140 55 Q125 77 110 55 Q95 77 80 55 Q65 77 50 55 Q35 77 20 55Z" fill="'+orange+'"/>';
  eaves += wave;
  for (let i=0;i<6;i++) {
    const x=50+60*i;
    eaves += label(x,96,outside[i],24) + label(x,128,windows[i],25,teal);
  }
  eaves += label(27,158,"★",18,orange) + label(374,158,"●",15,ink)
    + rule(20,172,380,172,"#b9af97")
    + label(18,195,"裏から採った紙片",15,ink,"start");
  for (let i=0;i<6;i++) eaves += label(50+60*i,233,inside[i],24);
  eaves += label(27,260,"●",15,ink) + label(374,260,"★",18,orange);
  const eavesCard = card(278,"庇の二枚刷り","表の紙片は左端が星で右端が黒丸。記号は左から丸、三角、四角、三角、丸、四角。対応する文字は、ひ、よ、と、い、め、き。裏の紙片は左端が黒丸で右端が星。記号は左から四角、三角、三角、四角、丸、丸。",eaves);

  // Printed clock faces only show minute hands, as explained on the evidence card.
  function dial(cx,cy,minute) {
    let s='<circle cx="'+cx+'" cy="'+cy+'" r="44" fill="#e8e1ce" stroke="'+ink+'" stroke-width="2"/>';
    [[0,-29,"00"],[29,0,"15"],[0,29,"30"],[-29,0,"45"]].forEach(([dx,dy,t])=>{s+=label(cx+dx,cy+dy+4,t,11);});
    const angle=minute*Math.PI/30;
    s+=rule(cx,cy,cx+Math.sin(angle)*32,cy-Math.cos(angle)*32,orange,4);
    return s+'<circle cx="'+cx+'" cy="'+cy+'" r="4" fill="'+ink+'"/>';
  }
  let clock = label(18,24,"時計係の録音日誌　／　長針",15,ink,"start");
  const slots = [{x:69,m:15,sec:"15 分"},{x:200,m:45,sec:"30 分"},{x:331,m:15,sec:"45 分"}];
  slots.forEach(({x,m,sec},i)=>{
    clock += label(x,52,["一 本 目","二 本 目","三 本 目"][i],14,teal)
      +dial(x,109,m)+label(x,184,sec,20)+label(x,204,"収録した長さ",12);
  });
  clock += rule(17,222,383,222,"#b9af97")+label(17,247,"録り始めの長針と音節",14,ink,"start");
  ["00＝ま","15＝た","30＝ね","45＝ゆ"].forEach((v,i)=>{clock+=label(57+95*i,282,v,18,teal);});
  const clockCard = card(303,"三本の終点","停止時の長針は一本目が15分、二本目が45分、三本目が15分。収録した長さは順に15分、30分、45分。録り始めの長針の対応表は00分がま、15分がた、30分がね、45分がゆ。",clock);

  const tapes = [
    ["A","▶","お　か","戸鈴"],
    ["B","針音","な　さ　い","■"],
    ["C","針音","り　え","戸鈴"]
  ];
  let splice = label(18,24,"保管順 A → B → C　／　音帯の写し",14,ink,"start");
  tapes.forEach(([id,left,syllables,right],i)=>{
    const y=48+65*i;
    splice+='<rect x="14" y="'+y+'" width="372" height="48" rx="5" fill="#e6deca"/>';
    splice+=label(31,y+30,id,15,ink)+label(78,y+31,left,17,teal)
      +rule(108,y+12,108,y+36,"#aeaa97")+label(197,y+32,syllables,22,ink)
      +rule(282,y+12,282,y+36,"#aeaa97")+label(332,y+31,right,17,teal);
  });
  const metaCard = card(247,"三本の復元音帯","音帯Aは左から再生印、お、か、戸鈴。音帯Bは針音、な、さ、い、停止印。音帯Cは針音、り、え、戸鈴。",splice);

  window.GAME_DATA = {
    title:"春待ち通信",
    intro:[
      "こちら、春待ち通信。北坂戸駅西口の音を集めた、小さな放送室です。……聞こえていますか？　記録係の澪です。",
      "春の便りを再生したら、最後のひと言だけ抜けていました。三本の音帯をつなぎ直す間、受信機の向こうにいてくれますか。"
    ],
    chapters:[
      {
        id:"paving",title:"曲がり角に残る音",kicker:"音帯 A",location:"駅前広場の敷石",
        brief:"一枚目は、広場の敷石を写した拓本。帯の上に点々と文字がある。「まっすぐなところは風ばかり。向きの変わるところだけ音が残る」と、余白に鉛筆で書いてある。",
        figure:pavingCard,caption:"▶で針を下ろし、■で上げる。ゲーム用に作られた音の拓本。",
        prompt:"針跡の曲がり角に残った四文字は？",placeholder:"ひらがな四文字",
        answers:["あしおと","足音"],hints:["▶から■まで、太い帯の真ん中を指でなぞってみよう。","最初の曲がり角は「あ」。次に下へ進み、右へ向きが変わる敷石を読む。","曲がり角は「あ」「し」「お」「と」の順。「あしおと」と送ろう。"],
        chat:[
          {question:"この足跡、誰のもの？",reply:"私と母の……って言いたいけれど、音だけじゃ分からないね。でも一人が止まると、もう一人も止まる。そこが好き。",followups:[{question:"二人で何を待っていたの？",reply:"母は駅から帰ってくる人を録ってた。私は買い物袋を持つ係。あの頃はマイクより、袋の底のいちごが大事だった。"}]},
          {question:"拓本は実際の配石と同じ？",reply:"文字と針跡は放送室で描き足したよ。広場で文字を探さなくても、送った一枚を指でたどれば全部読める。"}
        ],
        success:"ざっ、ざっ。二人分の靴音。最後に、戸の鈴がちりんと鳴った。澪が一つ目のリールに「入口」と書いた。",
        fragment:"A　▶ ｜ お・か ｜ 戸鈴"
      },
      {
        id:"eaves",title:"庇の表と裏",kicker:"音帯 B",location:"商店街の赤い庇",
        brief:"赤い庇の波形を刷った紙が二枚。録音係と受信係が、向かい合って写したものらしい。「星には星、黒丸には黒丸。二人の記号が一致した窓だけ、表の文字を星から拾う」。",
        figure:eavesCard,caption:"二枚の端にある★と●は位置合わせの印。紙片は画面のままで照合できる。",
        prompt:"二人とも同じ形を見た窓に、どんな四文字が残る？",placeholder:"ひらがな四文字",
        answers:["ひといき","一息","ひと息"],hints:["表の星は左、裏の星は右。同じ星から数えよう。","表を左から見たとき、対応する裏の形は「○ ○ □ △ △ □」。同じ形の列を探す。","一致するのは表の左から1、3、4、6列目。そこにある「ひといき」を送ろう。"],
        chat:[
          {question:"どうして二人で写したの？",reply:"母が片側から手を振ると、私は向こう側から振り返す。その合図でマイクを入れるの。声が入らないように。",followups:[{question:"それだと澪の声は残らないね",reply:"うん。いつも機械を持つ側にいたから、二人で撮った写真もほとんどない。あの人の声だって、考えてみたら……。"}]},
          {question:"鈴の続きはこのテープ？",reply:"波形の頭を聞くと、もっと硬い音がする。コツ、コツって。保管していた順番と、録った順番は違うみたい。"}
        ],
        success:"針が盤を二度たたき、長い息が入る。話す直前の、誰かが笑いをこらえる音。澪はそこだけ消さずに残した。",
        fragment:"B　針音 ｜ な・さ・い ｜ ■"
      },
      {
        id:"clock",title:"巻き戻しの時計",kicker:"音帯 C",location:"西口デッキの時計塔",
        brief:"三枚の文字盤は、録音を止めた瞬間の長針。日誌には「音節を決めるのは、録り始めた瞬間」とある。三本の収録時間を使って、始まりの長針を取り戻そう。",
        figure:clockCard,caption:"文字盤の上が00分、右が15分、下が30分、左が45分。日誌の時刻は物語内の記録。",
        prompt:"一本目から順に、録り始めが示す三文字を読んで。",placeholder:"ひらがな三文字",
        answers:["またね","又ね"],hints:["停止時の長針から、録った分だけ時計を逆向きに戻そう。","一本目は15分から15分戻って00分。二本目は45分から30分戻って15分。","三本目は15分から45分戻すと前の時間の30分。00、15、30を読むと「またね」。"],
        chat:[
          {question:"最後に駅で何を話したの？",reply:"春に引っ越した日、改札で私が言ったのは「電車きた」だった。もう少しいい台詞、用意してたのにな。",followups:[{question:"また放送室に戻れたんだね",reply:"うん。鍵もまだ同じ。久しぶりに扉を押したら、例の鈴がまったく同じ高さで鳴った。びっくりした。"}]},
          {question:"実物の時計は見に行く？",reply:"ここで使うのは日誌に描かれた長針。いま何時でも、日誌の録音時間は変わらないよ。"}
        ],
        success:"戸の鈴、それから針の音。この二つが続けて鳴った。澪が小さく言う。「これ、棚に戻したとき、左右を逆にしたかもしれない」。",
        fragment:"C　針音 ｜ り・え ｜ 戸鈴"
      },
      {
        id:"broadcast",title:"放送室への返信",kicker:"最終通信",location:"春待ち放送室",
        brief:"澪から、机に並べた三本の写しが届いた。「三本を一本にする。▶から■まで、つなぎ目には同じ音が隣り合うように。向きが逆の札は反対の端から読んで」。今度はあなたが送信する番だ。",
        figure:metaCard,caption:"音帯の文字は、再生が進む向きに一文字ずつ読む。「戸鈴」と「針音」はつなぎ目の印。",
        prompt:"三本の音帯が届ける、帰ってきた人へのひと言は？",placeholder:"ひらがな七文字",
        answers:["おかえりなさい","お帰りなさい"],hints:["▶があるAから始める。Aの右端は戸鈴。同じ戸鈴が端にある札を見つけよう。","次はC。戸鈴が右にあるので、「り・え」の列を右から左に読む。そこから針音でBにつながる。","Aで「おか」、逆向きのCで「えり」、Bで「なさい」。合わせて「おかえりなさい」と送ろう。"],
        chat:[
          {question:"放送の宛先は？",reply:"封筒には地名しかなくて、ずっと街のみんな宛てだと思ってた。でも母の字で、小さく「この鍵を次に回す人へ」って。",followups:[{question:"鍵を回したのは、澪だよ",reply:"……そうだね。受信席に座ってもいいのかな、今日くらい。送信ボタン、あなたに任せる。"}]},
          {question:"音帯は裏返していい？",reply:"うん。先に音と音をつないで、それから進む方向に字を拾っていく。どの札も、一度だけ使うよ。"}
        ],
        success:"あなたが送ったひと言が、放送室のモニターに灯る。回線の向こうで椅子が鳴った。澪が受信席に座る。",
        fragment:"復元完了　春の帰局放送"
      }
    ],
    ending:[
      "「……ただいま」",
      "マイクのすぐそばで、澪が答えた。今度はその声も、ちゃんとテープに入っている。",
      "録音日誌の末尾に、一行が増えた。〈受信一名、送信一名。どちらの声も残すこと〉"
    ]
  };
})();
