# UNTRACED Village Cricket

Mobile-first Marathi village tennis-ball cricket browser game.

## Included in this update
- Restores the complete saved Marathi village-cricket game source instead of the reduced prototype.
- Fixes batting delivery flow: the AI automatically bowls after the match begins and after each completed ball. The player no longer needs a hidden first tap to start a delivery.
- Prevents a chase-winning boundary from ending the innings twice.
- Adds Google sign-in scaffolding via Firebase Authentication; guest mode remains available. Mobile devices use redirect sign-in.
- Adds a GameDistribution HTML5 SDK adapter for pre-roll and rewarded ads. The game pauses/mutes during ad breaks; +50 coins are granted only on the SDK's rewarded-completion event.
- Adds a Monetag rewarded-ad path for approved Telegram Mini Apps, backed by a Cloudflare Worker + D1 reward ledger. Telegram init data is verified for balance reads; Monetag server postbacks use a private secret and unique ymid values prevent duplicate coin credits.
- Adds a standalone publisher display-ad slot, Privacy/Terms pages and setup documentation. No fake test bonuses or simulated ad views.

## Google sign-in
1. Create a Firebase project and add a Web App.
2. Enable Google in Firebase Authentication > Sign-in method.
3. Add the published domain to Firebase Authentication's authorized domains.
4. Copy the Firebase web config values into `config.js`.
5. Deploy. Until configured, guest mode remains available.

Google sign-in identifies the player. Cross-device cloud saves are not enabled in this static build and require a trusted database/security rules.

## Monetization paths

### GameDistribution (primary game-portal path)
1. Register as a developer at [GameDistribution Developer Portal](https://developer.gamedistribution.com/) and upload the HTML5 game.
2. Copy the Game ID from the dashboard into `config.js` under `gameDistribution.gameId`.
3. Set `distribution.mode` to `gamedistribution`.
4. Enable the rewarded-ads flag for the game in the GameDistribution dashboard and complete their SDK activation flow by watching the required test pre-roll in the uploaded-game iframe.
5. Submit for portal publishing/review. The SDK controls actual fill and ad availability; revenue is not guaranteed.

The adapter calls the SDK pre-roll when the player starts a match, and offers the explicit WATCH AD +50 COINS button. Coins are granted only on `SDK_REWARDED_WATCH_COMPLETE`, never on a click or a failed/closed ad. These coins have no cash value.

### Standalone website display ads
Only load the exact publisher tag supplied by an approved ad account. Configure the display-ad tag in `config.js` after approval. Display ads are not rewarded ads. Do not use Adsterra Smartlink/direct-link as a rewarded-view system or promise coins for clicks/incentivized actions.

### Monetag rewarded coins (Telegram Mini App)
Monetag Rewarded Interstitial is supported here only for an approved Telegram Mini App. You need a Telegram bot/Mini App, Monetag publisher approval, and the exact SDK URL/main zone ID from its dashboard. The button remains disabled in a normal browser preview. The front end waits for a valued SDK event, then refreshes the wallet from the Cloudflare Worker. The Worker credits D1 only from a Monetag server postback with a private secret and a unique ymid; repeated postbacks do not double-credit.

Cloudflare setup (once):
1. Install Wrangler and authenticate to the Cloudflare account.
2. From the `worker/` folder, run `wrangler d1 create untraced-village-cricket`.
3. Put the returned database ID into `worker/wrangler.toml`.
4. Run `wrangler d1 execute untraced-village-cricket --remote --file=schema.sql`.
5. Set Worker secrets: `wrangler secret put POSTBACK_SECRET` and `wrangler secret put TELEGRAM_BOT_TOKEN`.
6. Set `ALLOWED_ORIGIN` in `worker/wrangler.toml` to the exact game origin, then deploy from `worker/` with `wrangler deploy`.
7. Put the deployed Worker URL in `config.js` as `apiBaseUrl`.
8. In Monetag, add the Telegram Mini App, create a Rewarded Interstitial SDK tag, copy its exact SDK URL and main zone ID into `config.js`, and set its postback URL to `https://YOUR-WORKER.workers.dev/monetag/postback?secret=YOUR_POSTBACK_SECRET&ymid={ymid}&reward_event_type={reward_event_type}`.
9. Test real rewarded impressions inside Telegram.

Coins are virtual game points with no cash value and cannot be transferred or redeemed.

### CrazyGames
CrazyGames is a separate portal build. Its own SDK/account integration is required; external ad tags and external login must not be included in the CrazyGames build. The current PR does not yet integrate the CrazyGames SDK.

## Before commercial launch
- Complete real iPhone/Android gameplay tests and the selected portal's QA.
- Configure publisher account, approved ad tags, and payout details. Revenue depends on approval, traffic quality, audience geography, ad fill and engagement.
- For a portal release, create a dedicated build using that portal's SDK and remove standalone login/external ad tags where required.


<!-- Trigger fresh Pages deployment for the verified game build. -->
