export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('theme');if(t!=='light'&&t!=='system')t='dark';var d=t==='dark'||(t==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d);}catch(e){document.documentElement.classList.add('dark');}})();`;

export const APP_CSS = `:root {
  color-scheme: light;
  --bg: #f8f9fa;
  --text: #212529;
  --muted: #6c757d;
  --card-bg: #ffffff;
  --input-bg: #ffffff;
  --border: rgba(0, 0, 0, 0.125);
  --code-bg: rgba(0, 0, 0, 0.04);
  --primary: #0d6efd;
  --primary-hover: #0b5ed7;
  --primary-text: #ffffff;
  --outline: #6c757d;
  --outline-hover-bg: rgba(108, 117, 125, 0.1);
  --success: #198754;
  --shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
  --radius: 0.5rem;
}

.dark {
  color-scheme: dark;
  --bg: #0b1220;
  --text: #e6edf3;
  --muted: rgba(230, 237, 243, 0.65);
  --card-bg: #0f1724;
  --input-bg: #0b1220;
  --border: rgba(255, 255, 255, 0.12);
  --code-bg: rgba(255, 255, 255, 0.06);
  --primary: #3d8bfd;
  --primary-hover: #5a9cff;
  --primary-text: #ffffff;
  --outline: #8b949e;
  --outline-hover-bg: rgba(255, 255, 255, 0.08);
  --success: #3fb950;
  --shadow: 0 1px 2px rgba(0, 0, 0, 0.4);
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

html,
body {
  background: var(--bg);
  color: var(--text);
}

body {
  margin: 0;
  font-family:
    system-ui,
    -apple-system,
    'Segoe UI',
    Roboto,
    'Helvetica Neue',
    Arial,
    sans-serif;
  font-size: 1rem;
  line-height: 1.5;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

a {
  color: var(--primary);
}

.container {
  width: 100%;
  max-width: 960px;
  margin: 0 auto;
  padding: 0 1rem;
}

main.container {
  flex: 1 0 auto;
  padding-top: 2.5rem;
  padding-bottom: 2rem;
}

.page-header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.page-title {
  margin: 0;
  font-size: clamp(2rem, 5vw, 3rem);
  font-weight: 500;
  line-height: 1.15;
  letter-spacing: -0.02em;
}

.lead {
  margin: 0.25rem 0 0;
  color: var(--muted);
  font-size: 1.15rem;
}

.theme-picker {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  white-space: nowrap;
}

.theme-picker label {
  color: var(--muted);
  font-size: 0.875rem;
}

.card {
  background: var(--card-bg);
  color: var(--text);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  overflow: hidden;
}

.card + .card,
.card + form,
form > .card + .card {
  margin-top: 1.5rem;
}

.card-header {
  padding: 0.75rem 1.25rem;
  border-bottom: 1px solid var(--border);
  font-weight: 600;
}

.card-body {
  padding: 1.25rem;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1rem;
}

.grid + .grid {
  margin-top: 1rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.field label {
  font-size: 0.9rem;
  font-weight: 500;
}

input,
select {
  width: 100%;
  min-height: 2.5rem;
  padding: 0.45rem 0.75rem;
  font: inherit;
  color: var(--text);
  background-color: var(--input-bg);
  border: 1px solid var(--border);
  border-radius: 0.375rem;
  transition:
    border-color 0.15s ease,
    box-shadow 0.15s ease;
}

select {
  appearance: none;
  padding-right: 2.25rem;
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3e%3cpath fill='none' stroke='%236c757d' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='m2 5 6 6 6-6'/%3e%3c/svg%3e");
  background-repeat: no-repeat;
  background-position: right 0.75rem center;
  background-size: 16px 12px;
}

.dark select {
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3e%3cpath fill='none' stroke='%23e6edf3' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='m2 5 6 6 6-6'/%3e%3c/svg%3e");
}

input:focus-visible,
select:focus-visible,
button:focus-visible,
.output-code:focus-visible,
.output:focus-visible {
  outline: 2px solid var(--primary);
  outline-offset: 2px;
}

input:focus,
select:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 0.2rem rgba(13, 110, 253, 0.2);
  outline: none;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  padding: 0.5rem 1rem;
  font: inherit;
  font-weight: 500;
  line-height: 1.5;
  color: var(--text);
  background: transparent;
  border: 1px solid var(--outline);
  border-radius: 0.375rem;
  cursor: pointer;
  transition:
    background-color 0.15s ease,
    border-color 0.15s ease,
    color 0.15s ease;
}

.btn:hover {
  background: var(--outline-hover-bg);
}

.btn-primary {
  color: var(--primary-text);
  background: var(--primary);
  border-color: var(--primary);
}

.btn-primary:hover {
  background: var(--primary-hover);
  border-color: var(--primary-hover);
}

.btn-sm {
  padding: 0.25rem 0.6rem;
  font-size: 0.875rem;
  flex: 0 0 auto;
}

.btn-lg {
  padding: 0.65rem 1.4rem;
  font-size: 1.1rem;
}

.btn.copied {
  color: var(--success);
  border-color: var(--success);
}

.submit-row {
  margin-top: 1.5rem;
}

.alert {
  margin-bottom: 1rem;
  padding: 0.75rem 1rem;
  color: #842029;
  background: #f8d7da;
  border: 1px solid #f5c2c7;
  border-radius: var(--radius);
}

.dark .alert {
  color: #ffb3ba;
  background: rgba(220, 53, 69, 0.15);
  border-color: rgba(220, 53, 69, 0.4);
}

.output {
  margin-top: 2rem;
}

.output-item + .output-item {
  margin-top: 0.75rem;
}

.output-label {
  display: block;
  margin-bottom: 0.25rem;
  color: var(--muted);
  font-size: 0.85rem;
}

.output-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.output-code {
  flex: 1 1 auto;
  min-width: 0;
  padding: 0.2rem 0.35rem;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.9rem;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  background: var(--code-bg);
  border-radius: 0.25rem;
}

.divider {
  margin: 0.75rem 0;
  border: 0;
  border-top: 1px solid var(--border);
}

.footer {
  flex-shrink: 0;
  padding: 1rem 0;
  color: var(--muted);
  font-size: 0.875rem;
  text-align: center;
}

.footer a {
  color: var(--muted);
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
}

.footer a:hover {
  color: var(--text);
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.clipboard-helper {
  position: fixed;
  top: 0;
  left: 0;
  width: 1px;
  height: 1px;
  padding: 0;
  opacity: 0;
  pointer-events: none;
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
`;

export const APP_JS = `(function () {
  var root = document.documentElement;
  var themeSelect = document.getElementById('theme-select');
  var media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function storedTheme() {
    try {
      var value = localStorage.getItem('theme');
      if (value === 'light' || value === 'system' || value === 'dark') return value;
    } catch (e) {}
    return 'dark';
  }

  function applyTheme(theme) {
    var dark = theme === 'dark' || (theme === 'system' && media && media.matches);
    root.classList.toggle('dark', dark);
  }

  if (themeSelect) {
    themeSelect.value = storedTheme();
    themeSelect.addEventListener('change', function () {
      applyTheme(themeSelect.value);
      try {
        localStorage.setItem('theme', themeSelect.value);
      } catch (e) {}
    });
  }

  if (media) {
    var onSchemeChange = function () {
      if (storedTheme() === 'system') applyTheme('system');
    };
    if (media.addEventListener) media.addEventListener('change', onSchemeChange);
    else if (media.addListener) media.addListener(onSchemeChange);
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var helper = document.createElement('textarea');
      helper.value = text;
      helper.setAttribute('readonly', '');
      helper.className = 'clipboard-helper';
      document.body.appendChild(helper);
      helper.select();
      var ok = false;
      try {
        ok = document.execCommand('copy');
      } catch (e) {}
      helper.remove();
      if (ok) resolve();
      else reject(new Error('Copy command failed'));
    });
  }

  var status = document.getElementById('copy-status');

  document.querySelectorAll('.copy-btn').forEach(function (button) {
    button.addEventListener('click', function () {
      var targetId = button.dataset.target;
      var target = targetId ? document.getElementById(targetId) : null;
      if (!target) return;
      var copyLabel = button.querySelector('.copy-label');
      var lineLabel = document.getElementById(targetId + '-label');
      var labelText = lineLabel ? lineLabel.textContent : 'text';

      copyText(target.innerText)
        .then(function () {
          button.classList.add('copied');
          if (copyLabel) copyLabel.textContent = 'Copied!';
          if (status) status.textContent = 'Copied to clipboard: ' + labelText;
          window.setTimeout(function () {
            button.classList.remove('copied');
            if (copyLabel) copyLabel.textContent = 'Copy';
          }, 1500);
        })
        .catch(function (error) {
          console.error('Failed to copy: ', error);
          if (status) status.textContent = 'Copy failed. Select the text and copy manually.';
        });
    });
  });

  var output = document.getElementById('generated-output');
  if (output) {
    window.requestAnimationFrame(function () {
      try {
        output.scrollIntoView({ behavior: 'smooth', block: 'center' });
        output.focus({ preventScroll: true });
      } catch (e) {
        output.scrollIntoView();
        output.focus();
      }
    });
  }
})();`;
