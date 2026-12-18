# UNTRACED Village Cricket

Mobile-first Marathi village tennis-ball cricket browser game.

## Included in this update
- Restores the complete saved 2D game source instead of the reduced 11 KB prototype.
- Fixes batting delivery flow: the AI automatically bowls after the match begins and after each completed ball. The player no longer needs a hidden first tap to start a delivery.
- Prevents a chase-winning boundary from ending the match twice.
- Adds Google sign-in scaffolding via Firebase Authentication; guest play remains available.
- Adds an approved-ad display slot and a Monetag rewarded-ad button that activates only inside a configured Telegram Mini App. No fake ad views or test bonuses.
- Adds Privacy and Terms pages.

## Google sign-in
1. Create a Firebase project and add a Web App.
2. Enable Google in Firebase Authentication > Sign-in method.
3. Add the published domain to Firebase Authentication's authorized domains.
4. Copy the Firebase web config values into `config.js`.
5. Deploy. Until configured, guest mode remains available.

Google sign-in identifies the player. Cross-device cloud saves are not enabled in this static build and require a trusted database/security rules.

## Monetization choices
### Game portals
For distribution to CrazyGames or GameDistribution, submit a portal-specific build and use that portal's SDK/ad stack. Do not include third-party ad tags or external login in a portal build where prohibited. CrazyGames requires its own SDK for revenue share and disallows external ads.

### Standalone website ads
Only load the exact publisher tag supplied by an approved ad account. Configure it in `config.js` after approval. Display ads do not count as rewarded ads.

### Rewarded coins
Monetag Rewarded Interstitial is supported here only for an approved Telegram Mini App. You need a Telegram bot/Mini App, Monetag publisher approval, and the exact SDK URL/main zone ID from its dashboard. The button is intentionally disabled in a normal browser preview. The code awards coins only when the SDK confirms `reward_event_type === "valued"`. Do not use local coins as cash or transferable value.

Adsterra Smartlink/direct-link is not a rewarded-view system; do not promise coins for clicks or incentivized actions unless a provider explicitly approves that format.

## Before commercial launch
- Replace the support-email placeholders in `privacy.html` and `terms.html`.
- Complete real iPhone/Android gameplay tests and the selected portal's QA.
- Configure publisher account, approved ad tags, and payout details. Revenue is not guaranteed.
- For a portal release, create a dedicated build using that portal's SDK and remove standalone login/external ad tags where required.
