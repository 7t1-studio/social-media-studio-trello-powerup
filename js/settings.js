/* global TrelloPowerUp, SMS */
var t = TrelloPowerUp.iframe();
var $ = function (id) {
  return document.getElementById(id);
};
// Opened as a modal on enable, as a popup from the settings and authorize prompts.
var inModal = !!t.arg('modal');

function say(text, kind) {
  $('status').textContent = text || '';
  $('status').className = kind || '';
}

function fit() {
  if (!inModal) Promise.resolve(t.sizeTo('body')).catch(function () {});
}

function close() {
  return inModal ? t.closeModal() : t.closePopup();
}

if (inModal) $('later').hidden = false;
fit();

t.loadSecret(SMS.SECRET)
  .catch(function () {
    return null;
  })
  .then(function (key) {
    $('state').textContent = key ? 'Connected. Paste a new key to replace it.' : 'Not connected yet.';
    $('remove').hidden = !key;
    fit();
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
      say('Connected. Open a card and click Share to social.', 'ok');
      setTimeout(close, 1200);
    })
    .catch(function (error) {
      say(error.message, 'error');
    })
    .then(function () {
      $('save').disabled = false;
      fit();
    });
});

$('remove').addEventListener('click', function () {
  t.clearSecret(SMS.SECRET).then(close);
});

$('later').addEventListener('click', close);
