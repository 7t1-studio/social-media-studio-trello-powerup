/* global TrelloPowerUp, SMS */
var t = TrelloPowerUp.iframe();
var $ = function (id) {
  return document.getElementById(id);
};

function say(text, kind) {
  $('status').textContent = text || '';
  $('status').className = kind || '';
}

t.loadSecret(SMS.SECRET).then(function (key) {
  $('state').textContent = key ? 'Connected. Paste a new key to replace it.' : 'Not connected yet.';
  $('remove').hidden = !key;
  t.sizeTo('body');
});

$('save').addEventListener('click', function () {
  var key = $('key').value.trim();
  if (!key) return say('Paste your API key.', 'error');
  $('save').disabled = true;
  say('Checking the key...');
  SMS.request(fetch.bind(window), key, 'GET', '/v1/accounts?limit=1')
    .then(function () {
      return t.storeSecret(SMS.SECRET, key);
    })
    .then(function () {
      say('Connected.', 'ok');
      setTimeout(function () {
        t.closePopup();
      }, 700);
    })
    .catch(function (error) {
      say(error.message, 'error');
    })
    .then(function () {
      $('save').disabled = false;
      t.sizeTo('body');
    });
});

$('remove').addEventListener('click', function () {
  t.clearSecret(SMS.SECRET).then(function () {
    t.closePopup();
  });
});
