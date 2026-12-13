/* DataVanta — progressive enhancement only.
   The site is fully usable without JavaScript (the form falls back to a normal POST). */
(function () {
  'use strict';

  // Keep the footer year current.
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  var form = document.getElementById('contact-form');
  var status = document.getElementById('form-status');
  if (!form || !status || !window.fetch) return;

  var button = form.querySelector('button[type="submit"]');
  var EMAIL = 'datavanta@outlook.com';

  function setStatus(message, kind) {
    status.textContent = message;
    status.className = 'form-status' + (kind ? ' form-status--' + kind : '');
  }

  // Last-resort fallback: open the visitor's email app with their message filled in.
  function mailtoFallback(data) {
    var body = 'Name: ' + (data.get('name') || '') +
      '\nOrganization: ' + (data.get('organization') || '') +
      '\nEmail: ' + (data.get('email') || '') +
      '\n\n' + (data.get('message') || '');
    var href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Quote request from website') +
      '&body=' + encodeURIComponent(body);
    status.className = 'form-status form-status--error';
    status.textContent = '';
    status.appendChild(document.createTextNode('We could not send your request automatically. '));
    var link = document.createElement('a');
    link.href = href;
    link.textContent = 'Click here to email it to us instead';
    status.appendChild(link);
    status.appendChild(document.createTextNode(', or write to ' + EMAIL + '.'));
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    var data = new FormData(form);
    if (data.get('bot-field')) return; // honeypot: silently drop bots

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    button.disabled = true;
    setStatus('Sending your request…', '');

    var endpoint = form.getAttribute('data-endpoint') || form.getAttribute('action') || '/';

    fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Accept': 'application/json' },
      body: new URLSearchParams(data).toString()
    }).then(function (response) {
      if (!response.ok) throw new Error('HTTP ' + response.status);
      form.reset();
      setStatus('Thank you. We have received your request and will reply with next steps and a quote.', 'ok');
    }).catch(function () {
      mailtoFallback(data);
    }).then(function () {
      button.disabled = false;
    });
  });
})();
