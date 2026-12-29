(() => {
  const STORAGE_KEY = "portfolio-cookie-preferences";
  const CONSENT_VERSION = 1;
  const root = document.documentElement;
  let dialog;
  let banner;

  function readPreferences() {
    try {
      const preferences = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (preferences?.version === CONSENT_VERSION) return preferences;
    } catch {
      // Invalid or unavailable storage must not enable optional technologies.
    }
    return null;
  }

  function savePreferences(preferences) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
    } catch {
      // The visitor can still use the site, but preference persistence may fail.
    }
    document.dispatchEvent(
      new CustomEvent("portfolio:consent-changed", { detail: preferences }),
    );
  }

  function preferencesFromDialog() {
    return {
      version: CONSENT_VERSION,
      essential: true,
      liveChat: Boolean(dialog.querySelector("#consent-live-chat").checked),
      updatedAt: new Date().toISOString(),
    };
  }

  function setDialogValues(preferences) {
    dialog.querySelector("#consent-live-chat").checked =
      Boolean(preferences?.liveChat);
  }

  function closeBanner() {
    banner?.remove();
    banner = null;
  }

  function showDialog() {
    setDialogValues(readPreferences());
    closeBanner();
    dialog.showModal();
  }

  function createConsentUI() {
    dialog = document.createElement("dialog");
    dialog.className = "consent-dialog";
    dialog.setAttribute("aria-labelledby", "consent-title");
    dialog.innerHTML = `
      <form method="dialog">
        <h2 id="consent-title">Cookie preferences</h2>
        <p>Essential storage keeps your theme and consent choices working. Optional live chat connects to Tawk.to and may process conversation and technical data.</p>
        <fieldset>
          <legend>Storage categories</legend>
          <label>
            <input type="checkbox" checked disabled>
            Essential storage (always on)
          </label>
          <label>
            <input id="consent-live-chat" type="checkbox">
            Live chat (optional)
          </label>
        </fieldset>
        <p>Review the <a href="/cookie-policy">Cookie Policy</a> for details.</p>
        <div class="consent-actions">
          <button type="button" data-consent="reject">Reject optional</button>
          <button type="button" data-consent="save">Save preferences</button>
          <button type="button" data-consent="accept">Accept all</button>
        </div>
        <button type="button" class="consent-close" aria-label="Close cookie preferences">Close</button>
      </form>`;

    dialog.querySelector('[data-consent="reject"]').addEventListener("click", () => {
      savePreferences({
        version: CONSENT_VERSION,
        essential: true,
        liveChat: false,
        updatedAt: new Date().toISOString(),
      });
      dialog.close();
      closeBanner();
    });
    dialog.querySelector('[data-consent="accept"]').addEventListener("click", () => {
      savePreferences({
        version: CONSENT_VERSION,
        essential: true,
        liveChat: true,
        updatedAt: new Date().toISOString(),
      });
      dialog.close();
      closeBanner();
    });
    dialog.querySelector('[data-consent="save"]').addEventListener("click", () => {
      savePreferences(preferencesFromDialog());
      dialog.close();
      closeBanner();
    });
    dialog.querySelector(".consent-close").addEventListener("click", () => dialog.close());
    document.body.append(dialog);

    banner = document.createElement("aside");
    banner.className = "consent-banner";
    banner.setAttribute("aria-label", "Cookie consent");
    banner.innerHTML = `
      <p><strong>Privacy choices</strong><br>Essential storage is always on. Live chat is optional and stays off until you choose.</p>
      <div>
        <button type="button" data-consent="reject">Reject optional</button>
        <button type="button" data-consent="customize">Customize</button>
        <button type="button" data-consent="accept">Accept all</button>
      </div>`;
    banner.querySelector('[data-consent="reject"]').addEventListener("click", () => {
      savePreferences({
        version: CONSENT_VERSION,
        essential: true,
        liveChat: false,
        updatedAt: new Date().toISOString(),
      });
      closeBanner();
    });
    banner.querySelector('[data-consent="customize"]').addEventListener("click", showDialog);
    banner.querySelector('[data-consent="accept"]').addEventListener("click", () => {
      savePreferences({
        version: CONSENT_VERSION,
        essential: true,
        liveChat: true,
        updatedAt: new Date().toISOString(),
      });
      closeBanner();
    });
  }

  function initialize() {
    createConsentUI();
    const preferences = readPreferences();
    if (!preferences) document.body.append(banner);
    document.dispatchEvent(
      new CustomEvent("portfolio:consent-ready", { detail: preferences }),
    );
  }

  document.addEventListener("portfolio:open-cookie-preferences", showDialog);
  document.addEventListener("DOMContentLoaded", initialize, { once: true });
  root.dataset.consentVersion = String(CONSENT_VERSION);

  document.addEventListener("click", (event) => {
    const control = event.target.closest("[data-manage-consent]");
    if (control) {
      event.preventDefault();
      showDialog();
    }
  });
})();
