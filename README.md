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
popup, `js/core.js` the shared helpers (`npm test`). It calls `https://api.so-me.studio/v1`
directly with the API key. Privacy: [privacy.html](privacy.html).

Text posts only for now: Trello attachment downloads need a Trello token.

## Host and register

1. GitHub Pages serves this repository at `https://7t1-studio.github.io/social-media-studio-trello-powerup/`.
2. In https://trello.com/power-ups/admin, pick a Trello Workspace, **New**: name "Social media
   studio", iframe connector URL the address above (`index.html`), author Seventy One Studio,
   support email support@so-me.studio. Turn on the capabilities `card-buttons`, `card-badges`,
   `card-detail-badges`, `show-settings`, `authorization-status` and `show-authorization`.
3. Add it to a board (Power-Ups → Custom) and try a card.
4. To list it in the public directory, use the Power-Up admin's listing form (description,
   icon, privacy URL `…/privacy.html`, screenshots). Atlassian reviews it; listing is free.

## License

MIT
