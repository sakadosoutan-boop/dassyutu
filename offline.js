(async () => {
  const button = document.querySelector("#offline");
  const status = document.querySelector("#offline-status");
  if (!window.isSecureContext || !("serviceWorker" in navigator)) return;

  const worker = new URL("offline-worker.js", location.href);
  function showReady() {
    button.hidden = true;
    status.textContent = "オフライン利用可";
  }
  function watch(registration) {
    const installing = registration.installing;
    if (!installing) return;
    installing.addEventListener("statechange", () => {
      if (installing.state === "activated") showReady();
      if (installing.state === "redundant" && !registration.active) showError();
    });
  }
  function showError() {
    button.hidden = false;
    button.disabled = false;
    status.textContent = "保存できませんでした。通信と空き容量を確認して再試行してください。";
  }

  button.onclick = async () => {
    button.disabled = true;
    status.textContent = "映像・録音・資料を保存中…";
    try {
      const registration = await navigator.serviceWorker.register(worker);
      watch(registration);
      if (registration.active) showReady();
    } catch {
      showError();
    }
  };
  try {
    const registration = await navigator.serviceWorker.getRegistration();
    if (registration?.active?.scriptURL === worker.href) showReady();
    else button.hidden = false;
  } catch {
    // Reading the archive online is still available in restricted browser modes.
  }
})();
