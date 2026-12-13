/* global TrelloPowerUp, SMS */
var t = TrelloPowerUp.iframe();
var $ = function (id) {
  return document.getElementById(id);
};
var state = { key: '', accounts: [], card: null, busy: false, edited: false };

function say(text, kind) {
  $('status').textContent = text || '';
  $('status').className = kind || '';
}

function account() {
  var id = $('account').value;
  return state.accounts.filter(function (a) {
    return a.id === id;
  })[0];
}

function refresh() {
  var a = account();
  var limit = a && SMS.LIMITS[a.platform];
  var length = Array.from($('text').value).length;
  $('count').textContent = limit ? length + ' / ' + limit : '';
  $('count').className = limit && length > limit ? 'error' : 'muted';
  var later = $('later').checked;
  $('at').hidden = !later;
  $('send').textContent = later ? 'Schedule' : 'Publish now';
  $('send').disabled =
    state.busy || !a || !$('text').value.trim() || (limit && length > limit) || (later && !$('at').value);
}

function fillText() {
  if (state.edited || !state.card) return;
  var a = account();
  $('text').value = SMS.cardText(state.card, a ? a.platform : 'LINKEDIN');
}

function load() {
  return Promise.all([t.loadSecret(SMS.SECRET), t.card('name', 'desc', 'url', 'due')]).then(function (values) {
    state.key = values[0] || '';
    state.card = values[1];
    if (!state.key) {
      $('form').hidden = true;
      $('connect').hidden = false;
      return;
    }
    if (state.card.due) {
      $('at').value = SMS.toLocalInput(state.card.due);
      if (new Date(state.card.due).getTime() > Date.now()) $('later').checked = true;
    }
    return SMS.request(fetch.bind(window), state.key, 'GET', '/v1/accounts?limit=100').then(function (result) {
      state.accounts = (result.data || []).filter(function (a) {
        return SMS.TEXT_PLATFORMS.indexOf(a.platform) !== -1;
      });
      $('account').innerHTML = '';
      state.accounts.forEach(function (a) {
        var option = document.createElement('option');
        option.value = a.id;
        option.textContent = (SMS.LABELS[a.platform] || a.platform) + ' · ' + (a.accountName || a.userName || a.accountId);
        $('account').appendChild(option);
      });
      if (!state.accounts.length) say('Connect an account that takes text posts (X, LinkedIn, Facebook, Threads, Bluesky, Mastodon...) in Social media studio first.', 'error');
      fillText();
    });
  });
}

function send() {
  var a = account();
  var later = $('later').checked;
  var body = { text: $('text').value.trim(), socialMedia: a.platform, postType: 'TEXT', accountId: a.accountId };
  if (later) body.scheduledAt = SMS.localIso($('at').value);
  state.busy = true;
  refresh();
  say(later ? 'Scheduling...' : 'Publishing...');
  SMS.request(fetch.bind(window), state.key, 'POST', '/v1/posts', body)
    .then(function (post) {
      return t
        .get('card', 'shared', 'posts', [])
        .then(function (posts) {
          posts.push({ id: post.id, platform: a.platform, status: post.postStatus, at: body.scheduledAt || new Date().toISOString() });
          // Card storage holds 4096 characters: keep the last ten.
          return t.set('card', 'shared', 'posts', posts.slice(-10));
        })
        .then(function () {
          say((later ? 'Scheduled on ' : 'Sent to ') + (SMS.LABELS[a.platform] || a.platform) + '.', 'ok');
          setTimeout(function () {
            t.closeModal();
          }, 1200);
        });
    })
    .catch(function (error) {
      say(error.message, 'error');
      if (error.status === 401) t.clearSecret(SMS.SECRET);
    })
    .then(function () {
      state.busy = false;
      refresh();
    });
}

$('account').addEventListener('change', function () {
  fillText();
  refresh();
});
$('text').addEventListener('input', function () {
  state.edited = true;
  refresh();
});
['now', 'later', 'at'].forEach(function (id) {
  $(id).addEventListener('change', refresh);
});
$('send').addEventListener('click', send);
$('connect-save').addEventListener('click', function () {
  var key = $('connect-key').value.trim();
  if (!key) return;
  $('connect-save').disabled = true;
  say('Checking the key...');
  SMS.request(fetch.bind(window), key, 'GET', '/v1/accounts?limit=1')
    .then(function () {
      return t.storeSecret(SMS.SECRET, key);
    })
    .then(function () {
      say('');
      $('connect').hidden = true;
      $('form').hidden = false;
      return load();
    })
    .catch(function (error) {
      say(error.message, 'error');
    })
    .then(function () {
      $('connect-save').disabled = false;
      refresh();
    });
});

load()
  .catch(function (error) {
    say(error.message, 'error');
  })
  .then(refresh);
