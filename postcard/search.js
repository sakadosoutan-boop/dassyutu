"use strict";
const queryParams = new URLSearchParams(location.search);
const rawQuery = queryParams.get("q") || "";
const cleaned = rawQuery.normalize("NFKC").trim().toLowerCase().replace(/[\s-]/g,"");
const queryInput = document.querySelector("#record-query");
const result = document.querySelector("#search-result");
queryInput.value = rawQuery;
const searchRecords = [
  {title:"第3回弥生祭　店先展示のご案内", match:"弥生祭 展示 ご案内 訂正 配布", href:"notice.html"},
  {title:"公開した巡回票の一覧", match:"巡回票 公開資料 目録", href:"records.html"},
  {title:"会場周辺　西口から団地商店街へ", match:"アクセス 時計塔 西口 駅 商店街 位置", href:"access.html"},
  {title:"発送控え（記入用）", match:"発送控え 発送 盤面", href:"desk.html#cross"},
];
stations.forEach((station,index) => {
  const number=String(index+1).padStart(2,"0");
  searchRecords.push({title:`巡回票 ${number}　${station.title}`,match:`${number} ${station.title} ${station.place}`,href:`survey.html?n=${index+1}`});
});
function resultsList(records) {
  const list=create("ul","","record-list");
  for(const record of records) {
    const entry=create("li");
    const link=create("a",record.title);
    link.href=record.href;
    entry.append(create("span","資料","tag"),link);
    list.append(entry);
  }
  return list;
}
function prepareReceipt() {
  state.receipt=true;
  persist();
}
if (cleaned==="展示差替" || cleaned==="展示差し替え") {
  result.innerHTML=`<h2>1件　前日の申し送り</h2>
  <div class="sheet" data-facsimile="revision" data-title="展示物台帳の改訂履歴"><p class="kicker">展示物台帳　改訂履歴</p>
  <table><thead><tr><th scope="col">欄</th><th scope="col">旧版</th><th scope="col">配布版</th></tr></thead>
  <tbody><tr><th scope="row">配達先</th><td><del>北坂戸団地商店街</del></td><td><ins>店先展示</ins></td></tr>
  <tr><th scope="row">宛名</th><td>同上</td><td>空欄のまま</td></tr></tbody></table>
  <p class="signed">第3回　開場前に差し替え　／　受付引継ぎ</p></div>
  <p>昨年の封筒を開けた時点で、宛名は空欄でした。中には六枚の巡回票。最初の三枚には左の絵と同じ細い鉛筆の跡。次の三枚には右の絵と同じ赤鉛筆の跡。</p>
  <a class="text-arrow" href="desk.html#route">六枚の巡回票に書き込む</a><ul><li><a href="desk.html#card">絵はがきの控え</a></li><li><a href="records.html">同封されていた六枚の巡回票</a></li><li><a href="desk.html#cross">発送控え（記入用）</a></li></ul>`;
} else if (cleaned==="k03" && state.stage>=1) {
  prepareReceipt();
  result.innerHTML=`<h2>1件　K-03</h2>
  <div class="sheet" data-facsimile="k03" data-title="第2回の受取控え">
    <p class="kicker">第2回　片付け時の原票</p>
    <p><span class="stamp">受付保管分</span></p>
    <dl><div><dt>控えの所在</dt><dd>配布する絵はがきの裏、右下の角印</dd></div>
    <div><dt>受付で読む箇所</dt><dd>赤鉛筆で丸をつけた四マス。丸のそばの番号順</dd></div>
    <div><dt>旧版の扱い</dt><dd>表の三つの窓は搬入確認用。来場者の受取には使わない</dd></div></dl>
    <p class="signed">右欄に添付したのは、来場者へ渡したものと同じ絵はがきの控え。</p>
  </div>
  <div class="sheet" data-facsimile="aftercare" data-title="片付け担当の追記"><p class="kicker">片付け担当の追記</p><p>閉める前に最後の一枚を貼っておきます。誰の名前も書かなかったのは、三回目に来る人がまだ決まっていないからです。</p></div>
  <p>紙を斜めにすると、赤い丸の跡が四つ。表の三つの窓とは、位置がずれています。</p><p><a class="text-arrow" href="desk.html#reverse">手元の絵はがきと照合する</a>　／　<a href="desk.html#cross">発送控えへ戻る</a></p>`;
} else if (cleaned) {
  const matches=searchRecords.filter(record => `${record.title} ${record.match}`.toLowerCase().includes(cleaned));
  result.append(create("h2",matches.length ? `検索結果　${matches.length}件` : "該当する記録はありません"));
  if(matches.length) result.append(resultsList(matches));
}

window.ArchiveArt.mountTagged(result);
