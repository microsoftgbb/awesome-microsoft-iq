import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { runInNewContext } from "node:vm";

const source = await readFile(new URL("site.js", import.meta.url), "utf8");
const catalog = JSON.parse(await readFile(new URL("catalog.json", import.meta.url), "utf8"));

function fixture() {
  const control = () => ({
    value: "", checked: false, hidden: true, textContent: "", events: {},
    addEventListener(event, callback) { this.events[event] = callback; },
    focus() { this.focused = true; }
  });
  const controls = Object.fromEntries(
    ["#search", "#category", "#type", "#featured", "#reset", "#result-count", "#empty", ".controls"]
      .map((selector) => [selector, control()])
  );
  const sections = catalog.categories.map((category) => ({
    id: category.id, hidden: false,
    resources: category.resources.map((resource) => ({
      textContent: `${resource.title} ${resource.description} ${resource.type} ${new URL(resource.url).hostname}`,
      dataset: { type: resource.type, featured: String(Boolean(resource.featured)) },
      hidden: false
    })),
    querySelector() { return { textContent: category.title }; },
    querySelectorAll() { return this.resources; }
  }));
  const links = catalog.categories.map((category) => ({ ...control(), hash: `#${category.id}` }));
  const resources = sections.flatMap((section) => section.resources);
  const document = {
    querySelector(selector) {
      assert.ok(controls[selector], `Unexpected selector: ${selector}`);
      return controls[selector];
    },
    querySelectorAll(selector) {
      if (selector === ".category") return sections;
      if (selector === ".resource") return resources;
      if (selector === "nav a, .context-layer") return links;
      throw new Error(`Unexpected selector: ${selector}`);
    }
  };
  runInNewContext(source, { document });
  return {
    controls, sections, links, resources,
    change(selector, value) {
      controls[selector].value = value;
      controls[selector].events[selector === "#search" ? "input" : "change"]();
    },
    visible() { return resources.filter((resource) => !resource.hidden); }
  };
}

test("search combines case-insensitive terms with category, type, and recommended filters", () => {
  const page = fixture();
  page.change("#search", "  WORK   IQ  ");
  page.change("#category", "work-iq");
  page.change("#type", "Tool");
  page.controls["#featured"].checked = true;
  page.controls["#featured"].events.change();
  assert.equal(page.visible().length, 1);
  assert.match(page.visible()[0].textContent, /Work IQ MCP server, CLI, and plugins/);
  assert.equal(page.sections.filter((section) => !section.hidden).length, 1);
  assert.equal(page.controls[".controls"].hidden, false);
});

test("empty results hide categories, and reset restores all resources and keyboard focus", () => {
  const page = fixture();
  page.change("#search", "no-such-resource-9284");
  assert.equal(page.visible().length, 0);
  assert.equal(page.controls["#empty"].hidden, false);
  assert.ok(page.sections.every((section) => section.hidden));
  assert.match(page.controls["#result-count"].textContent, /^0 of \d+ resources$/);
  page.controls["#reset"].events.click();
  assert.equal(page.visible().length, page.resources.length);
  assert.equal(page.controls["#empty"].hidden, true);
  assert.equal(page.controls["#search"].focused, true);
});

test("category navigation clears conflicting filters before jumping to its section", () => {
  const page = fixture();
  page.change("#search", "unmatched term");
  page.change("#type", "Community");
  page.controls["#featured"].checked = true;
  const index = catalog.categories.findIndex((category) => category.id === "business-plugins");
  page.links[index].events.click();
  assert.equal(page.visible().length, catalog.categories[index].resources.length);
  assert.equal(page.sections[index].hidden, false);
  assert.equal(page.controls["#category"].value, "business-plugins");
});

