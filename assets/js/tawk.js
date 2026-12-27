var Tawk_API = (window.Tawk_API = window.Tawk_API || {});
var Tawk_LoadStart = new Date();

(function () {
  var scriptAdded = false;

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
    if (scriptAdded) return;
    scriptAdded = true;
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

  document.addEventListener("portfolio:intro-complete", loadWidget, {
    once: true,
  });
  document.addEventListener(
    "portfolio:case-study-toggle",
    syncWidgetVisibility,
  );

  if (!document.documentElement.classList.contains("intro-pending")) {
    loadWidget();
  }
})();
