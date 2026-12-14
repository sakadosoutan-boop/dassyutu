"use strict";

// Render clue text as fixed artwork while keeping a selectable transcript.
window.ArchiveArt = (() => {
  const base = document.currentScript.src;
  const printedGrids = new Set(["grid-print","address-print","receipt-print"]);
  const path = id => new URL((printedGrids.has(id) ? "illustrated/" : "handwritten/") + id + ".webp" + (id.startsWith("clip-") ? "?v=film3" : ""),base).href;
  function image(id,options={}) {
    const img=document.createElement("img");
    img.className=options.className || "document-image";
    img.src=path(id);
    img.decoding="async";
    img.loading=options.eager ? "eager" : "lazy";
    img.alt=options.alt || "";
    return img;
  }
  function mount(container,id,title,options={}) {
    const figure=document.createElement("figure");
    figure.className="archive-facsimile";
    const link=document.createElement("a");
    link.href=path(id);
    link.target="_blank";
    link.rel="noopener";
    link.setAttribute("aria-label",title+"の画像を原寸で開く");
    const picture=image(id,{eager:options.eager});
    link.append(picture);
    const details=document.createElement("details");
    details.className="archive-transcript";
    const summary=document.createElement("summary");
    summary.textContent="文字で読む";
    details.append(summary);
    while(container.firstChild) details.append(container.firstChild);
    picture.addEventListener("error",()=>{figure.hidden=true;details.open=true;});
    figure.append(link);
    container.classList.add("has-facsimile");
    container.append(details,figure);
    return container;
  }
  function mountTagged(scope=document) {
    scope.querySelectorAll("[data-facsimile]:not(.has-facsimile)").forEach(node=>
      mount(node,node.dataset.facsimile,node.dataset.title || "資料"));
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",()=>mountTagged());
  else mountTagged();
  return {image,mount,mountTagged};
})();
