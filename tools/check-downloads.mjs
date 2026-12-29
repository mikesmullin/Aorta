#!/usr/bin/env node
// Dependency-free test for site/download.js using mocked DOM and fetch.
// Verifies Linux x86_64 detection, the non-Linux fallback, release link/size
// updates, and offline/error/incomplete/stale release handling.

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const here = path.dirname(fileURLToPath(import.meta.url));
const scriptPath = path.resolve(here, "..", "site", "download.js");
const source = fs.readFileSync(scriptPath, "utf8");
const compiled = new vm.Script(source, { filename: scriptPath });

const RELEASE_PREFIX = "https://github.com/aarushvan/Aorta/releases/download/";
const FALLBACK_RELEASE = RELEASE_PREFIX + "v0.1.5/";
const LATEST_API = "https://api.github.com/repos/aarushvan/Aorta/releases/latest";

const STATIC_LINKS = {
  appimage: FALLBACK_RELEASE + "Aorta-0.1.5-x86_64.AppImage",
  deb: FALLBACK_RELEASE + "aorta_0.1.5_amd64.deb",
  tar: FALLBACK_RELEASE + "Aorta-0.1.5-linux-x86_64.tar.gz",
  source: FALLBACK_RELEASE + "Aorta-0.1.5-source.zip",
  sums: FALLBACK_RELEASE + "SHA256SUMS.txt",
};

const STATIC_SIZES = { appimage: "9.72 MiB", deb: "7.07 MiB", tar: "9.29 MiB" };
const LINUX_NOTE = "detected linux · x86_64 AppImage";
const OTHER_NOTE = "linux x86_64 build";

function makeAnchor({ href, title = "", label = null, isDownload = false }) {
  const labelEl = label === null ? null : { textContent: label };
  return {
    href,
    title,
    target: "",
    rel: "",
    isDownload,
    labelEl,
    querySelector(selector) {
      if (selector === ".btn-label") return labelEl;
      return null;
    },
  };
}

function makeTab(id, selected) {
  const tab = {
    id,
    selected: Boolean(selected),
    clicks: 0,
    getAttribute(name) {
      if (name === "aria-selected") return this.selected ? "true" : "false";
      return null;
    },
    setAttribute(name, value) {
      if (name === "aria-selected") this.selected = value === "true";
    },
    click() {
      this.clicks += 1;
      this.selected = true;
    },
  };
  return tab;
}

function createDom() {
  const root = { dataset: {} };
  const osNote = { textContent: "" };
  const tabLinux = makeTab("tab-linux", false);

  const heroDownload = makeAnchor({ href: "#setup", label: "get aorta", isDownload: true });
  const asideDownload = makeAnchor({ href: "#setup", label: "get aorta", isDownload: true });
  const outroDownload = makeAnchor({ href: "#setup", label: "get aorta", isDownload: true });
  const setupAppImage = makeAnchor({ href: STATIC_LINKS.appimage });
  const setupDeb = makeAnchor({ href: STATIC_LINKS.deb });
  const setupTar = makeAnchor({ href: STATIC_LINKS.tar });
  const setupSource = makeAnchor({ href: STATIC_LINKS.source });
  const setupSums = makeAnchor({ href: STATIC_LINKS.sums });
  const faqSums = makeAnchor({ href: STATIC_LINKS.sums });
  const unrelatedLatest = makeAnchor({ href: "https://github.com/aarushvan/Aorta/releases/latest" });
  const unrelatedRepo = makeAnchor({ href: "https://github.com/aarushvan/Aorta" });

  const allAnchors = [
    heroDownload, asideDownload, outroDownload,
    setupAppImage, setupDeb, setupTar, setupSource, setupSums, faqSums,
    unrelatedLatest, unrelatedRepo,
  ];
  const downloadLinks = allAnchors.filter((a) => a.isDownload);

  const sizeEls = [
    { dataset: { size: "appimage" }, textContent: STATIC_SIZES.appimage },
    { dataset: { size: "deb" }, textContent: STATIC_SIZES.deb },
    { dataset: { size: "tar" }, textContent: STATIC_SIZES.tar },
  ];

  const byId = new Map([
    ["os-note", osNote],
    ["tab-linux", tabLinux],
  ]);

  const document = {
    documentElement: root,
    getElementById(id) {
      return byId.get(id) || null;
    },
    querySelectorAll(selector) {
      if (selector === "[data-download]") return downloadLinks;
      if (selector === "[data-size]") return sizeEls;
      const prefixMatch = selector.match(/^a\[href\^="([^"]+)"\]$/);
      if (prefixMatch) {
        const prefix = prefixMatch[1];
        return allAnchors.filter((a) => a.href.startsWith(prefix));
      }
      throw new Error(`Unexpected selector in download.js: ${selector}`);
    },
  };

  return {
    document, root, osNote, tabLinux, downloadLinks, sizeEls,
    links: { heroDownload, asideDownload, outroDownload, setupAppImage, setupDeb, setupTar, setupSource, setupSums, faqSums, unrelatedLatest, unrelatedRepo },
  };
}

