import { normalizeInput, generateBlessings, defaultForm } from "./blessings.js";
import { renderPage, CONTENT_SECURITY_POLICY } from "./template.js";
import { APP_CSS, APP_JS } from "./assets.js";

const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Content-Security-Policy": CONTENT_SECURITY_POLICY,
};

function htmlResponse(html, status = 200) {
  return new Response(html, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      ...SECURITY_HEADERS,
    },
  });
}

function assetResponse(body, contentType) {
  return new Response(body, {
    headers: {
      "Content-Type": contentType,
      ...SECURITY_HEADERS,
    },
  });
}

function textResponse(message, status, extraHeaders = {}) {
  return new Response(message, {
    status,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      ...SECURITY_HEADERS,
      ...extraHeaders,
    },
  });
}

async function handlePost(request) {
  let raw;
  try {
    const formData = await request.formData();
    raw = Object.fromEntries(formData);
  } catch {
    return htmlResponse(
      renderPage({
        form: defaultForm(),
        error: "Invalid form submission.",
      }),
      400,
    );
  }

  const { form, values, errors, valid } = normalizeInput(raw);

  if (!valid) {
    return htmlResponse(
      renderPage({
        form,
        error: errors.join(" "),
      }),
      400,
    );
  }

  const output = generateBlessings(values);
  return htmlResponse(renderPage({ form, output }));
}

export default {
  async fetch(request) {
    const url = new URL(request.url);

    if (url.pathname === "/assets/app.css") {
      if (request.method !== "GET") {
        return textResponse("Method Not Allowed", 405, { Allow: "GET" });
      }
      return assetResponse(APP_CSS, "text/css; charset=utf-8");
    }

    if (url.pathname === "/assets/app.js") {
      if (request.method !== "GET") {
        return textResponse("Method Not Allowed", 405, { Allow: "GET" });
      }
      return assetResponse(APP_JS, "text/javascript; charset=utf-8");
    }

    if (url.pathname === "/") {
      if (request.method === "GET") {
        return htmlResponse(renderPage({ form: defaultForm() }));
      }
      if (request.method === "POST") {
        return handlePost(request);
      }
      return textResponse("Method Not Allowed", 405, { Allow: "GET, POST" });
    }

    return textResponse("Not Found", 404);
  },
};
