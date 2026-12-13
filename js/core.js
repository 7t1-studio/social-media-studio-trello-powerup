/* Social media studio Power-Up: pure helpers shared by the pages (and tested in Node). */
(function (root) {
  var API = 'https://api.so-me.studio';
  var SECRET = 'social-media-studio-api-key';

  // Caption limits the API refuses past (characters; X counts some twice, the API decides).
  var LIMITS = {
    TWITTER: 280, BLUESKY: 300, THREADS: 500, MASTODON: 500, LINKEDIN: 3000, LINKEDIN_PAGE: 3000,
    FACEBOOK: 63206, DISCORD: 2000, GOOGLE_MY_BUSINESS: 1500, SLACK: 40000,
  };
  // Platforms that publish a text-only post.
  var TEXT_PLATFORMS = Object.keys(LIMITS);
  var LABELS = {
    TWITTER: 'X', LINKEDIN: 'LinkedIn', LINKEDIN_PAGE: 'LinkedIn Page', FACEBOOK: 'Facebook', THREADS: 'Threads',
    BLUESKY: 'Bluesky', MASTODON: 'Mastodon', DISCORD: 'Discord', SLACK: 'Slack', GOOGLE_MY_BUSINESS: 'Google Business',
  };

  function apiError(status, body) {
    var text = '';
    try {
      var parsed = JSON.parse(body);
      var raw = parsed.customerMessage || parsed.fallbackMessage || parsed.message;
      text = Array.isArray(raw) ? raw.join('; ') : raw || '';
    } catch (e) {
      text = '';
    }
    if (status === 401) return 'The Social media studio API key was refused. Set it again in the Power-Up settings.';
    if (status === 429) return 'Rate limit reached. Try again in a minute.';
    return text || 'HTTP ' + status;
  }

  function request(fetchImpl, key, method, path, body) {
    return fetchImpl(API + path, {
      method: method,
      headers: Object.assign(
        { 'X-API-Key': key, Accept: 'application/json' },
        body ? { 'Content-Type': 'application/json' } : {}
      ),
      body: body ? JSON.stringify(body) : undefined,
    }).then(function (response) {
      return response.text().then(function (text) {
        if (!response.ok) {
          var error = new Error(apiError(response.status, text));
          error.status = response.status;
          throw error;
        }
        return text ? JSON.parse(text) : {};
      });
    });
  }

  /** The card as post text: name, description (trimmed to fit), link. */
  function cardText(card, platform) {
    var limit = LIMITS[platform] || 3000;
    var name = String(card.name || '').trim();
    var desc = String(card.desc || '').trim();
    var url = String(card.url || '').trim();
    var tail = url ? '\n\n' + url : '';
    var head = desc ? name + '\n\n' + desc : name;
    var room = limit - Array.from(tail).length;
    var chars = Array.from(head);
    if (chars.length > room) head = chars.slice(0, Math.max(0, room - 1)).join('').trimEnd() + '…';
    return head + tail;
  }

  /** ISO time with the offset of this computer, from a datetime-local value. */
  function localIso(value, offsetMinutes) {
    var offset = offsetMinutes === undefined ? -new Date(value).getTimezoneOffset() : offsetMinutes;
    var pad = function (n) {
      return String(Math.floor(Math.abs(n))).padStart(2, '0');
    };
    return value + ':00' + (offset >= 0 ? '+' : '-') + pad(offset / 60) + ':' + pad(offset % 60);
  }

  /** datetime-local value for a date (the card's due date), in local time. */
  function toLocalInput(date) {
    var d = new Date(date);
    if (isNaN(d.getTime())) return '';
    var pad = function (n) {
      return String(n).padStart(2, '0');
    };
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  /** Badge for the posts saved on a card. */
  function badgeFor(posts) {
    if (!posts || !posts.length) return null;
    var last = posts[posts.length - 1];
    var scheduled = last.status === 'SCHEDULED';
    return {
      text: (scheduled ? 'Scheduled' : 'Shared') + (posts.length > 1 ? ' ×' + posts.length : ''),
      color: scheduled ? 'blue' : last.status === 'FAILED' ? 'red' : 'green',
    };
  }

  var core = {
    API: API, SECRET: SECRET, LIMITS: LIMITS, TEXT_PLATFORMS: TEXT_PLATFORMS, LABELS: LABELS,
    apiError: apiError, request: request, cardText: cardText, localIso: localIso,
    toLocalInput: toLocalInput, badgeFor: badgeFor,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = core;
  else root.SMS = core;
})(this);
