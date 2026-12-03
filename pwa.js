// PWA setup: service worker and install prompt
if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(console.warn));
}
let deferredInstallPrompt = null;
window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  deferredInstallPrompt = event;
  // Browser may offer installation from its own menu if no custom button is present.
});
window.addEventListener("appinstalled", () => { deferredInstallPrompt = null; });
window.arduexelInstall = async function () {
  if (!deferredInstallPrompt) {
    alert("لە مۆبایل: لە مێنیوی وێبگەڕەکە Add to Home Screen یان Install App هەڵبژێرە.");
    return;
  }
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
};