test("generated Markdown and HTML include every resource and working category anchors", async () => {
  const [html, markdown] = await Promise.all(
    ["index.html", "README.md"].map((file) => readFile(new URL(file, import.meta.url), "utf8"))
  );
  const escape = (text) => text.replaceAll("&", "&amp;").replaceAll('"', "&quot;");
  for (const category of catalog.categories) {
    assert.ok(html.includes(`id="${category.id}"`));
    assert.ok(markdown.includes(`<a id="${category.id}"></a>`));
    for (const resource of category.resources) {
      assert.ok(html.includes(`href="${escape(resource.url)}"`), resource.url);
      assert.ok(markdown.includes(`](${resource.url})`), resource.url);
    }
  }
  for (const match of html.matchAll(/href="#([^"]+)"/g)) {
    assert.ok(html.includes(`id="${match[1]}"`), `Missing anchor: ${match[1]}`);
  }
  assert.equal((html.match(/class="resource"/g) ?? []).length, catalog.categories.flatMap((category) => category.resources).length);
  const footer = html.slice(html.indexOf("<footer>"), html.indexOf("</footer>"));
  assert.ok(html.indexOf("<footer>") > html.indexOf("</main>"));
  assert.ok(footer.includes('Curated by the IQ Global Black Belt team at Microsoft - Contact <a href="mailto:diego.casati@microsoft.com">Diego Casati</a>'));
  assert.ok(!footer.includes(">diego.casati@microsoft.com<"));
});

test("spotlights precede the directory and preserve ordered deep links in both formats", async () => {
  const [html, markdown] = await Promise.all(
    ["index.html", "README.md"].map((file) => readFile(new URL(file, import.meta.url), "utf8"))
  );
  const spotlightHtml = html.slice(html.indexOf('<section class="spotlight"'), html.indexOf('<section class="interactive-experiences"'));
  const spotlightMarkdown = markdown.slice(markdown.indexOf("## In the spotlight"), markdown.indexOf("## Playgrounds and interactive experiences"));
  const highlights = catalog.categories.flatMap((category) => category.resources)
    .filter((resource) => resource.spotlight !== undefined).sort((a, b) => a.spotlight - b.spotlight);
  assert.equal(highlights.length, 6);
  const iqCentral = highlights.find((resource) => resource.url === "https://aka.ms/IQcentral");
  assert.ok(iqCentral);
  assert.match(iqCentral.description, /Requires sign-in and appropriate organizational access/);
  let htmlPosition = -1;
  let markdownPosition = -1;
  for (const resource of highlights) {
    const nextHtml = spotlightHtml.indexOf(`href="${resource.url.replaceAll("&", "&amp;")}"`);
    const nextMarkdown = spotlightMarkdown.indexOf(`**[${resource.title}](${resource.url})**`);
    assert.ok(nextHtml > htmlPosition, `Missing or unordered spotlight: ${resource.title}`);
    assert.ok(nextMarkdown > markdownPosition, `Missing or unordered Markdown spotlight: ${resource.title}`);
    htmlPosition = nextHtml;
    markdownPosition = nextMarkdown;
  }
});

test("interactive experiences follow spotlights and include direct links and access boundaries", async () => {
  const [html, markdown] = await Promise.all(
    ["index.html", "README.md"].map((file) => readFile(new URL(file, import.meta.url), "utf8"))
  );
  const htmlStart = html.indexOf('<section class="interactive-experiences"');
  const markdownStart = markdown.indexOf("## Playgrounds and interactive experiences");
  assert.ok(htmlStart > html.indexOf('<section class="spotlight"'));
  assert.ok(markdownStart > markdown.indexOf("## In the spotlight"));
  assert.ok(htmlStart < html.indexOf('<div class="layout">'));
  assert.ok(markdownStart < markdown.indexOf("## Contents"));
  const htmlSection = html.slice(htmlStart, html.indexOf('<div class="layout">'));
  const markdownSection = markdown.slice(markdownStart, markdown.indexOf("## Contents"));
  const interactives = catalog.categories.flatMap((category) => category.resources).filter((resource) => resource.interactive);
  assert.ok(interactives.length > 0);
  for (const resource of interactives) {
    const url = resource.interactive.url ?? resource.url;
    assert.ok(htmlSection.includes(`href="${url.replaceAll("&", "&amp;")}"`));
    assert.ok(markdownSection.includes(`](${url})`));
    for (const value of [resource.interactive.access, resource.interactive.description]) {
      assert.ok(htmlSection.includes(value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;")));
      assert.ok(markdownSection.includes(value));
    }
  }
});
