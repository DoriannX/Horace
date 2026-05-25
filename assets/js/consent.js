/* Horace — consent (Tarteaucitron v1.32.0, vendored at assets/vendor/tarteaucitron/) */
window.tarteaucitronForceLanguage = "fr";

tarteaucitron.init({
  privacyUrl: "mentions.html#cookies",   // page lands with issue #7
  bodyPosition: "bottom",
  hashtag: "#tarteaucitron",
  cookieName: "tarteaucitron",
  orientation: "bottom",
  groupServices: false,
  showAlertSmall: false,                 // use the full banner, not the small corner alert
  cookieslist: true,                     // list cookies inside the panel
  closePopup: false,
  showIcon: false,                       // footer "Gérer les cookies" is the re-open entry (later task)
  adblocker: false,
  DenyAllCta: true,                      // "Tout refuser"
  AcceptAllCta: true,                    // "Tout accepter"
  highPrivacy: true,                     // nothing loads before an explicit choice
  handleBrowserDNTRequest: false,
  removeCredit: true,
  moreInfoLink: true,
  useExternalCss: false,                 // lib injects its base CSS (layout); we override colors in styles.css
  useExternalJs: false,
  mandatory: true,
  mandatoryCta: true
});

/* Google Maps embed (infos.html, div.googlemapsembed) — requires consent */
(tarteaucitron.job = tarteaucitron.job || []).push("googlemapsembed");

/* Footer "Gérer les cookies" → reopen the consent panel (delegated, every page) */
document.addEventListener("click", function (e) {
  var link = e.target.closest(".js-cookies");
  if (link) {
    e.preventDefault();
    if (typeof tarteaucitron !== "undefined" && tarteaucitron.userInterface) {
      tarteaucitron.userInterface.openPanel();
    }
  }
});
