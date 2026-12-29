// Run from repository root: node tests/etymology.test.cjs
const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");

const app = fs.readFileSync("app.js", "utf8");
const eventsMarker = "// ==================================================\n// Events";
assert.ok(app.includes(eventsMarker));
const treeData = JSON.parse(fs.readFileSync("data/etymology/trees.json", "utf8"));
const cards = JSON.parse(fs.readFileSync("data/cards56.json", "utf8"));
const expected = ["candor", "candid", "candidly", "candidness", "candidate", "candle", "incandescent", "incandescence"];
const memory = new Map();
const warnings = [];
let response = { ok: true, json: async () => treeData };
const context = vm.createContext({
  console: { warn: (...args) => warnings.push(args), error: console.error },
  localStorage: { getItem: key => memory.get(key) || null, setItem: (key, val) => memory.set(key, val) },
  fetch: async () => response,
  AbortController, setTimeout, clearTimeout
});
vm.runInContext(app.split(eventsMarker)[0], context);
const evaluate = code => vm.runInContext(code, context);

(async () => {
  await evaluate("loadEtymologyTrees()");
  assert.ok(evaluate("ETYMOLOGY_BY_CARD.size") >= expected.length);
  for (const id of expected) {
    const card = cards.find(card => card.id === id);
    assert.ok(card, `missing vocabulary card ${id}`);
    context.testCard = card;
    const ja = evaluate('renderEtymologyTree(testCard, "ja")');
    assert.match(ja, /class="etym-tree" open/);
    assert.equal((ja.match(/aria-current="true"/g) || []).length, 1);
    assert.ok((ja.match(/class="etym-node /g) || []).length >= 15);
    assert.match(ja, /閲覧中/);
    assert.match(ja, /白く輝く/);
    assert.match(ja, /etym-branch derivation/);
    assert.match(ja, /etym-branch historical/);
    assert.match(ja, /<details class="etym-sources">/);
    context.testCard = card;
    memory.set("et_language", "en");
    const en = evaluate('renderEtymologyTree(testCard, "en")');
    assert.match(en, /Etymology tree/);
    assert.match(en, /Current word/);
    assert.match(en, /shine, be white/);
    memory.set("et_language", "ja");
  }
  const sameTree = evaluate('ETYMOLOGY_BY_CARD.get("candor")[0] === ETYMOLOGY_BY_CARD.get("candidate")[0]');
  assert.equal(sameTree, true);
  context.testCard = cards.find(card => card.id === "impudence");
  assert.equal(evaluate('renderEtymologyTree(testCard, "ja")'), "");
  // Unknown and repeated IDs, invalid data and missing file are harmless.
  context.invalidTree = { id: "bad", root: { word: "root", language: "la", gloss: { ja: "根", en: "root" }, children: [{ word: "bad", language: "en", relation: "wrong" }] } };
  assert.throws(() => evaluate("validateEtymologyTree(invalidTree)"));
  response = { ok: true, json: async () => ({ schemaVersion: 1, trees: [context.invalidTree, ...treeData.trees, ...treeData.trees] }) };
  await evaluate("loadEtymologyTrees()");
  assert.ok(evaluate("ETYMOLOGY_BY_CARD.size") >= expected.length);
  assert.equal(evaluate('ETYMOLOGY_BY_CARD.get("candor").length'), 1);
  response = { ok: false, status: 404 };
  await evaluate("loadEtymologyTrees()");
  assert.equal(evaluate("ETYMOLOGY_BY_CARD.size"), 0);
  context.testCard = cards.find(card => card.id === "candidate");
  assert.equal(evaluate('renderEtymologyTree(testCard, "ja")'), "");
  response = { ok: true, json: async () => ({ schemaVersion: 1, trees: [{ id: "test", root: { word: "<script>", language: "en", cardId: "candidate", gloss: { ja: "<img>", en: "bad" } }, sources: [{ label: "bad", url: "javascript:alert(1)" }] }] }) };
  await evaluate("loadEtymologyTrees()");
  const escaped = evaluate('renderEtymologyTree(testCard, "ja")');
  assert.ok(escaped.includes("&lt;script&gt;"));
  assert.ok(!escaped.includes("<img>"));
  assert.ok(!escaped.includes("javascript:"));
  assert.ok(warnings.length >= 3);
  console.log("PASS: 8 shared card references, 15 nodes, Japanese/English, current marker, both relation types, unrelated card, invalid and unavailable data, HTML escaping.");
})().catch(error => { console.error(error); process.exitCode = 1; });
