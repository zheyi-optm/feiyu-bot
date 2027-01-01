(function () {
  'use strict';

  var launcherForm = document.getElementById('launcher-form');
  var launcherInput = document.getElementById('launcher-url');
  var launcherError = document.getElementById('launcher-error');
  var launcherSubmit = launcherForm ? launcherForm.querySelector('button[type="submit"]') : null;

  function setLauncherError(message) {
    if (!launcherError) return;
    launcherError.textContent = message || '';
    launcherError.hidden = !message;
    if (launcherInput) {
      if (message) launcherInput.setAttribute('aria-invalid', 'true');
      else launcherInput.removeAttribute('aria-invalid');
    }
  }

  if (launcherForm) {
    launcherInput.addEventListener('input', function () { setLauncherError(''); });
    launcherForm.addEventListener('submit', function (event) {
      event.preventDefault();
      setLauncherError('');
      var raw = launcherInput.value.trim();
      if (!raw) {
        setLauncherError('请先填写电脑的 HTTPS 地址。');
        launcherInput.focus();
        return;
      }
      var url;
      try {
        url = new URL(raw);
      } catch (error) {
        setLauncherError('地址格式不对，请填完整的 https://…:9443/ 地址。');
        launcherInput.focus();
        return;
      }
      if (url.protocol !== 'https:') {
        setLauncherError('只能打开 https:// 地址（推荐 Tailscale Serve HTTPS 9443）。');
        launcherInput.focus();
        return;
      }
      if (!url.hostname) {
        setLauncherError('地址里缺少电脑的域名或 IP。');
        launcherInput.focus();
        return;
      }
      if (url.username || url.password) {
        setLauncherError('地址里不要带用户名或密码。');
        launcherInput.focus();
        return;
      }
      if (launcherSubmit) {
        launcherSubmit.disabled = true;
        launcherSubmit.textContent = '正在前往…';
      }
      window.location.assign(url.href);
      window.setTimeout(function () {
        if (launcherSubmit) {
          launcherSubmit.disabled = false;
          launcherSubmit.textContent = '打开网页版';
        }
      }, 2500);
    });
  }

  function text(selector, value) {
    if (!value) return;
    document.querySelectorAll(selector).forEach(function (node) { node.textContent = value; });
  }

  function formatSize(bytes) {
    if (!Number.isFinite(Number(bytes))) return '';
    var kb = Number(bytes) / 1024;
    return kb >= 1024 ? (kb / 1024).toFixed(1) + ' MB' : Math.round(kb) + ' KB';
  }

  function formatDate(value) {
    if (!value) return '';
    var match = /^(\d{4}-\d{2}-\d{2})/.exec(String(value));
    return match ? match[1] : String(value);
  }

  function applyVersion(v) {
    if (!v || typeof v !== 'object') return;
    var version = v.versionName ? 'v' + String(v.versionName).replace(/^v/i, '') : '';
    text('[data-version]', version);
    if (v.size) text('[data-size]', '约 ' + formatSize(v.size));
    if (v.minPluginVersion) text('[data-plugin]', String(v.minPluginVersion) + '+');
    if (v.builtAt) text('[data-date]', formatDate(v.builtAt));
    if (v.sha256) text('[data-sha]', String(v.sha256));
    if (v.signerSha256) text('[data-signer]', String(v.signerSha256));
    if (Array.isArray(v.notes) && v.notes.length) {
      var list = document.querySelector('[data-notes]');
      if (list) {
        list.replaceChildren();
        v.notes.forEach(function (note) {
          var li = document.createElement('li');
          li.textContent = String(note);
          list.appendChild(li);
        });
      }
    }
  }

  // version.json sits next to this page and is written by android/build.ps1.
  // If it cannot be read (e.g. opening index.html straight from disk), the
  // static fallback text in index.html remains usable.
  fetch('./version.json', { cache: 'no-store' })
    .then(function (response) { return response.ok ? response.json() : null; })
    .then(applyVersion)
    .catch(function () { /* static fallback */ });
})();
