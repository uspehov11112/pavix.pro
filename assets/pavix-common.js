(function () {
  function qs(sel, root) { return (root || document).querySelector(sel); }
  function qsa(sel, root) { return Array.from((root || document).querySelectorAll(sel)); }

  // Mobile nav
  qsa('.pavix-burger').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var wrap = qs('.pavix-nav-wrap');
      if (!wrap) return;
      var isOpen = wrap.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(isOpen));
      document.body.classList.toggle('pavix-nav-open', isOpen);
    });
  });

  // Close nav on link click (mobile)
  qsa('.pavix-nav-wrap a').forEach(function (a) {
    a.addEventListener('click', function () {
      var wrap = qs('.pavix-nav-wrap');
      var btn = qs('.pavix-burger');
      if (wrap && wrap.classList.contains('is-open')) {
        wrap.classList.remove('is-open');
        if (btn) btn.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('pavix-nav-open');
      }
    });
  });

  // Popup
  function openModal(modal) {
    if (!modal) return;
    modal.classList.add('is-open');
    var first = qs('input,textarea,button', modal);
    if (first) setTimeout(function(){ first.focus(); }, 0);
  }
  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove('is-open');
  }

  function getModal() { return qs('#pavixModal'); }

  // Open on links like #popup:pavix
  qsa('a[href^="#popup:pavix"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      openModal(getModal());
    });
  });

  // Also support data attribute
  qsa('[data-pavix-open-modal]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      openModal(getModal());
    });
  });

  document.addEventListener('click', function (e) {
    var modal = getModal();
    if (!modal || !modal.classList.contains('is-open')) return;
    if (e.target && (e.target.classList.contains('pavix-modal__backdrop') || e.target.closest('.pavix-modal__close'))) {
      closeModal(modal);
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var modal = getModal();
    if (modal && modal.classList.contains('is-open')) closeModal(modal);
  });

  
  // Submit handlers
  function buildMailto(to, subject, body) {
    return 'mailto:' + encodeURIComponent(to) +
      '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(body);
  }

  function formToText(form) {
    var data = new FormData(form);
    var lines = [];
    data.forEach(function (v, k) {
      var val = (v == null) ? '' : String(v).trim();
      if (!val) return;
      lines.push(k + ': ' + val);
    });
    return lines.join('\n');
  }

  qsa('.pavix-form').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      var isPopup = form.getAttribute('data-pavix-form') === 'popup' || !!form.closest('#pavixModal');
      if (isPopup) {
        e.preventDefault();
        var subject = 'Заявка с сайта PAVIX';
        var body = formToText(form);
        window.location.href = buildMailto('sale@pavix.pro', subject, body);
        var modal = getModal();
        form.reset();
        if (modal && modal.classList.contains('is-open')) closeModal(modal);
        return;
      }

      // Non-popup forms: lightweight UX (no backend)
      e.preventDefault();
      var btn = qs('button[type="submit"]', form);
      if (btn) {
        var old = btn.textContent;
        btn.textContent = 'Отправлено';
        btn.disabled = true;
        setTimeout(function(){ btn.textContent = old; btn.disabled = false; }, 1800);
      }
      form.reset();
    });
  });


  // Tilda-like configurator forms (no services connected) -> mailto sale@pavix.pro
  qsa('form.js-form-proccess').forEach(function(form){
    form.addEventListener('submit', function(e){
      // Only intercept if action is empty (static)
      var action = form.getAttribute('action') || '';
      if (action.trim() !== '') return;
      e.preventDefault();

      // Collect fields
      var lines = [];
      var fields = qsa('input, textarea, select', form);
      fields.forEach(function(el){
        var type = (el.getAttribute('type') || '').toLowerCase();
        if (type === 'submit' || type === 'button' || type === 'hidden') return;
        if (type === 'checkbox' || type === 'radio') {
          if (!el.checked) return;
        }
        var name = el.getAttribute('name') || el.getAttribute('data-field-name') || el.id || 'field';
        var val = (el.value == null) ? '' : String(el.value).trim();
        if (!val) return;
        lines.push(name + ': ' + val);
      });

      var subject = 'Заявка с конфигуратора PAVIX';
      var body = lines.join('\n');
      window.location.href = buildMailto('sale@pavix.pro', subject, body);
      form.reset();
    });
  });

})();
