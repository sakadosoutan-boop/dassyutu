(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const state = window.FieldLinks;
  const args = new URLSearchParams(location.search);
  // URL carries the open fold when the browser denies persistent storage.
  if ($("back")) {
    const open = state.marked("reverse") || args.get("fold") === "open";
    const item = state.hasItem() || args.get("ticket") === "desk";
    $("back").hidden = !open;
    $("closed").hidden = open;
    $("extra").hidden = !item;
    $("get").hidden = item;
    const reveal = () => {$("photo-result").textContent="写真係の付箋を保存。澪「同じ場所の写真でも、今日撮ったものを当時の箱に紛れ込ませたくない。出典と撮影日は別の欄に書きます」";};
    if(state.marked("photo"))reveal();
    $("photo-form").onsubmit=e=>{e.preventDefault();const handle=$("photo-handle").value.normalize("NFKC").trim().toLowerCase().replace(/^@/,"");
      if(handle!=="sakadocity_official"){$("photo-result").textContent="広報広聴課が風景やイベントを紹介するInstagramの名前を確認してください。";return;}
      state.mark("photo");reveal();
    };
    return;
  }
  let prints = 0;
  let transient = false;
  const normalize = value => String(value).normalize("NFKC").trim().replace(/\s+/gu,"");
  const flowerOk = value => ["サツキ","さつき","皐月"].includes(normalize(value));
  const dateOk = value => /^(?:0?821|0?8[/.\-]21|0?8月21日?)$/u.test(normalize(value));
  function reverse() {
    $("reverse").hidden = false;
    if (!state.marked("reverse")) return;
    $("count").textContent = "押印 3 / 3　裏面が読めます。";
    const link = $("backlink");
    const next = new URL("field-back.html", location.href);
    next.searchParams.set("fold","open");
    if (state.hasItem()) next.searchParams.set("ticket","desk");
    link.href = next.href;
    link.hidden = false;
  }
  function stamp(amount) {
    prints = Math.min(3,prints + amount);
    $("count").textContent = "押印 " + prints + " / 3";
    if (prints < 3) return;
    state.mark("reverse");
    reverse();
    $("backlink").focus();
  }
  function receipt(source) {
    const existed = state.hasItem();
    if (source) transient = !state.mark("receipt");
    let text = state.hasItem() ? "持ち物　控え紙の読取票 ×1" : "持ち物欄は空です。";
    if (source) text += existed ? "　すでに受け取っています。" : "　"+source+"で受け取りました。";
    if (transient) text += "　このブラウザーでは次回まで保存できません。";
    $("item").textContent = text;
    if (state.marked("reverse")) reverse();
  }
  $("miss").hidden = args.get("lookup") !== "miss";
  if (state.marked("verified") || state.marked("reverse")) {
    $("verdict").textContent = "照合済み。挟み紙の綴じ代を読めます。";
    reverse();
  }
  $("match").addEventListener("submit",event=>{
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (!flowerOk(data.get("flower"))) {
      $("verdict").textContent = "市の花の欄を確認してください。「市の木」のすぐ下にあります。";
      return;
    }
    if (!dateOk(data.get("date"))) {
      $("verdict").textContent = "市の花は一致。駅の開設月日を月・日の順に記入してください。";
      return;
    }
    state.mark("verified");
    $("verdict").textContent = "二件とも一致。綴じ代に鉛筆の跡があります。";
    reverse();
    $("stamp").focus();
  });
  $("stamp").onclick = () => stamp(1);
  $("flat").onclick = () => stamp(3);
  $("desk").onclick = () => receipt("卓上カード");
  receipt(args.get("tag") === "KS17" ? "配布カード" : "");
})();
