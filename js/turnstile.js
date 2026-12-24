let turnstileLoader;
function loadSstTurnstile() {
  if (window.turnstile?.render) return Promise.resolve(window.turnstile);
  if (!turnstileLoader) {
    turnstileLoader = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      const fail = () => { clearTimeout(timer); script.remove(); reject(new Error("Verification unavailable")); };
      const timer = setTimeout(fail, 20000);
      script.onload = () => { clearTimeout(timer); window.turnstile?.render ? resolve(window.turnstile) : fail(); };
      script.onerror = fail;
      document.head.append(script);
    }).catch(error => { turnstileLoader = undefined; throw error; });
  }
  return turnstileLoader;
}

function mountTurnstile(button, action) {
  const config=action==="careers"?CAREERS_CONFIG:BUSINESS_CONFIG;
  if(config.enabled===false){
    button.disabled=true;
    return {element:h("p",{role:"status"},"Online submissions are closed. Please contact us by email."),token:()=>"",reset(){},setBusy(){}};
  }
  const slot = h("div",{className:"sstVerification wide bizWide"},
    h("div",{className:"sstVerificationWidget"}),
    h("p",{className:"sstVerificationStatus",role:"status","aria-live":"polite"},"Loading security verification..."));
  const widget = slot.firstElementChild;
  const message = slot.lastElementChild;
  const retry = h("button",{type:"button",className:"sstVerificationRetry"},"Retry verification");
  let value = "", busy = false, sdk, widgetId, loading = false, disposed = false;
  const update = (token, text, canRetry = false) => {
    value = token || "";
    button.disabled = busy || !value;
    message.textContent = text;
    if (canRetry) slot.append(retry);
    else retry.remove();
  };
  const render = async () => {
    if (disposed || loading || !slot.isConnected) return;
    if (!["https:", "http:"].includes(location.protocol)) {
      update("", "Open this page on localhost or HTTPS to complete security verification.");
      return;
    }
    if (typeof TURNSTILE_CONFIG === "undefined" || !(config.siteKey || TURNSTILE_CONFIG.siteKey)) {
      update("", "Verification is not configured. Please contact our team.");
      return;
    }
    loading = true;
    update("", "Loading security verification...");
    try {
      sdk = await loadSstTurnstile();
      if (disposed || !slot.isConnected) return;
      if (widgetId !== undefined) sdk.remove(widgetId);
      widgetId = undefined;
      widgetId = sdk.render(widget, {
        sitekey: config.siteKey || TURNSTILE_CONFIG.siteKey,
        action,
        theme: document.documentElement.classList.contains("night") ? "dark" : "light",
        size: widget.clientWidth < 300 ? "compact" : "flexible",
        "response-field": false,
        callback: token => update(token, "Security verification complete."),
        "expired-callback": () => update("", "Verification expired. Please verify again.", true),
        "timeout-callback": () => update("", "Verification timed out. Please try again.", true),
        "error-callback": () => { update("", "Security verification failed. Please try again.", true); return true; },
      });
      if (!value) update("", "Please complete the security verification above.");
    } catch {
      if (!disposed) update("", "Could not load security verification. Check your connection and retry.", true);
    } finally { loading = false; }
  };
  function reset() {
    update("", "Refreshing security verification...");
    if (widgetId === undefined || !sdk) { void render(); return; }
    try { sdk.reset(widgetId); } catch { void render(); }
  }
  retry.onclick = render;
  button.disabled = true;
  // Start after the router has inserted the form in the document.
  requestAnimationFrame(render);
  if (typeof view !== "undefined") view.signal.addEventListener("abort", () => {
    disposed = true;
    value = "";
    if (widgetId !== undefined) try { sdk.remove(widgetId); } catch {}
  }, {once: true});
  return {element: slot, token: () => value, reset, setBusy: state => {busy = state; button.disabled = busy || !value;}};
}
