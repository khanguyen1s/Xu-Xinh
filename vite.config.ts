import { readFile, realpath } from "node:fs/promises";
import { resolve } from "node:path";
import type { Connect } from "vite";
import { files } from "./src/data/lessonReferences.ts";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, type Plugin } from "vite";

// Chỉ phục vụ PDF trên máy chạy Vite. Không đưa tài liệu vào dist.
const localPDF: Connect.NextHandleFunction = async (req, res, next) => {
  const prefix = "/__lesson_pdf/";
  if (!req.url?.startsWith(prefix)) return next();
  const host = req.headers.host ?? "";
  if (
    req.method !== "GET" ||
    !["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(
      req.socket.remoteAddress ?? "",
    ) ||
    !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host) ||
    req.headers["sec-fetch-site"] !== "same-origin" ||
    req.headers["x-lesson-pdf"] !== "1"
  ) {
    res.writeHead(403).end();
    return;
  }
  const id = req.url.slice(prefix.length);
  if (!Object.hasOwn(files, id)) {
    res.writeHead(404).end();
    return;
  }
  try {
    const file = resolve(
      import.meta.dirname,
      "Tai-lieu-tham-khao",
      files[id as keyof typeof files].name,
    );
    if ((await realpath(file)) !== file) {
      res.writeHead(403).end();
      return;
    }
    const pdf = await readFile(file);
    if (pdf.toString("ascii", 0, 5) !== "%PDF-") {
      res.writeHead(415).end();
      return;
    }
    res
      .writeHead(200, {
        "Content-Type": "application/pdf",
        "Cache-Control": "private, no-store",
        "Cross-Origin-Resource-Policy": "same-origin",
      })
      .end(pdf);
  } catch {
    res.writeHead(404).end();
  }
};

const references: Plugin = {
  name: "local-lesson-pdfs",
  configureServer(server) {
    server.middlewares.use(localPDF);
  },
  configurePreviewServer(server) {
    server.middlewares.use(localPDF);
  },
};

// CSP chỉ chèn khi build: dev của Vite cần script inline
const csp: Plugin = {
  name: "csp",
  apply: "build",
  transformIndexHtml: () => [
    {
      tag: "meta",
      injectTo: "head-prepend",
      attrs: {
        "http-equiv": "Content-Security-Policy",
        content:
          "default-src 'self'; script-src 'self'; object-src 'none'; frame-src 'self' blob:; base-uri 'none'; connect-src 'self' https://generativelanguage.googleapis.com",
      },
    },
  ],
};

// https://vite.dev/config/
export default defineConfig({
  server: {
    fs: {
      deny: [
        ".env",
        ".env.*",
        "*.{crt,pem}",
        "**/.git/**",
        "**/Tai-lieu-tham-khao/**",
      ],
    },
  },
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    tailwindcss(),
    csp,
    references,
  ],
});
