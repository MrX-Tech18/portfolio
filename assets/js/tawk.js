var Tawk_API = (window.Tawk_API = window.Tawk_API || {});
var Tawk_LoadStart = new Date();

(function () {
  var scriptAdded = false;
  var enabled = false;

  function createChatPlaceholder() {
    if (document.getElementById("chat-placeholder")) return;
    var placeholder = document.createElement("button");
    placeholder.id = "chat-placeholder";
    placeholder.type = "button";
    placeholder.textContent = "Enable live chat";
    placeholder.addEventListener("click", function () {
      document.dispatchEvent(new CustomEvent("portfolio:open-cookie-preferences"));
    });
    document.body.appendChild(placeholder);
  }

  function removeChatPlaceholder() {
    document.getElementById("chat-placeholder")?.remove();
  }

  function isWidgetBlocked() {
    return (
      document.documentElement.classList.contains("intro-pending") ||
      Boolean(document.querySelector("#case-modal.is-open"))
    );
  }

  function syncWidgetVisibility() {
    if (
      typeof Tawk_API.minimize !== "function" ||
      typeof Tawk_API.hideWidget !== "function" ||
      typeof Tawk_API.showWidget !== "function"
    ) {
      return;
    }

    if (isWidgetBlocked()) {
      Tawk_API.minimize();
      Tawk_API.hideWidget();
      return;
    }

    Tawk_API.minimize();
    Tawk_API.showWidget();
  }

  function loadWidget() {
    if (scriptAdded || !enabled) return;
    scriptAdded = true;
    removeChatPlaceholder();
    Tawk_API.onLoad = syncWidgetVisibility;

    var greetingStyle = document.createElement("style");
    greetingStyle.textContent = "#message-preview { display: none !important; }";
    document.head.appendChild(greetingStyle);

    var script = document.createElement("script");
    var firstScript = document.getElementsByTagName("script")[0];
    script.async = true;
    script.src = "https://embed.tawk.to/6b2a6d4eace53843c2ff220d/1kaerlupj";
    script.charset = "UTF-8";
    script.setAttribute("crossorigin", "*");
    firstScript.parentNode.insertBefore(script, firstScript);
  }

  function applyConsent(event) {
    enabled = Boolean(event.detail?.liveChat);
    if (enabled) loadWidget();
    else if (scriptAdded) window.location.reload();
  }

  document.addEventListener("portfolio:consent-ready", applyConsent);
  document.addEventListener("portfolio:consent-changed", applyConsent);
  document.addEventListener("portfolio:intro-complete", () => {
    loadWidget();
    syncWidgetVisibility();
  });
  document.addEventListener(
    "portfolio:case-study-toggle",
    syncWidgetVisibility,
  );

  createChatPlaceholder();
})();
