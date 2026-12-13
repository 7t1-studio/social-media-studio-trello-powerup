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
      return t.popup({ title: 'Social media studio', url: './settings.html', height: 220 });
    },
    'authorization-status': function (t) {
      return t.loadSecret(SMS.SECRET).then(function (key) {
        return { authorized: !!key };
      });
    },
    'show-authorization': function (t) {
      return t.popup({ title: 'Connect Social media studio', url: './settings.html', height: 220 });
    },
  },
  { appName: 'Social media studio', appAuthor: 'Seventy One Studio', helpfulStacks: false, icon: ICON }
);
