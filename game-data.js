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
  let paving = label(19,22,"広場の敷石　／　母の鉛筆書き",14,ink,"start");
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
  let clock = label(18,24,"母の録音日誌　／　止めたときの長針",15,ink,"start");
  const slots = [{x:69,m:15,sec:"15 分"},{x:200,m:45,sec:"30 分"},{x:331,m:15,sec:"45 分"}];
  slots.forEach(({x,m,sec},i)=>{
    clock += label(x,52,["一 本 目","二 本 目","三 本 目"][i],14,teal)
      +dial(x,109,m)+label(x,184,sec,20)+label(x,204,"収録した長さ",12);
  });
  clock += rule(17,222,383,222,"#b9af97")+label(17,247,"録り始めの長針と、残す文字",14,ink,"start");
  ["00＝ま","15＝た","30＝ね","45＝ゆ"].forEach((v,i)=>{clock+=label(57+95*i,282,v,18,teal);});
  const clockCard = card(303,"三本の終点","停止時の長針は一本目が15分、二本目が45分、三本目が15分。収録した長さは順に15分、30分、45分。録り始めの長針の対応表は00分がま、15分がた、30分がね、45分がゆ。",clock);

  const tapes = [
    ["A","▶","お　か","戸鈴"],
    ["B","針音","な　さ　い","■"],
    ["C","針音","り　え","戸鈴"]
  ];
  let splice = label(18,24,"テープの袋に入っていた三枚の札",14,ink,"start");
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
      "毎年三月、母は町に帰ってくる人へ、音の手紙を作っていました。最後の手紙に使う三本だけ、ラベルがはがれています。母の絵を見て、読めた言葉を私に返してくれますか。"
    ],
    chapters:[
      {
        id:"paving",title:"曲がり角に残る音",kicker:"テープ A",location:"駅前広場の敷石",
        brief:"母が広場の敷石を写した紙。石の上を一本の太い線が通っている。端にこんな書き込みがある。「ふたりが角を曲がるたび、ひと文字ずつ拾うこと」。",
        figure:pavingCard,caption:"▶から出発して、■で止まる。線と文字は母が拓本に書き加えたもの。",
        prompt:"太い線が向きを変える四か所で、何と読める？",placeholder:"ひらがな四文字",
        answers:["あしおと","足音"],hints:["▶から■まで、太い帯の真ん中を指でなぞってみよう。","最初の曲がり角は「あ」。次に下へ進み、右へ向きが変わる敷石を読む。","曲がり角は「あ」「し」「お」「と」の順。「あしおと」と送ろう。"],
        chat:[
          {question:"どうして二人だと分かるの？",reply:"録音をゆっくり聞くと、片方が先に止まるの。二歩ぶん遅れて、もう片方も。待ってくれたんだなって思う。",followups:[{question:"澪もよくここを歩いた？",reply:"母と買い物した帰りにね。私は袋を持つ係。あの頃はマイクより、袋の底のいちごが大事だった。"}]},
          {question:"広場まで確かめに行く？",reply:"手元の一枚で読めるよ。文字を書いたのは母だから、返事もこの絵を見てくれた人にしか頼めないの。"}
        ],
        success:"「あしおと」。ラベルに書いて貼ったよ。ざっ、ざっ。ほんとだ、歩いてきた二人が最後に戸を開けてる。ちりん、って聞こえた？　袋に入ってた札も送るね。",
        fragment:"A　▶ ｜ お・か ｜ 戸鈴"
      },
      {
        id:"eaves",title:"庇の表と裏",kicker:"テープ B",location:"商店街の赤い庇",
        brief:"母と澪が赤い庇（ひさし）を挟んで、向かい合わせに描いた二枚。「同じ端には同じ印をつけたよ。星の端から見て、二人が同じ形を描いたところだけ、表の字を残して」。",
        figure:eavesCard,caption:"上が表の絵、下が裏の絵。★と●は庇の両端を示す。",
        prompt:"星から順に、二人の形がそろうところの文字を読むと？",placeholder:"ひらがな四文字",
        answers:["ひといき","一息","ひと息"],hints:["表の星は左、裏の星は右。同じ星から数えよう。","表を左から見たとき、対応する裏の形は「○ ○ □ △ △ □」。同じ形の列を探す。","一致するのは表の左から1、3、4、6列目。そこにある「ひといき」を送ろう。"],
        chat:[
          {question:"どうして二人で写したの？",reply:"母が片側から手を振ると、私は向こう側から振り返す。その合図でマイクを入れるの。声が入らないように。",followups:[{question:"それだと澪の声は残らないね",reply:"うん。母は録り終わってからしゃべる人だった。「いいのが録れたね」って。あれがいちばん聞きたいのに。"}]},
          {question:"鈴の続きはこのテープ？",reply:"こっちの出だしは、もっと硬い音。コツ、コツって。棚に並んでた順番のままつなぐと、音が飛ぶんだね。"}
        ],
        success:"「ひといき」、二枚目も戻った。針がこつこつ鳴って、誰かが息をつく。私、いつもここを無音だと思って飛ばしてた。今日は最後まで聞くね。",
        fragment:"B　針音 ｜ な・さ・い ｜ ■"
      },
      {
        id:"clock",title:"巻き戻しの時計",kicker:"テープ C",location:"西口デッキの時計塔",
        brief:"母は時計塔のそばで三回、録音した。日誌に描いたのは、録音を止めたときの長針と、録った長さ。余白に「文字を選ぶのは録り始めの長針」とある。",
        figure:clockCard,caption:"文字盤の上が00分、右が15分、下が30分、左が45分。日誌の時刻は物語内の記録。",
        prompt:"一本目から順に、録り始めが示す三文字を読んで。",placeholder:"ひらがな三文字",
        answers:["またね","又ね"],hints:["停止時の長針から、録った分だけ時計を逆向きに戻そう。","一本目は15分から15分戻って00分。二本目は45分から30分戻って15分。","三本目は15分から45分戻すと前の時間の30分。00、15、30を読むと「またね」。"],
        chat:[
          {question:"最後に駅で何を話したの？",reply:"春に引っ越した日、改札で私が言ったのは「電車きた」だった。もう少しいい台詞、用意してたのにな。",followups:[{question:"また放送室に戻れたんだね",reply:"うん。鍵もまだ同じ。久しぶりに扉を押したら、例の鈴がまったく同じ高さで鳴った。びっくりした。"}]},
          {question:"実物の時計は見に行く？",reply:"ここで使うのは日誌に描かれた長針。いま何時でも、日誌の録音時間は変わらないよ。"}
        ],
        success:"「またね」か。母、名札まで手紙みたいに書くんだね。この録音では、戸の鈴が鳴ってから時計が刻み始める。札の字は、私が持ってた向きだと逆順だったよ。",
        fragment:"C　針音 ｜ り・え ｜ 戸鈴"
      },
      {
        id:"broadcast",title:"放送室への返信",kicker:"最終通信",location:"春待ち放送室",
        brief:"三枚の札がそろった。一枚ずつ両端に、テープの出だしと終わりの音が書いてある。母の指示は「▶から始めて、同じ音どうしをつなぎ、■で終える。字は通った順に」。三枚とも一度ずつ使う。",
        figure:metaCard,caption:"「戸鈴」は戸の鈴、「針音」は時計の針。右端から入った札では、文字も右から左に読む。",
        prompt:"母の音の手紙を完成させよう。三枚でつながるひと言は？",placeholder:"ひらがな七文字",
        answers:["おかえりなさい","お帰りなさい"],hints:["▶があるAから始める。Aの右端は戸鈴。同じ戸鈴が端にある札を見つけよう。","次はC。戸鈴が右にあるので、「り・え」の列を右から左に読む。そこから針音でBにつながる。","Aで「おか」、逆向きのCで「えり」、Bで「なさい」。合わせて「おかえりなさい」と送ろう。"],
        chat:[
          {question:"放送の宛先は？",reply:"母は毎年、帰ってきた人なら誰が聞いてもいいって言ってた。最後の一本の箱には、小さく「この鍵を次に回す人へ」とも書いてある。",followups:[{question:"鍵を回したのは、澪だよ",reply:"……そうだね。受信席に座ってもいいのかな、今日くらい。送信ボタン、あなたに任せる。"}]},
          {question:"右端から読んでもいい？",reply:"うん。先に音と音をつないで、それから進む方向に字を拾っていく。どの札も、一度だけ使うよ。"}
        ],
        success:"届いたよ。いまのひと言で、最後の一本がつながった。送ってくれた字を読んだら、母の声で聞こえた気がした。ちょっとだけ、マイクを貸して。",
        fragment:"春の音の手紙　北坂戸にて再生"
      }
    ],
    ending:[
      "「……ただいま」",
      "三月の音の手紙に、澪が初めて返事を録った。最後の十秒には、椅子を引く音と、そのひと言が入っている。",
      "日誌の末尾に、澪が鉛筆で書き足した。〈来年も三月に。今度は私が録ります〉"
    ]
  };
})();