async function flushMicrotasks(turns = 10) {
  for (let i = 0; i < turns; i++) {
    await new Promise((resolve) => setImmediate(resolve));
  }
}

function makeResponse({ ok = true, status = 200, body, jsonError = null }) {
  return {
    ok,
    status,
    async json() {
      if (jsonError) throw jsonError;
      return body;
    },
  };
}

function offlineFetch() {
  return async () => {
    throw new TypeError("Failed to fetch");
  };
}

function linuxRelease(version) {
  return {
    tag_name: "v" + version,
    assets: [
      { name: `Aorta-${version}-x86_64.AppImage`, size: 10485760 }, // 10.00 MiB
      { name: `aorta_${version}_amd64.deb`, size: 7340032 }, // 7.00 MiB
      { name: `Aorta-${version}-linux-x86_64.tar.gz`, size: 9437184 }, // 9.00 MiB
      { name: `Aorta-${version}-source.zip`, size: 12582912 }, // 12.00 MiB
      { name: "SHA256SUMS.txt", size: 512 },
    ],
  };
}

async function runScenario({ navigator = {}, fetchImpl = offlineFetch() } = {}) {
  const dom = createDom();
  const fetchCalls = [];
  const wrappedFetch = async (url, opts) => {
    fetchCalls.push({ url, opts });
    return fetchImpl(url, opts);
  };
  const sandbox = {
    window: { navigator },
    document: dom.document,
    navigator,
    fetch: wrappedFetch,
  };
  const context = vm.createContext(sandbox);
  compiled.runInContext(context);
  await flushMicrotasks();
  return { ...dom, fetchCalls };
}

function assertStaticReleaseIntact(res) {
  assert.equal(res.links.setupAppImage.href, STATIC_LINKS.appimage);
  assert.equal(res.links.setupDeb.href, STATIC_LINKS.deb);
  assert.equal(res.links.setupTar.href, STATIC_LINKS.tar);
  assert.equal(res.links.setupSource.href, STATIC_LINKS.source);
  assert.equal(res.links.setupSums.href, STATIC_LINKS.sums);
  assert.equal(res.links.faqSums.href, STATIC_LINKS.sums);
  for (const el of res.sizeEls) {
    assert.equal(el.textContent, STATIC_SIZES[el.dataset.size]);
  }
}

const tests = [];
function test(name, fn) {
  tests.push({ name, fn });
}

test("Linux x86_64 detection offers the AppImage and selects the linux tab", async () => {
  const res = await runScenario({
    navigator: {
      platform: "Linux x86_64",
      userAgent: "Mozilla/5.0 (X11; Linux x86_64) Gecko/20100101 Firefox/133.0",
    },
  });
  assert.equal(res.root.dataset.os, "linux");
  assert.equal(res.osNote.textContent, LINUX_NOTE);
  assert.equal(res.tabLinux.clicks, 1);
  assert.equal(res.tabLinux.selected, true);
  for (const link of res.downloadLinks) {
    assert.equal(link.href, STATIC_LINKS.appimage);
    assert.equal(link.download, "");
    assert.equal(link.rel, "noopener");
    assert.match(link.title, /0\.1\.5/);
    assert.equal(link.labelEl.textContent, "download for Linux");
  }
  assertStaticReleaseIntact(res);
});

test("Linux detection via userAgentData platform plus x86_64 UA token", async () => {
  const res = await runScenario({
    navigator: { platform: "", userAgent: "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36", userAgentData: { platform: "Linux" } },
  });
  assert.equal(res.root.dataset.os, "linux");
});

test("non-Linux platform keeps default setup links", async () => {
  const res = await runScenario({ navigator: { platform: "Win32", userAgent: "Windows NT 10.0" } });
  assert.equal(res.root.dataset.os, "other");
  assert.equal(res.osNote.textContent, OTHER_NOTE);
  assert.equal(res.tabLinux.clicks, 0);
  for (const link of res.downloadLinks) {
    assert.equal(link.href, "#setup");
    assert.equal(link.labelEl.textContent, "get aorta");
  }
  assertStaticReleaseIntact(res);
});

test("Android/ChromeOS is not treated as Linux", async () => {
  const res = await runScenario({ navigator: { platform: "Linux armv8l", userAgent: "Android 14" } });
  assert.equal(res.root.dataset.os, "other");
});

