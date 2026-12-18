# Social media studio Power-Up for Trello

Share or schedule a Trello card as a social post with [Social media studio](https://so-me.studio):
X, LinkedIn (profiles and Pages), Facebook, Threads, Bluesky, Mastodon, Discord, Slack and Google
Business Profile.

- **Share to social** (card button): pick an account, edit the text (filled from the card's name,
  description and link, cut to the platform's limit), publish now or schedule. The card's due
  date is the default time.
- **Card badge**: "Scheduled" or "Shared" for posts made from the card.
- **Settings**: your Social media studio API key (Settings > API in the app; plans with API
  access), kept in Trello's secret storage for you only.

It is a static site: `index.html` is the connector, `share.html` the modal, `settings.html` the
connect form (a popup from the settings and authorize prompts, a modal when the Power-Up is
enabled), `js/core.js` the shared helpers (`npm test`). It calls `https://api.so-me.studio/v1`
directly with the API key. Privacy: [privacy.html](privacy.html).

Text posts only for now: Trello attachment downloads need a Trello token.

## Host and register

1. The live copy is served from Social media studio's own site, with a Content-Security-Policy
   that only lets trello.com frame it: connector `https://so-me.studio/trello/index.html`
   (in the main repository: `apps/website/public/trello/`, headers in
   `apps/website/next.config.mjs`). Copy changes there; this repository is the source.
   GitHub Pages is not used for the connector: it cannot send headers, and it sometimes
   answered with empty files, which left Trello with no answer from the Power-Up.
2. In https://trello.com/power-ups/admin: iframe connector URL as above, icon
   `https://so-me.studio/trello/img/icon-144.png`, author Seventy One Studio, support email
   support@so-me.studio. Capabilities: `card-buttons`, `card-badges`, `card-detail-badges`,
   `show-settings`, `authorization-status`, `show-authorization` and `on-enable`.
3. Add it to a board (Power-Ups → Custom): the connect form opens; paste an API key, then
   open a card and click Share to social.
4. Listing: privacy URL `https://so-me.studio/trello/privacy.html`. Atlassian reviews it.

## License

MIT
