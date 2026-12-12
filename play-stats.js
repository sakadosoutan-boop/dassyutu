"use strict";

window.PlayStats = {
  start(state) {
    state.stats ??= {startedAt:Date.now(),finishedAt:null,wrong:0,hints:[]};
  },
  hint(state,id) {
    this.start(state);
    if(!state.stats.hints.includes(id)) state.stats.hints.push(id);
  },
  wrong(state) {
    this.start(state);
    state.stats.wrong++;
  },
  finish(state) {
    if(state.stats) state.stats.finishedAt ??= Date.now();
  },
  render(state) {
    const summary = document.createElement("section");
    summary.className = "play-stats";
    const title = document.createElement("h2");
    title.textContent = "プレイ記録";
    const list = document.createElement("dl");
    const {stats} = state;
    const seconds = stats && stats.finishedAt !== null
      ? Math.max(0,Math.floor((stats.finishedAt-stats.startedAt)/1000)) : null;
    const time = seconds === null ? "記録なし" : `${Math.floor(seconds/60)}分${seconds%60}秒`;
    for(const [label,value] of [
      ["所要時間",time],
      ["ヒント使用",stats ? `${stats.hints.length}回` : "記録なし"],
      ["誤答",stats ? `${stats.wrong}回` : "記録なし"]
    ]) {
      const item=document.createElement("div");
      const name=document.createElement("dt");
      const number=document.createElement("dd");
      name.textContent=label;
      number.textContent=value;
      item.append(name,number);
      list.append(item);
    }
    summary.append(title,list);
    return summary;
  }
};
