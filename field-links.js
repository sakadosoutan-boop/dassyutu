(() => {
  "use strict";
  const local = new Set();
  const prefix = "kitasakado.yayoi3.field.v1.";
  function marked(name) {
    if (local.has(name)) return true;
    try { return localStorage.getItem(prefix + name) === "1"; }
    catch { return false; }
  }
  function mark(name) {
    local.add(name);
    try { localStorage.setItem(prefix + name, "1"); return true; }
    catch { return false; }
  }
  function onQuery(query) {
    const match = String(query).normalize("NFKC").trim().match(/^裏棚\s*:\s*(.*?)\s*$/u);
    if (!match) return false;
    const known = ["挟み紙","はさみ紙","はさみがみ","挟みがみ"].includes(match[1]);
    location.assign(known ? "field.html" : "field.html?lookup=miss");
    return true;
  }
  window.FieldLinks = {onQuery, hasItem:() => marked("receipt"), marked, mark};
})();
