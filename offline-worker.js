// Change the edition when any archived file changes.
const prefix = "harumachi:" + self.registration.scope + ":";
const edition = prefix + "5";
const files = [
  "./", "index.html", "style.css?v=5", "app.js?v=5", "offline.js?v=5",
  "game-data.js", "archive-notes.js", "shiryo-drawer.jpg", "cover.webp",
  "op.mp4?v=2", "ed.mp4?v=2", "op-poster.jpg?v=2", "ed-poster.jpg?v=2",
  "tape-a.mp3", "tape-b.mp3", "tape-c.mp3"
];
const paths = new Set(files.map(file => new URL(file, self.registration.scope).pathname));

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(edition);
    await cache.addAll(files.map(file => new Request(new URL(file, self.registration.scope), { cache: "reload" })));
  })());
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== edition) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

async function readFile(request) {
  const cache = await caches.open(edition);
  const response = await cache.match(request, { ignoreSearch: true });
  if (!response) return fetch(request);
  const range = request.headers.get("Range");
  if (!range) return response;
  const match = /^bytes=(\d*)-(\d*)$/.exec(range);
  if (!match || (!match[1] && !match[2])) return response;
  const blob = await response.blob();
  const start = match[1] ? Number(match[1]) : Math.max(0, blob.size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), blob.size - 1) : blob.size - 1;
  if (start > end) return new Response(null, {status: 416, headers: {"Content-Range": "bytes */" + blob.size}});
  return new Response(blob.slice(start, end + 1), {
    status: 206,
    headers: {
      "Accept-Ranges": "bytes", "Content-Type": blob.type,
      "Content-Length": String(end - start + 1),
      "Content-Range": "bytes " + start + "-" + end + "/" + blob.size
    }
  });
}
self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  if (event.request.method === "GET" && url.origin === location.origin && paths.has(url.pathname)) {
    event.respondWith(readFile(event.request));
  }
});
