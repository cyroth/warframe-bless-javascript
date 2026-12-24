import {
  BLESS_TYPES,
  REGIONS,
  RELAYS,
  RELAY_INSTANCES,
  BACKUP_FIELD,
  defaultForm,
} from "./blessings.js";
import { THEME_INIT_SCRIPT } from "./assets.js";

export const THEME_SCRIPT_HASH =
  "sha256-h+7aXIvghFLWtJO1x2l3kBZOuGEx1FPdojtT/6627wM=";

export const CONTENT_SECURITY_POLICY = [
  "default-src 'none'",
  `script-src 'self' '${THEME_SCRIPT_HASH}'`,
  "style-src 'self'",
  "img-src 'self' data:",
  "connect-src 'self'",
  "base-uri 'none'",
  "form-action 'self'",
].join("; ");

export function escapeHtml(value) {
  return String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[char],
  );
}

function renderOptions(options, selectedValue) {
  return options
    .map(
      ({ value, label }) =>
        `<option value="${escapeHtml(value)}"${
          value === selectedValue ? " selected" : ""
        }>${escapeHtml(label)}</option>`,
    )
    .join("\n                  ");
}

function renderBlesserFields(form) {
  return BLESS_TYPES.map(
    (type) => `
                <div class="field">
                  <label for="${type.field}">${escapeHtml(type.name)}</label>
                  <input type="text" id="${type.field}" name="${type.field}" placeholder="Tenno" value="${escapeHtml(form[type.field] ?? "")}" autocomplete="off" autocapitalize="off" spellcheck="false">
                </div>`,
  ).join("");
}

function renderOutput(output) {
  if (!output || output.length === 0) return "";

  const items = output
    .map((line, index) => {
      const id = `output-line-${index}`;
      const labelId = `${id}-label`;
      const divider =
        index < output.length - 1
          ? '\n              <hr class="divider" aria-hidden="true">'
          : "";
      return `
            <div class="output-item">
              <span id="${labelId}" class="output-label">${escapeHtml(line.label)}</span>
              <div class="output-row">
                <code id="${id}" class="output-code" aria-labelledby="${labelId}" tabindex="0">${escapeHtml(line.content)}</code>
                <button type="button" class="btn btn-sm copy-btn" data-target="${id}" aria-label="Copy ${escapeHtml(line.label)}">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" aria-hidden="true" focusable="false" viewBox="0 0 16 16">
                    <path d="M4 1.5H3a2 2 0 0 0-2 2V14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V3.5a2 2 0 0 0-2-2h-1v1h1a1 1 0 0 1 1 1V14a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1h1v-1z"/>
                    <path d="M9.5 1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-3a.5.5 0 0 1-.5-.5v-1a.5.5 0 0 1 .5-.5h3zm-3-1A1.5 1.5 0 0 0 5 1.5v1A1.5 1.5 0 0 0 6.5 4h3A1.5 1.5 0 0 0 11 2.5v-1A1.5 1.5 0 0 0 9.5 0h-3z"/>
                  </svg>
                  <span class="copy-label">Copy</span>
                </button>
              </div>${divider}
            </div>`;
    })
    .join("");

  return `
      <section id="generated-output" class="output" role="region" aria-label="Generated output" tabindex="-1">
        <div class="card">
          <div class="card-body">${items}
          </div>
        </div>
        <p class="sr-only" id="copy-status" role="status" aria-live="polite"></p>
      </section>`;
}

/**
 * Render the full HTML page.
 *
 * @param {{ form?: Record<string, string>, output?: { label: string, content: string }[], error?: string }} [state]
 */
export function renderPage({
  form = defaultForm(),
  output = [],
  error = "",
} = {}) {
  const values = { ...defaultForm(), ...form };
  const errorHtml = error
    ? `\n        <div class="alert" role="alert">${escapeHtml(error)}</div>`
    : "";
  const outputHtml = renderOutput(output);
  const themeInitScript = THEME_INIT_SCRIPT;
  const relayOptions = RELAYS.map((relay) => ({
    value: relay.id,
    label: relay.name,
  }));
  const regionOptions = REGIONS.map((region) => ({
    value: region.id,
    label: region.name,
  }));
  const instanceOptions = RELAY_INSTANCES.map((instance) => ({
    value: instance,
    label: instance,
  }));

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="dark light">
    <title>Warframe Bless Helper</title>
    <script>${themeInitScript}</script>
    <link href="/assets/app.css" rel="stylesheet">
  </head>
  <body>
    <main class="container">
      <header class="page-header">
        <div>
          <h1 class="page-title">Warframe Bless Helper</h1>
          <p class="lead">Generate blessing messages for Warframe relays.</p>
        </div>
        <div class="theme-picker">
          <label for="theme-select">Theme</label>
          <select id="theme-select" name="theme">
            <option value="system">System</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </div>
      </header>${errorHtml}
      <form method="POST" autocomplete="off">
        <div class="card">
          <div class="card-header">Blessing Setup</div>
          <div class="card-body">
            <div class="grid">
              <div class="field">
                <label for="region">Region</label>
                <select id="region" name="region" required>
                  ${renderOptions(regionOptions, values.region)}
                </select>
              </div>
              <div class="field">
                <label for="relay_name">Relay Name</label>
                <select id="relay_name" name="relay_name" required>
                  ${renderOptions(relayOptions, values.relay_name)}
                </select>
              </div>
              <div class="field">
                <label for="relay_instance">Relay Instance</label>
                <select id="relay_instance" name="relay_instance" required>
                  ${renderOptions(instanceOptions, values.relay_instance)}
                </select>
              </div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">Blessers</div>
          <div class="card-body">
            <div class="grid">${renderBlesserFields(values)}
            </div>
            <div class="grid">
              <div class="field">
                <label for="${BACKUP_FIELD}">Backup</label>
                <input type="text" id="${BACKUP_FIELD}" name="${BACKUP_FIELD}" placeholder="Tenno" value="${escapeHtml(values[BACKUP_FIELD] ?? "")}" autocomplete="off" autocapitalize="off" spellcheck="false">
              </div>
            </div>
          </div>
        </div>

        <div class="submit-row">
          <button type="submit" class="btn btn-primary btn-lg">Generate</button>
        </div>
      </form>${outputHtml}
    </main>

    <footer class="footer">
      <div class="container">
        <a href="https://github.com/cyroth/warframe-bless-javascript" target="_blank" rel="noopener noreferrer">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
            <path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.19 0 .21.15.46.55.38C13.71 14.53 16 11.54 16 8c0-4.42-3.58-8-8-8z"/>
          </svg>
          Source on GitHub
        </a>
      </div>
    </footer>

    <script src="/assets/app.js" defer></script>
  </body>
</html>
`;
}
