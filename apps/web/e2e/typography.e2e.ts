import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { marked } from "marked";

const ui = (file: string) =>
  readFileSync(new URL("../../../packages/ui/" + file, import.meta.url), "utf8");

const branch = "release".repeat(12);
const html = `<h2>Preview</h2><p>Build <a href="/">${branch}</a>.</p>
  <pre><code>deploy ${branch}</code></pre>
  <table><thead><tr><th>Branch</th></tr></thead><tbody><tr><td>${branch}</td></tr></tbody></table>`;
const markdown = marked.parse(
  `## Preview

Build [${branch}](/).

    deploy ${branch}

| Branch |
| --- |
| ${branch} |`,
  { async: false },
);

for (const scheme of ["light", "dark"] as const) {
  test(`HTML and Markdown share scoped typography at 200% text size (${scheme})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    await page.emulateMedia({ colorScheme: scheme });
    await page.setContent(`<!doctype html>
      <style>${ui("src/themes/default.css")}</style>
      <style>
        html { font-size: 200%; }
        article { --lu-font-body: sans-serif; --lu-font-code: monospace; }
        #markdown { --lu-font-heading: serif; }
      </style>
      <article class="lu-prose">${html}</article>
      <article id="markdown" class="lu-prose" dir="rtl">${markdown}</article>`);

    for (const article of await page.locator("article").all()) {
      await expect(article.locator("h2")).toHaveCSS("font-size", "60px");
      await expect(article.locator("p")).toHaveCSS("line-height", "48px");
      await expect(article.locator("a")).toHaveCSS("text-decoration-line", "underline");
      await expect(article.locator("code")).toHaveCSS("font-family", "monospace");
      for (const surface of ["table", "pre"]) {
        const box = article.locator(surface);
        await expect(box).toHaveCSS("overflow-x", "auto");
        expect(await box.evaluate((node) => node.scrollWidth > node.clientWidth)).toBe(true);
      }
    }
    await expect(page.locator("h2").first()).toHaveCSS("font-family", "sans-serif");
    await expect(page.locator("h2").last()).toHaveCSS("font-family", "serif");
    await page.keyboard.press("Tab");
    await expect(page.locator("a").first()).toHaveCSS("outline-width", "2px");
    expect(await page.locator("html").evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
      true,
    );
  });
}

test("copied typography keeps native semantics, app overrides and embedded controls", async ({
  page,
}) => {
  await page.setContent(`<!doctype html>
    <style>${ui("themed/tokens.css")}${ui("themed/button.css")}${ui("themed/typography.css")}</style>
    <style>
      main { --lu-font-body: serif; --lu-font-heading: sans-serif; --lu-text-size: 1.25rem; }
      .lu-text { line-height: 2; }
    </style>
    <main>
      <h2 class="lu-h4">Build</h2>
      <p class="lu-text">Run <code class="lu-code">build</code>.</p>
      <code>Outside</code>
      <article class="lu-prose">
        <p><code>Inside</code></p>
        <div class="lu-not-prose">
          <div><code>Nested</code></div>
          <button class="lu-button">Deploy</button>
        </div>
      </article>
    </main>`);

  const title = page.getByRole("heading", { level: 2 });
  await expect(title).toHaveCSS("font-size", "25px");
  await expect(title).toHaveCSS("font-family", "sans-serif");
  await expect(page.locator(".lu-text")).toHaveCSS("line-height", "40px");
  for (const text of ["Outside", "Nested"]) {
    await expect(page.getByText(text, { exact: true })).toHaveCSS("padding-inline-start", "0px");
  }
  for (const code of await page.locator(".lu-code, article > p code").all()) {
    await expect(code).toHaveCSS("font-size", "18px");
    await expect(code).not.toHaveCSS("padding-inline-start", "0px");
  }
  const button = page.getByRole("button");
  await expect(button).toHaveCSS("font-family", "serif");
  await expect(button).toHaveCSS("font-size", "14px");
  await page.keyboard.press("Tab");
  await expect(button).toHaveCSS("outline-width", "2px");
});