test("offline fetch failure keeps static links and sizes", async () => {
  const res = await runScenario({
    navigator: { platform: "Linux x86_64" },
    fetchImpl: offlineFetch(),
  });
  assert.equal(res.fetchCalls.length, 1);
  assert.equal(res.fetchCalls[0].url, LATEST_API);
  assert.equal(res.fetchCalls[0].opts.referrerPolicy, "no-referrer");
  for (const link of res.downloadLinks) assert.equal(link.href, STATIC_LINKS.appimage);
  assertStaticReleaseIntact(res);
});

test("newer complete release updates Linux downloads, setup links and sizes", async () => {
  const version = "0.2.0";
  const res = await runScenario({
    navigator: { platform: "Linux x86_64" },
    fetchImpl: async () => makeResponse({ body: linuxRelease(version) }),
  });
  const base = RELEASE_PREFIX + "v" + version + "/";
  assert.equal(res.fetchCalls[0].url, LATEST_API);
  for (const link of res.downloadLinks) assert.equal(link.href, base + `Aorta-${version}-x86_64.AppImage`);
  assert.equal(res.links.setupDeb.href, base + `aorta_${version}_amd64.deb`);
  assert.equal(res.links.setupTar.href, base + `Aorta-${version}-linux-x86_64.tar.gz`);
  assert.equal(res.links.setupSource.href, base + `Aorta-${version}-source.zip`);
  assert.equal(res.links.setupSums.href, base + "SHA256SUMS.txt");
  assert.equal(res.links.faqSums.href, base + "SHA256SUMS.txt");
  assert.equal(res.links.unrelatedLatest.href, "https://github.com/aarushvan/Aorta/releases/latest");
  assert.equal(res.links.unrelatedRepo.href, "https://github.com/aarushvan/Aorta");
  const expected = { appimage: "10.00 MiB", deb: "7.00 MiB", tar: "9.00 MiB" };
  for (const el of res.sizeEls) assert.equal(el.textContent, expected[el.dataset.size]);
});

test("stale and equal releases never downgrade static links", async () => {
  for (const version of ["0.1.4", "0.1.5", "0.1.0"]) {
    const res = await runScenario({
      navigator: { platform: "Linux x86_64" },
      fetchImpl: async () => makeResponse({ body: linuxRelease(version) }),
    });
    assertStaticReleaseIntact(res);
    for (const link of res.downloadLinks) assert.equal(link.href, STATIC_LINKS.appimage);
  }
});

test("non-OK GitHub response keeps static links", async () => {
  const res = await runScenario({
    navigator: { platform: "Linux x86_64" },
    fetchImpl: async () => makeResponse({ ok: false, status: 403, body: {} }),
  });
  assertStaticReleaseIntact(res);
});

test("incomplete release (missing a required asset) keeps static links", async () => {
  for (const missing of ["AppImage", "deb", "tar", "source", "sums"]) {
    const body = linuxRelease("0.3.0");
    body.assets = body.assets.filter((a) => {
      if (missing === "AppImage") return !a.name.endsWith(".AppImage");
      if (missing === "deb") return !a.name.endsWith(".deb");
      if (missing === "tar") return !a.name.endsWith(".tar.gz");
      if (missing === "source") return !a.name.endsWith("-source.zip");
      return a.name !== "SHA256SUMS.txt";
    });
    const res = await runScenario({
      navigator: { platform: "Linux x86_64" },
      fetchImpl: async () => makeResponse({ body }),
    });
    assertStaticReleaseIntact(res);
  }
});

test("invalid tag_name keeps static links", async () => {
  for (const tag_name of ["v0.3.0-beta.1", "0.3.0", "", null]) {
    const body = linuxRelease("0.3.0");
    body.tag_name = tag_name;
    const res = await runScenario({
      navigator: { platform: "Linux x86_64" },
      fetchImpl: async () => makeResponse({ body }),
    });
    assertStaticReleaseIntact(res);
  }
});

test("malformed JSON keeps static links", async () => {
  const res = await runScenario({
    navigator: { platform: "Linux x86_64" },
    fetchImpl: async () => makeResponse({ jsonError: new SyntaxError("Unexpected token") }),
  });
  assertStaticReleaseIntact(res);
});

const unhandled = [];
process.on("unhandledRejection", (err) => unhandled.push(err));

let failed = 0;
for (const { name, fn } of tests) {
  try {
    await fn();
  } catch (err) {
    failed += 1;
    console.error(`FAIL: ${name}`);
    console.error(`  ${err.stack || err}`);
  }
}

await flushMicrotasks();
if (unhandled.length > 0) {
  failed += unhandled.length;
  for (const err of unhandled) {
    console.error(`FAIL: unhandledRejection: ${err.stack || err}`);
  }
}

if (failed > 0) {
  console.error(`\n${failed} failure(s) out of ${tests.length} test(s).`);
  process.exit(1);
}

console.log(`OK: ${tests.length} download.js checks passed (${scriptPath}).`);