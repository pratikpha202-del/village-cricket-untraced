/* Public browser configuration only. Never put private server secrets here. */
window.UNTRACED_CONFIG = {
  apiBaseUrl: "", /* Deployed Cloudflare Worker URL, without trailing slash. */
  firebase: { apiKey: "", authDomain: "", projectId: "", appId: "" },
  monetag: {
    /* Rewarded Interstitial SDK is for approved Telegram Mini Apps. */
    sdkUrl: "",
    zoneId: ""
  },
  displayAds: {
    /* Optional approved website display-ad tag. Never use this for rewarded coins. */
    approved: false,
    scriptUrl: "",
    zoneId: ""
  },
  distribution: { mode: "standalone" /* standalone | crazygames | gamedistribution */ }
};
