/* global TrelloPowerUp, SMS */
var GLYPH = new URL('./img/glyph.svg', window.location.href).href;
var ICON = new URL('./img/icon-128.png', window.location.href).href;

function openShare(t) {
  return t.modal({
    url: './share.html',
    title: 'Share with Social media studio',
    height: 560,
    accentColor: '#111111',
  });
}

// The connect form. A popup needs the click that opened it; on enable there is
// none, so that one is a modal (settings.js closes whichever it is in).
function openConnect(t, asModal) {
  if (asModal) {
    return t.modal({
      url: './settings.html',
      title: 'Connect Social media studio',
      height: 320,
      args: { modal: true },
      accentColor: '#111111',
    });
  }
  return t.popup({ title: 'Social media studio', url: './settings.html', height: 260 });
}

function storedKey(t) {
  // Never let a storage error leave Trello waiting on us.
  return t.loadSecret(SMS.SECRET).catch(function () {
    return null;
  });
}

TrelloPowerUp.initialize(
  {
    'card-buttons': function () {
      return [{ icon: GLYPH, text: 'Share to social', callback: openShare, condition: 'edit' }];
    },
    'card-badges': function (t) {
      return t.get('card', 'shared', 'posts', []).then(function (posts) {
        var badge = SMS.badgeFor(posts);
        return badge ? [{ icon: GLYPH, text: badge.text, color: badge.color }] : [];
      });
    },
    'card-detail-badges': function (t) {
      return t.get('card', 'shared', 'posts', []).then(function (posts) {
        var badge = SMS.badgeFor(posts);
        return badge
          ? [{ title: 'Social media studio', text: badge.text, color: badge.color, callback: openShare }]
          : [];
      });
    },
    'show-settings': function (t) {
      return openConnect(t, false);
    },
    'authorization-status': function (t) {
      return storedKey(t).then(function (key) {
        return { authorized: !!key };
      });
    },
    'show-authorization': function (t) {
      return openConnect(t, false);
    },
    'on-enable': function (t) {
      return storedKey(t).then(function (key) {
        return key ? null : openConnect(t, true);
      });
    },
  },
  { appName: 'Social media studio', appAuthor: 'Seventy One Studio', helpfulStacks: false }
);
