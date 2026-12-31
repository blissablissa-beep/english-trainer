"use strict";

// ==================================================
// Constants
// ==================================================

const CARDS_VERSION = "2026-12-31-4";

const STORAGE = {
  language: "et_language",
  view: "et_view",
  bookmarks: "et_bookmarks",
  bookmarkOnly: "et_bookmark_only",
  theme: "et_theme",
  seed: "et_seed",
  progress: "et_progress",
  quizHistory: "et_quiz_history"
};

const UI = {
  ja: {
    title: "English Trainer",
    subtitle: "個人用 / PWA / JP⇄EN表示切替",

    todayTab: "Today",
    wordsTab: "Words",
    quizTab: "Quiz",

    todayTitle: "今日の5語",
    quizTitle: "クイズ",
    wordsTitle: "単語一覧",
    searchTitle: "検索結果",

    allLevels: "全レベル",
    allPartsOfSpeech: "全品詞",
    commonTags: "主要タグ",
    moreWords: "さらに表示",
    backToWords: "← 単語一覧へ戻る",
    themeToggle: "白／黒モードを切り替える",

    shuffle: "シャッフル",

    searchPlaceholder:
      "検索（例: thrive / 繁栄 / gedeihen / prospérer）",

    meaning: "意味",
    nuance: "語感・ニュアンス",
    minimal: "最小対立（近い語との違い）",
    etymology: "語源",
    etymologyTree: "語源ツリー",
    etymologyHistorical: "歴史的な語源関係（経路を簡略化）",
    etymologyDerivation: "英語内部での語形成",
    etymologyCurrent: "閲覧中",
    etymologySources: "参照辞書",
    synonyms: "類義語",
    equivalents: "他言語の相当語",
    collocations: "コロケーション",
    examples: "例文",

    noCards: "該当するカードがありません。",

    install:
      "Tip: iPhone Safari → 共有 → ホーム画面に追加",

    us: "米",
    uk: "英",

    freq: {
      often: "頻出",
      sometimes: "時々",
      rare: "稀"
    },

    tags: {
      core: "基本",
      business: "ビジネス",
      academic: "学術",
      formal: "硬め",
      coll: "コロケ"
    }
  },

  en: {
    title: "English Trainer",
    subtitle: "Private / PWA / JP⇄EN display",

    todayTab: "Today",
    wordsTab: "Words",
    quizTab: "Quiz",

    todayTitle: "Today's 5 words",
    quizTitle: "Quiz",
    wordsTitle: "Word index",
    searchTitle: "Search results",

    allLevels: "All levels",
    allPartsOfSpeech: "All parts of speech",
    commonTags: "Common tags",
    moreWords: "Show more",
    backToWords: "← Back to word index",
    themeToggle: "Toggle light/dark mode",

    shuffle: "Shuffle",

    searchPlaceholder:
      "Search (e.g. thrive / 繁栄 / gedeihen / prosperar)",

    meaning: "Meaning",
    nuance: "Nuance and usage",
    minimal: "Minimal contrast",
    etymology: "Etymology",
    etymologyTree: "Etymology tree",
    etymologyHistorical: "Historical origin (simplified)",
    etymologyDerivation: "Word formation within English",
    etymologyCurrent: "Current word",
    etymologySources: "References",
    synonyms: "Synonyms",
    equivalents: "Equivalents",
    collocations: "Collocations",
    examples: "Examples",

    noCards: "No matching cards.",

    install:
      "Tip: iPhone Safari → Share → Add to Home Screen",

    us: "US",
    uk: "UK",

    freq: {
      often: "frequent",
      sometimes: "occasional",
      rare: "rare"
    },

    tags: {
      core: "core",
      business: "business",
      academic: "academic",
      formal: "formal",
      coll: "collocation"
    }
  }
};

const CARD_FILES = [
  "./cards.json",
  "./cards2.json",
  "./cards3.json",
  "./cards4.json",
  "./cards5.json",
  "./cards6.json",
  "./cards7.json",
  "./cards8.json",
  "./cards9.json",
  "./cards10.json",
  "./cards11.json",
  "./data/cards12.json",
  "./data/cards13.json",
  "./data/cards14.json",
  "./data/cards15.json",
  "./data/cards16.json",
  "./data/cards17.json",
  "./data/cards18.json",
  "./data/cards19.json",
  "./data/cards20.json",
  "./data/cards21.json",
  "./data/cards22.json",
  "./data/cards23.json",
  "./data/cards24.json",
  "./data/cards25.json",
  "./data/cards26.json",
  "./data/cards27.json",
  "./data/cards28.json",
  "./data/cards29.json",
  "./data/cards30.json",
  "./data/cards31.json",
  "./data/cards32.json",
  "./data/cards33.json",
  "./data/cards34.json",
  "./data/cards35.json",
  "./data/cards36.json",
  "./data/cards37.json",
  "./data/cards38.json",
  "./data/cards39.json",
  "./data/cards40.json",
  "./data/cards41.json",
  "./data/cards42.json",
  "./data/cards43.json",
  "./data/cards44.json",
  "./data/cards45.json",
  "./data/cards46.json",
  "./data/cards47.json",
  "./data/cards48.json",
  "./data/cards49.json",
  "./data/cards50.json",
  "./data/cards51.json",
  "./data/cards52.json",
  "./data/cards53.json",
  "./data/cards54.json",
  "./data/cards55.json",
  "./data/cards56.json",
  "./data/cards57.json",
  "./data/cards58.json",
  "./data/cards59.json",
  "./data/cards60.json"
];

// Separate, optional etymology data. Add another file here when a shard grows.
const ETYMOLOGY_FILES = [
  "./data/etymology/trees.json",
  "./data/etymology/trees2.json"
];
const ETYMOLOGY_BY_CARD = new Map();

const WORDS_PAGE_SIZE = 120;
const TODAY_CARD_COUNT = 5;
const SEARCH_CARD_LIMIT = 20;

let CARDS = [];
let QUERY = "";
let WORDS_LIMIT = WORDS_PAGE_SIZE;
let LEVEL_FILTER = "";
let POS_FILTER = "";
let TAG_FILTER = "";
let GRADE_FILTER = "";
let SORT_MODE = "alpha";
const GRADE_ORDER = { again: 0, hard: 1, good: 2, known: 3 };
const GRADE_LABELS = { again: "もう一度", hard: "難しい", good: "理解", known: "定着", unrated: "未評価" };

// ==================================================
// Basic utilities
// ==================================================

function isString(value) {
  return typeof value === "string";
}

function isNonEmptyString(value) {
  return isString(value) && value.trim().length > 0;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function escapeRegExp(value) {
  return String(value).replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&"
  );
}

function normalizeText(value) {
  if (Array.isArray(value)) {
    return value
      .filter(isString)
      .map(item => item.trim())
      .filter(Boolean);
  }

  if (isString(value) && value.trim()) {
    return [value.trim()];
  }

  return [];
}

function getLanguage() {
  return localStorage.getItem(STORAGE.language) || "ja";
}

function setLanguage(language) {
  localStorage.setItem(STORAGE.language, language);
}

function getTheme() {
  const stored = localStorage.getItem(STORAGE.theme);

  if (stored === "light" || stored === "dark") {
    return stored;
  }

  const prefersDark =
    typeof window.matchMedia === "function" &&
    window.matchMedia(
      "(prefers-color-scheme: dark)"
    ).matches;

  return prefersDark ? "dark" : "light";
}

function applyTheme(theme, persist = true) {
  const dark = theme === "dark";

  document.documentElement.classList.toggle(
    "dark",
    dark
  );

  if (persist) {
    localStorage.setItem(
      STORAGE.theme,
      dark ? "dark" : "light"
    );
  }

  const themeColor = document.querySelector(
    'meta[name="theme-color"]'
  );

  if (themeColor) {
    themeColor.content = dark
      ? "#1d130c"
      : "#f7f2e4";
  }

  const button = document.getElementById(
    "themeButton"
  );

  if (button) {
    button.setAttribute(
      "aria-pressed",
      dark ? "true" : "false"
    );
  }
}

function getView() {
  const stored =
    localStorage.getItem(STORAGE.view) || "today";

  /*
   * 旧版でReviewを開いたままだった場合は、
   * 新しいWords表示へ移行する。
   */
  return stored === "review" ? "words" : stored;
}

function setView(view) {
  localStorage.setItem(STORAGE.view, view);
}

function text(key) {
  return UI[getLanguage()][key] ?? key;
}

function highlight(value) {
  const source = String(value);
  const query = QUERY.trim();

  if (query.length < 2 && !/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(query)) {
    return escapeHtml(source);
  }

  const expression = new RegExp(
    escapeRegExp(query),
    "ig"
  );

  let marked = source.replace(
    expression,
    match =>
      `__MARK_OPEN__${match}__MARK_CLOSE__`
  );

  marked = escapeHtml(marked);

  return marked
    .replaceAll("__MARK_OPEN__", "<mark>")
    .replaceAll("__MARK_CLOSE__", "</mark>");
}

// ==================================================
// Validation
// ==================================================

function isLocalizedBlock(value) {
  if (value === undefined || value === null) {
    return true;
  }

  if (
    typeof value !== "object" ||
    Array.isArray(value)
  ) {
    return false;
  }

  for (const language of ["ja", "en"]) {
    const item = value[language];

    if (
      item !== undefined &&
      !isString(item) &&
      !(
        Array.isArray(item) &&
        item.every(isString)
      )
    ) {
      return false;
    }
  }

  return true;
}

function validateCards(cards) {
  const errors = [];
  const ids = new Set();
  const sids = new Set();

  if (!Array.isArray(cards)) {
    return {
      ok: false,
      errors: [
        "cards.json must contain an array."
      ]
    };
  }

  cards.forEach((card, index) => {
    const number = index + 1;
    const prefix = `Card #${number}`;

    if (
      !card ||
      typeof card !== "object" ||
      Array.isArray(card)
    ) {
      errors.push(`${prefix}: invalid object`);
      return;
    }

    if (!isNonEmptyString(card.id)) {
      errors.push(`${prefix}: id is required`);
    }

    if (!isNonEmptyString(card.sid)) {
      errors.push(`${prefix}: sid is required`);
    }

    if (!isNonEmptyString(card.word)) {
      errors.push(`${prefix}: word is required`);
    }

    if (
      isNonEmptyString(card.sid) &&
      !/^\d{4}-\d{5}$/.test(card.sid)
    ) {
      errors.push(
        `${prefix}: sid must use YYYY-00000 format`
      );
    }

    if (ids.has(card.id)) {
      errors.push(
        `${prefix}: duplicate id "${card.id}"`
      );
    }

    if (sids.has(card.sid)) {
      errors.push(
        `${prefix}: duplicate sid "${card.sid}"`
      );
    }

    ids.add(card.id);
    sids.add(card.sid);

    for (
      const field of [
        "meaning",
        "nuance",
        "minimal",
        "etymology",
        "collocations",
        "example"
      ]
    ) {
      if (!isLocalizedBlock(card[field])) {
        errors.push(
          `${prefix}: ${field} must contain ja/en`
        );
      }
    }

    if (
      card.synonyms !== undefined &&
      !Array.isArray(card.synonyms)
    ) {
      errors.push(
        `${prefix}: synonyms must be an array`
      );
    }

    if (
      card.equivalents !== undefined &&
      (
        typeof card.equivalents !== "object" ||
        Array.isArray(card.equivalents)
      )
    ) {
      errors.push(
        `${prefix}: equivalents must be an object`
      );
    }
  });

  // Normalized duplicate check: underscores, hyphens, spaces, case and
  // trailing punctuation do not make a headword different. Homographs
  // split by part of speech (e.g. close adjective vs verb) are allowed.
  const normalizeHeadword = value => String(value || "")
    .toLowerCase()
    .replace(/[\u2019]/g, "'")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[.!?]+$/, "");
  const warnings = [];
  const byHeadword = new Map();
  for (const card of cards) {
    if (!card || !isNonEmptyString(card.word)) continue;
    const key = normalizeHeadword(card.word);
    if (!byHeadword.has(key)) byHeadword.set(key, []);
    byHeadword.get(key).push(card);
  }
  for (const [key, group] of byHeadword) {
    if (group.length < 2) continue;
    const poses = new Set(group.map(
      card => normalizeHeadword(card.grammar?.pos || "")
    ));
    if (poses.size === group.length && !poses.has("")) continue;
    warnings.push(
      `duplicate headword "${key}": ` +
      group.map(card => `${card.id} (${card.sid})`).join(", ")
    );
  }

  return {
    ok: errors.length === 0,
    errors,
    warnings
  };
}

// ==================================================
// Loading
// ==================================================

async function fetchCardFile(file) {
  const url = `${file}?v=${encodeURIComponent(CARDS_VERSION)}`;

  for (const delay of [0, 300, 900]) {
    if (delay) {
      await new Promise(resolve => setTimeout(resolve, delay));
    }

    let response;
    try {
      response = await fetch(url, { cache: "no-store" });
    } catch (error) {
      if (delay === 900) throw error;
      continue;
    }

    if (!response.ok) {
      if (delay !== 900 && (response.status === 429 || response.status >= 500)) {
        continue;
      }
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    if (!Array.isArray(data)) {
      throw new Error("Expected a JSON array");
    }
    return data;
  }
}

// Etymology trees are optional: a missing, malformed or unavailable file
// must never prevent the vocabulary or learning history from loading.
function validateEtymologyTree(tree) {
  const seen = new Set();
  let count = 0;
  function visit(node, depth) {
    if (!node || typeof node !== "object" || depth > 10 || ++count > 250 ||
        !isNonEmptyString(node.word) || !["la", "en", "fr", "gr", "de", "oe", "other"].includes(node.language) ||
        !isNonEmptyString(node.gloss?.ja) || !isNonEmptyString(node.gloss?.en) ||
        (depth > 0 && !["historical", "derivation"].includes(node.relation)) ||
        (node.children !== undefined && !Array.isArray(node.children))) {
      throw new Error("Invalid etymology node");
    }
    if (node.cardId !== undefined) {
      if (!isNonEmptyString(node.cardId) || seen.has(node.cardId) || node.language !== "en") {
        throw new Error("Invalid or duplicate etymology card ID");
      }
      seen.add(node.cardId);
    }
    for (const child of node.children || []) visit(child, depth + 1);
  }
  if (!tree || !isNonEmptyString(tree.id)) throw new Error("Invalid tree ID");
  visit(tree.root, 0);
  return seen;
}

async function loadEtymologyTrees() {
  ETYMOLOGY_BY_CARD.clear();
  const files = await Promise.all(ETYMOLOGY_FILES.map(async file => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    try {
      const response = await fetch(file, { cache: "no-store", signal: controller.signal });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (data?.schemaVersion !== 1 || !Array.isArray(data.trees)) {
        throw new Error("Unsupported etymology data format");
      }
      return data.trees;
    } catch (error) {
      console.warn("Optional etymology data unavailable:", file, error);
      return [];
    } finally {
      clearTimeout(timeout);
    }
  }));
  const treeIds = new Set();
  for (const trees of files) {
    for (const tree of trees) {
      try {
        const cardIds = validateEtymologyTree(tree);
        if (treeIds.has(tree.id)) throw new Error("Duplicate etymology tree ID");
        treeIds.add(tree.id);
        for (const cardId of cardIds) {
          const groups = ETYMOLOGY_BY_CARD.get(cardId) || [];
          groups.push(tree);
          ETYMOLOGY_BY_CARD.set(cardId, groups);
        }
      } catch (error) {
        console.warn("Skipping invalid etymology tree:", error);
      }
    }
  }
}

async function loadCards() {
  const allCards = [];
  const failures = [];

  for (const file of CARD_FILES) {
    try {
      allCards.push(...await fetchCardFile(file));
    } catch (error) {
      console.error(file, error);
      failures.push(`${file}: ${error?.message || String(error)}`);
    }
  }

  const result = validateCards(allCards);
  if (!result.ok) {
    CARDS = [];
    showError(
      "カードデータに問題があります。\n\n" +
      result.errors.map(error => `・${error}`).join("\n"),
      true
    );
    return;
  }

  CARDS = allCards;
  if (result.warnings?.length) {
    console.warn("Duplicate headwords:", result.warnings);
    showError(
      "重複している見出し語があります。\n\n" +
      result.warnings.map(warning => `・${warning}`).join("\n")
    );
  } else if (failures.length) {
    const summary = allCards.length
      ? "一部のカードデータを読み込めませんでした。読み込めたカードを表示しています。"
      : "カードデータを読み込めませんでした。";
    showError(`${summary}\n\n${failures.join("\n")}`, true);
  } else {
    hideError();
  }
}

function showError(message, retry = false) {
  const element =
    document.getElementById("errorBox");

  element.innerHTML = escapeHtml(message)
    .replaceAll("\n", "<br>");

  if (retry) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = getLanguage() === "en" ? "Retry" : "再読み込み";
    button.addEventListener("click", () => window.location.reload());
    element.append(document.createElement("br"), button);
  }

  element.classList.remove("hidden");
}

function hideError() {
  const element =
    document.getElementById("errorBox");

  element.classList.add("hidden");
  element.innerHTML = "";
}

// ==================================================
// Bookmarks
// ==================================================

function loadBookmarks() {
  try {
    const value = JSON.parse(
      localStorage.getItem(STORAGE.bookmarks) ||
      "[]"
    );

    return Array.isArray(value)
      ? value.filter(isNonEmptyString)
      : [];
  } catch {
    return [];
  }
}

function saveBookmarks(bookmarks) {
  localStorage.setItem(
    STORAGE.bookmarks,
    JSON.stringify(bookmarks)
  );
}

function hasBookmark(id) {
  return loadBookmarks().includes(id);
}

function toggleBookmark(id) {
  const bookmarks = loadBookmarks();
  const index = bookmarks.indexOf(id);

  if (index >= 0) {
    bookmarks.splice(index, 1);
  } else {
    bookmarks.push(id);
  }

  saveBookmarks(bookmarks);

  return bookmarks.includes(id);
}

function getBookmarkOnly() {
  return (
    localStorage.getItem(
      STORAGE.bookmarkOnly
    ) === "1"
  );
}

function setBookmarkOnly(value) {
  localStorage.setItem(
    STORAGE.bookmarkOnly,
    value ? "1" : "0"
  );
}

function updateBookmarkButton(visibleCount) {
  const button = document.getElementById(
    "bookmarkFilterButton"
  );

  const total = loadBookmarks().length;

  button.textContent = getBookmarkOnly()
    ? `★ ${visibleCount ?? total}/${total}`
    : `☆ ${total}`;
}

function loadProgress(){try{const v=JSON.parse(localStorage.getItem(STORAGE.progress)||"{}");return v&&typeof v==="object"?v:{}}catch{return{}}}
function gradeOf(card){return loadProgress()[card.id]?.grade||null}
function setGrade(id,grade){const p=loadProgress();const days={again:0,hard:1,good:4,known:14}[grade];p[id]={grade,due:Date.now()+days*86400000};localStorage.setItem(STORAGE.progress,JSON.stringify(p))}
// ==================================================
// Search
// ==================================================

function flattenLocalized(value) {
  if (!value || typeof value !== "object") {
    return [];
  }

  return Object.values(value)
    .flatMap(normalizeText);
}

const searchFieldsCache = new WeakMap();
const searchWordCollator = new Intl.Collator("en", { sensitivity: "base" });

function normalizeSearch(value) {
  return String(value ?? "").trim().normalize("NFC").toLowerCase();
}

function cardSearchFields(card) {
  const cached = searchFieldsCache.get(card);
  if (cached) return cached;

  const meanings = flattenLocalized(card.meaning).map(normalizeSearch);
  const fields = {
    word: normalizeSearch(card.word),
    identifiers: [card.id, card.sid].map(normalizeSearch),
    meanings,
    // A single line can contain several short glosses.
    glosses: meanings.flatMap(value =>
      value.split(/[、。；;／/\n]+/u).map(part => part.trim()).filter(Boolean)
    ),
    equivalents: Object.values(card.equivalents || {}).flatMap(normalizeText)
      .map(normalizeSearch),
    other: [
      card.level,
      card.freq,
      card.grammar?.pos,
      ...(card.tags || []),
      card.pronunciation?.ipa?.us,
      card.pronunciation?.ipa?.uk,
      ...flattenLocalized(card.nuance),
      ...flattenLocalized(card.minimal),
      ...flattenLocalized(card.etymology),
      ...flattenLocalized(card.collocations),
      ...flattenLocalized(card.example),
      ...(Array.isArray(card.synonyms) ? card.synonyms.flatMap(item => [
        item.word,
        ...flattenLocalized(item.note)
      ]) : [])
    ].filter(Boolean).map(normalizeSearch)
  };

  searchFieldsCache.set(card, fields);
  return fields;
}

function searchRank(card, query) {
  const { word, identifiers, meanings, glosses, equivalents, other } =
    cardSearchFields(card);

  if (word === query || identifiers.includes(query)) return 0;
  if (glosses.includes(query) || meanings.includes(query) || equivalents.includes(query)) return 1;
  if (word.startsWith(query)) return 2;
  if (word.includes(query)) return 3;
  if (meanings.some(value => value.startsWith(query))) return 4;
  if (glosses.some(value => value.startsWith(query))) return 5;
  if (meanings.some(value => value.includes(query))) return 6;
  if (equivalents.some(value => value.includes(query))) return 7;
  if (identifiers.some(value => value.includes(query)) ||
      other.some(value => value.includes(query))) return 8;
  return -1;
}

function rankSearchResults(cards) {
  const query = normalizeSearch(QUERY);
  if (!query) return cards;

  return cards
    .map(card => ({ card, rank: searchRank(card, query) }))
    .filter(result => result.rank >= 0)
    .sort((left, right) =>
      left.rank - right.rank ||
      searchWordCollator.compare(left.card.word, right.card.word)
    )
    .map(result => result.card);
}

// ==================================================
// Lightweight dictionary index
// ==================================================

function getOpenCardId() {
  const value =
    (location.hash || "").replace(/^#/, "");

  return value
    ? new URLSearchParams(value).get("id") || ""
    : "";
}

function setOpenCardId(id) {
  if (!isNonEmptyString(id)) {
    history.replaceState(
      null,
      "",
      location.pathname + location.search
    );

    return;
  }

  const parameters =
    new URLSearchParams();

  parameters.set("id", id);
  location.hash = parameters.toString();
}

function cardPartOfSpeechKeys(card) {
  const source = String(
    card.grammar?.pos || ""
  ).toLowerCase();

  const keys = [];

  if (/\bnoun\b/.test(source)) {
    keys.push("noun");
  }

  if (/\bverb\b/.test(source)) {
    keys.push("verb");
  }

  if (/\b(adjective|adj)\b/.test(source)) {
    keys.push("adjective");
  }

  if (/\b(adverb|adv)\b/.test(source)) {
    keys.push("adverb");
  }

  if (/\bpreposition\b/.test(source)) {
    keys.push("preposition");
  }

  if (/\bconjunction\b/.test(source)) {
    keys.push("conjunction");
  }

  if (/\bpron(oun)?\b/.test(source)) {
    keys.push("pronoun");
  }

  if (
    /phrase|idiom|proverb|sentence|expression|construction/
      .test(source)
  ) {
    keys.push("phrase");
  }

  return [
    ...new Set(
      keys.length ? keys : ["other"]
    )
  ];
}

function dictionaryMatches(card) {
  if (
    LEVEL_FILTER &&
    card.level !== LEVEL_FILTER
  ) {
    return false;
  }

  if (
    POS_FILTER &&
    !cardPartOfSpeechKeys(card)
      .includes(POS_FILTER)
  ) {
    return false;
  }

  if (
    TAG_FILTER &&
    !(card.tags || []).includes(TAG_FILTER)
  ) {
    return false;
  }
  if (GRADE_FILTER === "unrated" && gradeOf(card)) return false;
  if (GRADE_FILTER && GRADE_FILTER !== "unrated" && gradeOf(card) !== GRADE_FILTER) return false;

  return true;
}

function dictionaryCards() {
  const cards = CARDS.filter(dictionaryMatches);
  if (QUERY) return rankSearchResults(cards);

  return cards.sort((left, right) => {
    if (SORT_MODE === "grade") {
      const d = (GRADE_ORDER[gradeOf(left)] ?? 4) - (GRADE_ORDER[gradeOf(right)] ?? 4);
      if (d) return d;
    }
    return searchWordCollator.compare(left.word, right.word);
  });
}

function filterOption(
  value,
  label,
  selected
) {
  return `
    <option
      value="${escapeHtml(value)}"
      ${value === selected ? "selected" : ""}
    >${escapeHtml(label)}</option>
  `;
}

function renderDictionaryFilters(container) {
  const levels = [
    "A1",
    "A2",
    "B1",
    "B2",
    "C1",
    "C2"
  ];

  const partsOfSpeech = [
    "noun",
    "verb",
    "adjective",
    "adverb",
    "phrase",
    "preposition",
    "conjunction",
    "pronoun",
    "other"
  ].filter(key =>
    CARDS.some(card =>
      cardPartOfSpeechKeys(card)
        .includes(key)
    )
  );

  const tagCounts = new Map();

  for (const card of CARDS) {
    for (const tag of card.tags || []) {
      tagCounts.set(
        tag,
        (tagCounts.get(tag) || 0) + 1
      );
    }
  }

  /*
   * 1回しか使われていないタグまで候補に並べると
   * 選択欄が巨大になるため、5件以上のタグを表示。
   * 検索欄からは、それ以外のタグも検索できる。
   */
  const tags = [...tagCounts.entries()]
    .filter(([, count]) => count >= 5)
    .sort((a, b) =>
      a[0].localeCompare(
        b[0],
        "en",
        {
          sensitivity: "base"
        }
      )
    );

  container.innerHTML = `
    <div class="dictionary-tools">
      <select
        id="levelFilter"
        aria-label="Level"
      >
        ${filterOption(
          "",
          text("allLevels"),
          LEVEL_FILTER
        )}

        ${levels
          .map(level =>
            filterOption(
              level,
              level,
              LEVEL_FILTER
            )
          )
          .join("")}
      </select>

      <select
        id="partOfSpeechFilter"
        aria-label="Part of speech"
      >
        ${filterOption(
          "",
          text("allPartsOfSpeech"),
          POS_FILTER
        )}

        ${partsOfSpeech
          .map(part =>
            filterOption(
              part,
              partOfSpeechLabel(part),
              POS_FILTER
            )
          )
          .join("")}
      </select>

      <select
        id="tagFilter"
        aria-label="Tag"
      >
        ${filterOption(
          "",
          text("commonTags"),
          TAG_FILTER
        )}

        ${tags
          .map(([tag, count]) =>
            filterOption(
              tag,
              `${tagLabel(tag)} (${count})`,
              TAG_FILTER
            )
          )
          .join("")}
      </select>
      <select id="gradeFilter" aria-label="理解度">
        ${filterOption("", "理解度すべて", GRADE_FILTER)}
        ${["unrated","again","hard","good","known"].map(g=>filterOption(g,GRADE_LABELS[g],GRADE_FILTER)).join("")}
      </select>
      <select id="sortMode" aria-label="並び順">
        ${filterOption("alpha","ABC順",SORT_MODE)}
        ${filterOption("grade","理解度順",SORT_MODE)}
      </select>
    </div>
  `;

  const resetPage = () => {
    WORDS_LIMIT = WORDS_PAGE_SIZE;
    render();
  };

  container
    .querySelector("#levelFilter")
    .addEventListener(
      "change",
      event => {
        LEVEL_FILTER =
          event.target.value;

        resetPage();
      }
    );

  container
    .querySelector(
      "#partOfSpeechFilter"
    )
    .addEventListener(
      "change",
      event => {
        POS_FILTER =
          event.target.value;

        resetPage();
      }
    );

  container.querySelector("#gradeFilter").addEventListener("change",e=>{GRADE_FILTER=e.target.value;resetPage()});
  container.querySelector("#sortMode").addEventListener("change",e=>{SORT_MODE=e.target.value;resetPage()});
  container
    .querySelector("#tagFilter")
    .addEventListener(
      "change",
      event => {
        TAG_FILTER =
          event.target.value;

        resetPage();
      }
    );
}

// ==================================================
// Seeded shuffle
// ==================================================

function todaySeed() {
  const date = new Date();

  return Number(
    [
      date.getFullYear(),
      String(date.getMonth() + 1)
        .padStart(2, "0"),
      String(date.getDate())
        .padStart(2, "0")
    ].join("")
  );
}

function getSeed() {
  let seed =
    localStorage.getItem(STORAGE.seed);

  if (!seed) {
    seed = String(todaySeed());

    localStorage.setItem(
      STORAGE.seed,
      seed
    );
  }

  return Number(seed);
}

function rotateSeed() {
  localStorage.setItem(
    STORAGE.seed,
    String(
      Math.floor(
        Math.random() * 1_000_000_000
      )
    )
  );
}

function seededShuffle(items, seed) {
  const result = items.slice();
  let value = seed;

  for (
    let index = result.length - 1;
    index > 0;
    index -= 1
  ) {
    value =
      (
        value * 1664525 +
        1013904223
      ) %
      4294967296;

    const randomIndex =
      value % (index + 1);

    [
      result[index],
      result[randomIndex]
    ] = [
      result[randomIndex],
      result[index]
    ];
  }

  return result;
}

// ==================================================
// Formatting
// ==================================================

function partOfSpeechLabel(
  partOfSpeech
) {
  const labels = {
    noun: "N",
    verb: "V",
    adj: "Adj",
    adjective: "Adj",
    adv: "Adv",
    adverb: "Adv",
    prep: "Prep",
    preposition: "Prep",
    conj: "Conj",
    conjunction: "Conj",
    pron: "Pron",
    pronoun: "Pron",
    phrase: "Phrase",
    other: "Other",

    "phrasal verb": "Phr.V",
    "verb phrase": "V Phrase",
    "verb / noun": "V / N",
    "modal construction": "Modal"
  };

  return (
    labels[partOfSpeech] ||
    partOfSpeech ||
    ""
  );
}

function frequencyLabel(frequency) {
  return (
    UI[getLanguage()].freq[frequency] ||
    frequency ||
    ""
  );
}

function tagLabel(tag) {
  return (
    UI[getLanguage()].tags[tag] ||
    tag
  );
}

function formatVerbForms(forms) {
  if (typeof forms === "string") {
    return forms.trim();
  }

  // Array-form cards are not uniform: some contain three principal
  // parts, others five inflections, and others annotated variants.
  // Display their authored order without guessing missing tenses.
  if (Array.isArray(forms)) {
    return normalizeText(forms).join(" – ");
  }

  if (!forms || typeof forms !== "object") {
    return "";
  }

  const first = (...values) =>
    values.map(value => normalizeText(value).join(" / ")).find(Boolean) || "";

  // Preserve explicit regional variants and support both historical
  // snake_case and newer camelCase field names.
  const regional = (common, us, uk) => {
    if (!us && !uk) return common;
    if (us && uk && us === uk) return us;
    return [common, us && `${us} (AmE)`, uk && `${uk} (BrE)`]
      .filter(Boolean).join(" / ");
  };

  const base = regional(first(forms.base, forms.verb_base), first(forms.base_us), first(forms.base_uk));
  const past = regional(first(forms.past, forms.verb_past), first(forms.past_us), first(forms.past_uk, forms.uk_past, forms.british_past));
  const participle = regional(
    first(forms.past_participle, forms.pastParticiple, forms.verb_past_participle),
    first(forms.past_participle_us),
    first(forms.past_participle_uk, forms.uk_past_participle)
  );
  const third = regional(
    first(forms.third_person, forms.thirdPerson, forms.thirdPersonSingular, forms.third_person_singular, forms.verb_third_person),
    first(forms.third_person_us),
    first(forms.third_person_uk, forms.uk_third_person, forms.british_third_person)
  );
  const ing = regional(
    first(forms.gerund, forms.presentParticiple, forms.ing, forms.verb_gerund),
    "",
    first(forms.uk_gerund, forms.british_gerund)
  );

  const principal = [base, past, participle].filter(Boolean).join(" – ");
  const extra = [
    third && `3sg: ${third}`,
    ing && `-ing: ${ing}`
  ].filter(Boolean).join(" / ");

  if (principal || extra) return [principal, extra].filter(Boolean).join(" / ");

  // A few constructions have explicitly named forms instead.
  return [
    forms.base_pattern, forms.base_action, forms.state, forms.causative,
    forms.present_singular, forms.present_plural, forms.past_singular,
    forms.past_plural, forms.past_action, forms.past_state,
    forms.past_causative, forms.perfect, forms.modal
  ].map(value => first(value)).filter(Boolean).join(" – ");
}

function grammarLine(grammar) {
  if (!grammar) {
    return "";
  }

  const position = String(
    grammar.pos || ""
  ).toLowerCase();

  if (/\bverb\b/.test(position)) {
    return [
      formatVerbForms(grammar.forms),
      grammar.transitivity,
      grammar.separability
    ]
      .filter(Boolean)
      .join(" / ");
  }

  // Keep the former display for non-verb labels containing "verb"
  // (such as "adverb"), without treating their arrays as conjugations.
  if (position.includes("verb")) {
    const forms = grammar.forms;
    const legacyForms = typeof forms === "string" ? forms :
      forms && typeof forms === "object" && !Array.isArray(forms)
        ? [forms.base, forms.past, forms.past_participle].filter(Boolean).join(" – ")
        : "";
    return [legacyForms, grammar.transitivity, grammar.separability]
      .filter(Boolean).join(" / ");
  }

  if (position.includes("noun")) {
    return [
      grammar.countability,
      grammar.plural
        ? `pl. ${grammar.plural}`
        : ""
    ]
      .filter(Boolean)
      .join(" / ");
  }

  if (
    position === "modal construction"
  ) {
    return [
      grammar.structure,
      grammar.forms?.negative,
      grammar.forms?.passive
    ]
      .filter(Boolean)
      .join(" / ");
  }

  return grammar.structure || "";
}

function renderPills(card) {
  const values = [];

  const partOfSpeech =
    partOfSpeechLabel(
      card.grammar?.pos
    );

  if (partOfSpeech) {
    values.push({
      value: partOfSpeech,
      className: "pos"
    });
  }

  if (card.level) {
    values.push({
      value: card.level,
      className: "level"
    });
  }

  if (card.freq) {
    values.push({
      value:
        frequencyLabel(card.freq),
      className: "usage"
    });
  }

  for (const tag of card.tags || []) {
    values.push({
      value: tagLabel(tag),
      className: "tag"
    });
  }

  return values
    .map(item => `
      <span class="pill ${item.className}">
        ${escapeHtml(item.value)}
      </span>
    `)
    .join("");
}

function renderTextBlock(
  label,
  values,
  className = ""
) {
  const lines = normalizeText(values);

  if (!lines.length) {
    return "";
  }

  if (lines.length === 1) {
    return `
      <div class="label">
        ${escapeHtml(label)}
      </div>

      <p class="text ${className}">
        ${highlight(lines[0])}
      </p>
    `;
  }

  return `
    <div class="label">
      ${escapeHtml(label)}
    </div>

    <ul class="text ${className}">
      ${lines
        .map(
          line =>
            `<li>${highlight(line)}</li>`
        )
        .join("")}
    </ul>
  `;
}

function renderMinimalContrast(minimal, language) {
  const label = text("minimal");
  const english = normalizeText(minimal?.en);
  const japanese = normalizeText(minimal?.ja);

  if (language !== "ja" || !english.length) {
    return renderTextBlock(label, minimal?.[language]);
  }

  const renderExamples = examples =>
    `<span lang="en">${examples.map(highlight).join("<br>")}</span>`;

  if (english.length !== japanese.length) {
    // Some older cards have one explanation for several examples.
    const examples = renderExamples(english);
    const explanation = japanese.length
      ? `<p class="text">${japanese.map(highlight).join("<br>")}</p>`
      : "";

    return `
      <div class="label">${escapeHtml(label)}</div>
      <p class="text">${examples}</p>
      ${explanation}
    `;
  }

  const comparisons = english.map((example, index) =>
    `${renderExamples([example])}<br>${highlight(japanese[index])}`
  );

  const body = comparisons.length === 1
    ? `<p class="text">${comparisons[0]}</p>`
    : `<ul class="text">${comparisons.map(item => `<li>${item}</li>`).join("")}</ul>`;

  return `
    <div class="label">${escapeHtml(label)}</div>
    ${body}
  `;
}

function renderPronunciation(card) {
  const ipa =
    card.pronunciation?.ipa || {};

  const parts = [];

  if (isNonEmptyString(ipa.us)) {
    parts.push(`
      <span>
        <span class="ipa-label">
          ${escapeHtml(text("us"))}
        </span>

        ${escapeHtml(ipa.us)}
      </span>
    `);
  }

  if (
    isNonEmptyString(ipa.uk) &&
    ipa.uk !== ipa.us
  ) {
    parts.push(`
      <span>
        <span class="ipa-label">
          ${escapeHtml(text("uk"))}
        </span>

        ${escapeHtml(ipa.uk)}
      </span>
    `);
  }

  if (!parts.length) {
    return "";
  }

  return `
    <div class="ipa mono">
      ${parts.join(" &nbsp; ")}

      <button
        class="speak-btn"
        type="button"
        data-speak="${escapeHtml(
          card.word
        )}"
        aria-label="Pronounce"
      >
        🔊
      </button>
      <span data-speech-status role="status"></span>
    </div>
  `;
}

function renderSynonyms(card) {
  if (
    !Array.isArray(card.synonyms) ||
    !card.synonyms.length
  ) {
    return "";
  }

  const language = getLanguage();

  const rows = card.synonyms
    .map(item => {
      const note = normalizeText(
        item.note?.[language]
      ).join(" ");

      return `
        <div class="synonym-item">
          <span class="synonym-word">
            ${highlight(item.word)}
          </span>

          ${
            note
              ? `
                <span class="synonym-note">
                  — ${highlight(note)}
                </span>
              `
              : ""
          }
        </div>
      `;
    })
    .join("");

  return `
    <div class="label">
      ${escapeHtml(text("synonyms"))}
    </div>

    <div>${rows}</div>
  `;
}

function renderEquivalents(card) {
  const equivalents =
    card.equivalents || {};

  const rows = [];

  const languages = [
    ["de", "Deutsch"],
    ["it", "Italiano"],
    ["fr", "Français"],
    ["es", "Español"]
  ];

  for (const [key, label] of languages) {
    if (
      isNonEmptyString(
        equivalents[key]
      )
    ) {
      rows.push(`
        <div class="equivalent-lang">
          ${escapeHtml(label)}
        </div>

        <div class="equivalent-word">
          ${highlight(equivalents[key])}
        </div>
      `);
    }
  }

  if (!rows.length) {
    return "";
  }

  return `
    <div class="label">
      ${escapeHtml(text("equivalents"))}
    </div>

    <div class="equivalent-grid">
      ${rows.join("")}
    </div>
  `;
}

// ==================================================
// Speech
// ==================================================

let activeSpeech = null;

function speak(word, status) {
  const japanese = getLanguage() === "ja";
  const synth = window.speechSynthesis;

  if (!synth || typeof window.SpeechSynthesisUtterance !== "function") {
    status.textContent = japanese
      ? "このブラウザでは読み上げを利用できません。"
      : "Speech is unavailable in this browser.";
    return;
  }

  if (!isNonEmptyString(word)) return;

  activeSpeech?.finish();
  if (synth.speaking || synth.pending || synth.paused) synth.cancel();
  if (synth.paused) synth.resume();

  const utterance = new window.SpeechSynthesisUtterance(word);
  utterance.lang = "en-US";
  utterance.rate = 0.85;

  const request = {
    utterance,
    finish(message = "") {
      if (activeSpeech !== request) return;
      clearTimeout(startTimer);
      status.textContent = message;
      activeSpeech = null;
    }
  };

  const reportError = (code) => {
    const message = japanese
      ? "読み上げを開始または完了できませんでした"
      : "Speech could not start or finish";
    request.finish(message + " (" + code + ")");
  };

  const startTimer = setTimeout(() => reportError("start-timeout"), 5000);
  activeSpeech = request;
  status.textContent = japanese ? "読み上げ準備中…" : "Preparing speech…";

  utterance.onstart = () => {
    if (activeSpeech !== request) return;
    clearTimeout(startTimer);
    status.textContent = "";
  };
  utterance.onend = () => request.finish();
  utterance.onerror = (event) => reportError(event.error || "unknown-error");

  try {
    synth.speak(utterance);
  } catch (error) {
    reportError(error.name || "unknown-error");
  }
}

// ==================================================
// Rendering
// ==================================================

function displayWord(card) {
  const duplicated = CARDS.some(
    other => other !== card && other.word === card.word
  );
  if (!duplicated) return card.word;
  const pos = String(card.grammar?.pos || "")
    .split(/[;,()]/)[0]
    .trim();
  return pos ? `${card.word} (${pos})` : card.word;
}

function displayWordHtml(card) {
  const label = displayWord(card);
  if (label === card.word) return highlight(card.word);
  return highlight(card.word) +
    escapeHtml(label.slice(card.word.length));
}

// Render a compact, accessible HTML tree with CSS connectors. No images or
// graph library: the diagram remains selectable, scalable and readable on iOS.
function renderEtymologyTree(card, language) {
  const trees = ETYMOLOGY_BY_CARD.get(card.id);
  if (!trees?.length) return "";

  const languageLabels = {
    la: ["ラテン語", "Latin"], en: ["英語", "English"],
    fr: ["仏語", "French"], gr: ["ギリシャ語", "Greek"],
    de: ["独語", "German"], oe: ["古英語", "Old English"],
    other: ["その他", "Other"]
  };
  function renderNode(node) {
    const current = node.cardId === card.id;
    const lang = languageLabels[node.language][language === "ja" ? 0 : 1];
    const children = node.children || [];
    const relation = node.relation === "derivation" ? "derivation" : "historical";
    return `
      <li class="etym-branch ${relation}">
        <div class="etym-node ${current ? "etym-current" : ""}" ${current ? 'aria-current="true"' : ""}>
          <div class="etym-node-heading">
            <span class="etym-word">${escapeHtml(node.word)}</span>
            <span class="etym-language">${escapeHtml(lang)}</span>
            ${current ? `<span class="etym-current-label">${escapeHtml(text("etymologyCurrent"))}</span>` : ""}
          </div>
          <span class="etym-gloss">${escapeHtml(node.gloss[language])}</span>
        </div>
        ${children.length ? `<ul class="etym-children">${children.map(renderNode).join("")}</ul>` : ""}
      </li>`;
  }

  return trees.map(tree => {
    const sources = Array.isArray(tree.sources) ? tree.sources.filter(source =>
      isNonEmptyString(source?.label) && typeof source?.url === "string" && /^https:\/\//i.test(source.url)
    ) : [];
    return `
      <details class="etym-tree" open>
        <summary>${escapeHtml(text("etymologyTree"))} <span class="etym-summary-root">${escapeHtml(tree.root.word)}</span></summary>
        <div class="etym-legend">
          <span><i class="etym-key historical" aria-hidden="true"></i>${escapeHtml(text("etymologyHistorical"))}</span>
          <span><i class="etym-key derivation" aria-hidden="true"></i>${escapeHtml(text("etymologyDerivation"))}</span>
        </div>
        <ul class="etym-root">${renderNode(tree.root)}</ul>
        ${isNonEmptyString(tree.note?.[language]) ? `<p class="etym-note">${escapeHtml(tree.note[language])}</p>` : ""}
        ${sources.length ? `<details class="etym-sources"><summary>${escapeHtml(text("etymologySources"))}</summary><ul>${sources.map(source => `<li><a href="${escapeHtml(source.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(source.label)}</a></li>`).join("")}</ul></details>` : ""}
      </details>`;
  }).join("");
}

function renderCard(card) {
  const language = getLanguage();

  const element =
    document.createElement("section");

  element.className = "card";

  element.innerHTML = `
    <div class="card-top">

      <div class="card-main">

        <h2 class="word">
          ${displayWordHtml(card)}
        </h2>

        ${renderPronunciation(card)}

        <div>
          ${renderPills(card)}
        </div>

        ${
          grammarLine(card.grammar)
            ? `
              <div class="grammar-line">
                ${escapeHtml(
                  grammarLine(card.grammar)
                )}
              </div>
            `
            : ""
        }

      </div>

      <div class="meta-right">
        <button
          class="bookmark-btn"
          type="button"
          data-bookmark="${escapeHtml(
            card.id
          )}"
          aria-label="Bookmark"
        >
          ${
            hasBookmark(card.id)
              ? "★"
              : "☆"
          }
        </button>

        <div class="mono">
          ${escapeHtml(card.sid)}
        </div>
      </div>

    </div>

    <div class="grade-box"><span>理解度</span><div class="grades">${["again","hard","good","known"].map(g=>`<button class="grade ${gradeOf(card)===g?"active":""}" type="button" data-grade="${g}">${GRADE_LABELS[g]}</button>`).join("")}</div></div>
    ${renderTextBlock(
      text("meaning"),
      card.meaning?.[language]
    )}

    ${renderTextBlock(
      text("nuance"),
      card.nuance?.[language]
    )}

    ${renderMinimalContrast(card.minimal, language)}

    ${renderTextBlock(
      text("etymology"),
      card.etymology?.[language]
    )}

    ${renderEtymologyTree(card, language)}

    ${renderSynonyms(card)}

    ${renderEquivalents(card)}

    ${renderTextBlock(
      text("collocations"),
      card.collocations?.[language],
      "mono"
    )}

    ${renderTextBlock(
      text("examples"),
      card.example?.[language],
      "mono"
    )}
  `;

  element
    .querySelectorAll("[data-speak]")
    .forEach(button => {
      button.addEventListener(
        "click",
        () =>
          speak(
            button.getAttribute(
              "data-speak"
            ),
            element.querySelector("[data-speech-status]")
          )
      );
    });

  const bookmarkButton =
    element.querySelector(
      "[data-bookmark]"
    );

  bookmarkButton.addEventListener(
    "click",
    () => {
      const bookmarked =
        toggleBookmark(card.id);

      bookmarkButton.textContent =
        bookmarked ? "★" : "☆";

      updateBookmarkButton();

      if (getBookmarkOnly()) {
        render();
      }
    }
  );

  element.querySelectorAll("[data-grade]").forEach(b=>b.addEventListener("click",()=>{setGrade(card.id,b.dataset.grade);element.querySelectorAll("[data-grade]").forEach(x=>x.classList.toggle("active",x===b))}));
  return element;
}

function updateScreenCount(visible) {
  const total = CARDS.length;
  const bookmarks =
    loadBookmarks().length;

  document.getElementById(
    "screenCount"
  ).textContent = total
    ? `${visible} / ${total}` +
      (
        bookmarks
          ? `（★${bookmarks}）`
          : ""
      )
    : "";
}

function renderWordDetail(
  list,
  card
) {
  document.getElementById(
    "screenTitle"
  ).textContent = displayWord(card);

  const backButton =
    document.createElement("button");

  backButton.className = "btn";
  backButton.type = "button";
  backButton.textContent =
    text("backToWords");

  backButton.addEventListener(
    "click",
    () => {
      setOpenCardId("");
      render();
    }
  );

  list.appendChild(backButton);
  list.appendChild(renderCard(card));

  updateScreenCount(1);
  updateBookmarkButton(1);
}

function renderWordIndex(list) {
  const filters =
    document.createElement("div");

  renderDictionaryFilters(filters);
  list.appendChild(filters);

  let cards = dictionaryCards();

  if (getBookmarkOnly()) {
    const bookmarks =
      new Set(loadBookmarks());

    cards = cards.filter(card =>
      bookmarks.has(card.id)
    );
  }

  const visibleCards =
    cards.slice(0, WORDS_LIMIT);

  if (!visibleCards.length) {
    const empty =
      document.createElement("div");

    empty.className = "empty";
    empty.textContent =
      text("noCards");

    list.appendChild(empty);
  } else {
    const index =
      document.createElement("div");

    index.className = "word-index";

    const fragment =
      document.createDocumentFragment();

    for (const card of visibleCards) {
      const button =
        document.createElement("button");

      button.className = "word-link";
      button.type = "button";
      button.innerHTML = displayWordHtml(card) + (gradeOf(card) ? ` <span class="grade-badge">${GRADE_LABELS[gradeOf(card)]}</span>` : "");

      button.addEventListener(
        "click",
        () => {
          setOpenCardId(card.id);
        }
      );

      fragment.appendChild(button);
    }

    index.appendChild(fragment);
    list.appendChild(index);

    if (
      visibleCards.length <
      cards.length
    ) {
      const row =
        document.createElement("div");

      row.className = "more-row";

      const moreButton =
        document.createElement("button");

      moreButton.className = "btn";
      moreButton.type = "button";

      moreButton.textContent =
        `${text("moreWords")} ` +
        `(${visibleCards.length} / ` +
        `${cards.length})`;

      moreButton.addEventListener(
        "click",
        () => {
          WORDS_LIMIT +=
            WORDS_PAGE_SIZE;

          render();
        }
      );

      row.appendChild(moreButton);
      list.appendChild(row);
    }
  }

  updateScreenCount(cards.length);

  updateBookmarkButton(
    visibleCards.length
  );
}

function renderToday(list) {
  let cards = CARDS;

  if (getBookmarkOnly()) {
    const bookmarks =
      new Set(loadBookmarks());

    cards = cards.filter(card =>
      bookmarks.has(card.id)
    );
  }

  if (QUERY) {
    cards = rankSearchResults(cards).slice(0, SEARCH_CARD_LIMIT);
  } else {
    cards = seededShuffle(
      cards,
      getSeed()
    ).slice(0, TODAY_CARD_COUNT);
  }

  if (!cards.length) {
    list.innerHTML = `
      <div class="empty">
        ${escapeHtml(text("noCards"))}
      </div>
    `;

    updateScreenCount(0);
    updateBookmarkButton(0);

    return;
  }

  for (const card of cards) {
    list.appendChild(
      renderCard(card)
    );
  }

  updateScreenCount(cards.length);
  updateBookmarkButton(cards.length);
}

// ==================================================
// Quiz
// ==================================================

const QUIZ = {
  scope: "all",
  questions: [],
  index: 0,
  score: 0,
  answered: false,
  finished: false,
  wrong: []
};

function quizShuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function quizGloss(card) {
  const lang = getLanguage() === "en" ? "en" : "ja";
  const text = normalizeText(card.meaning?.[lang])[0] ||
    normalizeText(card.meaning?.ja)[0] || "";
  const first = text.split(lang === "en" ? "." : "。")[0].trim();
  return first || text;
}

function quizGlossAll(card) {
  const lang = getLanguage() === "en" ? "en" : "ja";
  const senses = normalizeText(card.meaning?.[lang])
    .map(text => text.replace(/[。.]$/, "").trim())
    .filter(Boolean);
  return senses.length ? senses.join(" ／ ") : quizGloss(card);
}

function quizInflectChoice(label, matched, word) {
  const lowerMatched = matched.toLowerCase();
  const lowerWord = word.toLowerCase();
  if (lowerMatched === lowerWord) return label;
  // "be sour on" appears as "sour on" after is/are/was...
  if (lowerWord.startsWith("be ") && lowerMatched === lowerWord.slice(3)) {
    return label.toLowerCase().startsWith("be ") ? label.slice(3) : label;
  }
  if (label.includes(" ") || label.includes("-")) return label;
  const base = label;
  if (lowerMatched === lowerWord + "s" || lowerMatched === lowerWord + "es") {
    return /(s|x|z|ch|sh)$/.test(base) ? base + "es" : base + "s";
  }
  if (lowerWord.endsWith("y") && lowerMatched === lowerWord.slice(0, -1) + "ies") {
    return base.endsWith("y") ? base.slice(0, -1) + "ies" : base + "s";
  }
  if (lowerMatched === lowerWord + "ed" || lowerMatched === lowerWord + "d") {
    return base.endsWith("e") ? base + "d" : base + "ed";
  }
  if (lowerWord.endsWith("y") && lowerMatched === lowerWord.slice(0, -1) + "ied") {
    return base.endsWith("y") ? base.slice(0, -1) + "ied" : base + "ed";
  }
  if (lowerMatched === lowerWord + "ing" ||
      (lowerWord.endsWith("e") && lowerMatched === lowerWord.slice(0, -1) + "ing")) {
    return base.endsWith("e") && !base.endsWith("ee")
      ? base.slice(0, -1) + "ing" : base + "ing";
  }
  if (lowerMatched === lowerWord + "er" || lowerMatched === lowerWord + "est") {
    const suffix = lowerMatched.slice(lowerWord.length);
    return base.endsWith("e") ? base + suffix.slice(1) : base + suffix;
  }
  return label;
}

function quizSynonymWords(card) {
  return new Set(
    (Array.isArray(card.synonyms) ? card.synonyms : [])
      .map(item => normalizeSearch(item.word))
  );
}

function quizMeaningTokens(card) {
  const texts = [
    ...normalizeText(card.meaning?.ja),
    ...normalizeText(card.meaning?.en)
  ];
  const tokens = new Set();
  const stop = new Set(["する","している","される","こと","もの","ように","ため","から","まで","ある","いる","なる","れる","られる","させる","the","and","for","with","that","this","from","into","someone","something","person","thing"]);
  for (const text of texts) {
    for (const token of text.toLowerCase().split(/[^a-z\u3040-\u30ff\u4e00-\u9fff]+/)) {
      if (token.length < 2 || stop.has(token)) continue;
      tokens.add(token);
      // Japanese glosses are phrases; also index kanji/kana bigrams so
      // near-synonyms sharing a content word (e.g. 恨み/反感) are caught.
      if (/[\u3040-\u30ff\u4e00-\u9fff]/.test(token)) {
        for (let i = 0; i + 2 <= token.length; i++) {
          const bigram = token.slice(i, i + 2);
          if (!stop.has(bigram)) tokens.add(bigram);
        }
      }
    }
  }
  return tokens;
}

function quizMeaningOverlap(a, b) {
  let shared = 0;
  for (const token of a) if (b.has(token)) shared++;
  return shared;
}

function quizDistractors(card, keyOf) {
  const synonyms = quizSynonymWords(card);
  const ownKey = keyOf(card);
  const ownTokens = quizMeaningTokens(card);
  const usable = CARDS.filter(other =>
    other !== card &&
    normalizeSearch(other.word) !== normalizeSearch(card.word) &&
    !synonyms.has(normalizeSearch(other.word)) &&
    !quizSynonymWords(other).has(normalizeSearch(card.word)) &&
    quizMeaningOverlap(ownTokens, quizMeaningTokens(other)) < 2 &&
    keyOf(other) &&
    keyOf(other) !== ownKey
  );
  const posKeys = cardPartOfSpeechKeys(card);
  const tiers = [
    usable.filter(other =>
      other.level === card.level &&
      cardPartOfSpeechKeys(other).some(key => posKeys.includes(key))),
    usable.filter(other => other.level === card.level),
    usable
  ];
  const picked = [];
  const seen = new Set([ownKey]);
  for (const tier of tiers) {
    for (const other of quizShuffle(tier)) {
      const key = keyOf(other);
      if (seen.has(key)) continue;
      seen.add(key);
      picked.push(other);
      if (picked.length === 3) return picked;
    }
  }
  return picked;
}

function quizCloze(card) {
  const examples = normalizeText(card.example?.en);
  if (!examples.length) return null;
  const forms = new Set([card.word]);
  for (const form of normalizeText(card.grammar?.forms)) {
    for (const part of form.split("/")) {
      const cleaned = part.replace(/\([^)]*\)/g, "").trim();
      if (cleaned && !cleaned.includes("+")) forms.add(cleaned);
    }
  }
  const candidates = [...forms]
    .filter(form => form.length >= 2 && !form.includes("something"))
    .sort((a, b) => b.length - a.length);
  for (const example of examples) {
    for (const form of candidates) {
      const pattern = new RegExp(
        `(?<![A-Za-z])${escapeRegExp(form)}(?![A-Za-z])`, "i"
      );
      const match = example.match(pattern);
      if (match) {
        return {
          sentence: example.replace(pattern, "_____"),
          full: example,
          matched: match[0]
        };
      }
    }
  }
  return null;
}

function buildQuizQuestion(card, preferCloze) {
  const cloze = preferCloze ? quizCloze(card) : null;
  if (cloze) {
    const distractors = quizDistractors(card, other => other.word);
    if (distractors.length === 3) {
      return {
        type: "cloze",
        card,
        prompt: cloze.sentence,
        full: cloze.full,
        choices: quizShuffle([
          { label: quizInflectChoice(displayWord(card), cloze.matched, card.word), correct: true },
          ...distractors.map(other => ({
            label: quizInflectChoice(displayWord(other), cloze.matched, card.word), correct: false
          }))
        ])
      };
    }
  }
  const distractors = quizDistractors(card, quizGloss);
  if (distractors.length < 3) return null;
  return {
    type: "meaning",
    card,
    prompt: displayWord(card),
    choices: quizShuffle([
      { label: quizGloss(card), correct: true },
      ...distractors.map(other => ({
        label: quizGloss(other), correct: false
      }))
    ])
  };
}

function quizPool(scope) {
  if (scope === "weak") {
    return CARDS.filter(card =>
      ["again", "hard"].includes(gradeOf(card)));
  }
  if (scope.startsWith("level:")) {
    const level = scope.slice(6);
    return CARDS.filter(card => card.level === level);
  }
  if (scope === "bookmarks") {
    const bookmarks = new Set(loadBookmarks());
    return CARDS.filter(card => bookmarks.has(card.id));
  }
  return CARDS;
}

function startQuiz(scope) {
  QUIZ.scope = scope;
  const pool = quizShuffle(quizPool(scope));
  QUIZ.questions = [];
  for (const card of pool) {
    if (QUIZ.questions.length >= 10) break;
    const question = buildQuizQuestion(
      card, QUIZ.questions.length % 2 === 1
    );
    if (question) QUIZ.questions.push(question);
  }
  QUIZ.index = 0;
  QUIZ.score = 0;
  QUIZ.answered = false;
  QUIZ.finished = false;
  QUIZ.wrong = [];
  render();
}

function saveQuizHistory() {
  try {
    const history = JSON.parse(
      localStorage.getItem(STORAGE.quizHistory) || "[]"
    );
    const list = Array.isArray(history) ? history : [];
    list.push({
      date: new Date().toISOString(),
      score: QUIZ.score,
      total: QUIZ.questions.length,
      scope: QUIZ.scope
    });
    localStorage.setItem(
      STORAGE.quizHistory, JSON.stringify(list.slice(-50))
    );
  } catch {
    // History is optional; ignore storage failures.
  }
}

function lastQuizHistory() {
  try {
    const history = JSON.parse(
      localStorage.getItem(STORAGE.quizHistory) || "[]"
    );
    return Array.isArray(history) && history.length
      ? history[history.length - 1]
      : null;
  } catch {
    return null;
  }
}

function renderQuiz(list) {
  const ja = getLanguage() === "ja";
  updateScreenCount(QUIZ.questions.length);
  updateBookmarkButton();

  const box = document.createElement("section");
  box.className = "card quiz-card";

  if (!QUIZ.questions.length || QUIZ.finished) {
    const last = lastQuizHistory();
    const weakCount = quizPool("weak").length;
    const bookmarkCount = quizPool("bookmarks").length;
    box.innerHTML = `
      ${QUIZ.finished ? `
        <h2 class="word">${ja ? "結果" : "Result"}: ${QUIZ.score} / ${QUIZ.questions.length}</h2>
        ${QUIZ.wrong.length ? `
          <div class="label">${ja ? "間違えた語" : "Missed words"}</div>
          <ul class="text">${QUIZ.wrong.map(card =>
            `<li><strong>${escapeHtml(displayWord(card))}</strong> — ${escapeHtml(quizGlossAll(card))}</li>`
          ).join("")}</ul>` : `<p class="text">${ja ? "全問正解だね。" : "Perfect score."}</p>`}
      ` : `
        <h2 class="word">${ja ? "10問クイズ" : "10-question quiz"}</h2>
        <p class="text">${ja
          ? "意味4択と例文穴埋めを半々で出題するよ。"
          : "Half meaning questions, half example cloze questions."}</p>
      `}
      ${last && !QUIZ.finished ? `<p class="muted">${ja ? "前回" : "Last"}: ${last.score} / ${last.total}</p>` : ""}
      <div class="quiz-scopes">
        <button class="btn primary" type="button" data-quiz-scope="all">
          ${ja ? "全カードから" : "All cards"}
        </button>
        <button class="btn" type="button" data-quiz-scope="weak" ${weakCount < 4 ? "disabled" : ""}>
          ${ja ? `苦手な語から（${weakCount}）` : `Weak words (${weakCount})`}
        </button>
        <button class="btn" type="button" data-quiz-scope="bookmarks" ${bookmarkCount < 4 ? "disabled" : ""}>
          ${ja ? `ブックマークから（${bookmarkCount}）` : `Bookmarks (${bookmarkCount})`}
        </button>
        ${["A1","A2","B1","B2","C1","C2"].map(level => {
          const count = quizPool("level:" + level).length;
          return `<button class="btn" type="button" data-quiz-scope="level:${level}" ${count < 4 ? "disabled" : ""}>${level}${ja ? "から" : ""}（${count}）</button>`;
        }).join("")}
      </div>
    `;
    box.querySelectorAll("[data-quiz-scope]").forEach(button =>
      button.addEventListener("click", () =>
        startQuiz(button.dataset.quizScope)));
    list.appendChild(box);
    return;
  }

  const question = QUIZ.questions[QUIZ.index];
  const card = question.card;
  box.innerHTML = `
    <div class="muted">${QUIZ.index + 1} / ${QUIZ.questions.length} ・ ${ja ? "スコア" : "Score"} ${QUIZ.score}</div>
    <div class="label">${question.type === "cloze"
      ? (ja ? "例文の空欄に入る語は？" : "Which word fills the blank?")
      : (ja ? "この語の意味は？" : "What does this word mean?")}</div>
    ${question.type === "cloze" ? `<div class="muted">${ja ? "選択肢は空欄の形に合わせてあります（不規則な活用では辞書形の場合があります）" : "Choices are adjusted to the blank where possible."}</div>` : ""}
    <h2 class="word quiz-prompt">${escapeHtml(question.prompt)}</h2>
    <div class="quiz-choices"></div>
    <div class="quiz-feedback"></div>
  `;

  const choicesBox = box.querySelector(".quiz-choices");
  const feedback = box.querySelector(".quiz-feedback");

  question.choices.forEach(choice => {
    const button = document.createElement("button");
    button.className = "btn quiz-choice";
    button.type = "button";
    button.textContent = choice.label;
    button.addEventListener("click", () => {
      if (QUIZ.answered) return;
      QUIZ.answered = true;
      if (choice.correct) {
        QUIZ.score += 1;
      } else {
        QUIZ.wrong.push(card);
      }
      choicesBox.querySelectorAll("button").forEach((other, i) => {
        other.disabled = true;
        if (question.choices[i].correct) {
          other.classList.add("quiz-correct");
        } else if (other === button) {
          other.classList.add("quiz-wrong");
        }
      });
      const isLast = QUIZ.index === QUIZ.questions.length - 1;
      feedback.innerHTML = `
        <p class="text">${choice.correct
          ? (ja ? "正解。" : "Correct.")
          : (ja ? "残念。" : "Not quite.")}
          <strong>${escapeHtml(displayWord(card))}</strong> — ${escapeHtml(quizGlossAll(card))}
        </p>
        ${question.full ? `<p class="text muted">${escapeHtml(question.full)}</p>` : ""}
        <div class="grade-box">
          <span class="muted">${ja ? "理解度" : "Grade"}</span>
          <span class="grades">${["again", "hard", "good", "known"].map(grade =>
            `<button class="grade${gradeOf(card) === grade ? " active" : ""}" type="button" data-quiz-grade="${grade}">${GRADE_LABELS[grade]}</button>`
          ).join("")}</span>
        </div>
        <button class="btn primary" type="button" data-quiz-next>
          ${isLast ? (ja ? "結果を見る" : "See result") : (ja ? "次の問題" : "Next")}
        </button>
      `;
      feedback.querySelectorAll("[data-quiz-grade]").forEach(gradeButton =>
        gradeButton.addEventListener("click", () => {
          setGrade(card.id, gradeButton.dataset.quizGrade);
          feedback.querySelectorAll("[data-quiz-grade]").forEach(other =>
            other.classList.toggle("active", other === gradeButton));
        }));
      feedback.querySelector("[data-quiz-next]").addEventListener(
        "click", () => {
          if (isLast) {
            QUIZ.finished = true;
            saveQuizHistory();
          } else {
            QUIZ.index += 1;
            QUIZ.answered = false;
          }
          render();
        });
    });
    choicesBox.appendChild(button);
  });

  list.appendChild(box);
}

function render() {
  const language = getLanguage();
  const view = getView();

  document.documentElement.lang =
    language === "ja"
      ? "ja"
      : "en";

  document.getElementById(
    "appTitle"
  ).textContent = text("title");

  document.getElementById(
    "appSubtitle"
  ).textContent = text("subtitle");

  document.getElementById(
    "languageButton"
  ).textContent =
    language === "ja"
      ? "JP"
      : "EN";

  const themeButton =
    document.getElementById(
      "themeButton"
    );

  themeButton.setAttribute(
    "aria-label",
    text("themeToggle")
  );

  themeButton.title =
    text("themeToggle");

  document.getElementById(
    "todayButton"
  ).textContent =
    text("todayTab");

  document.getElementById(
    "wordsButton"
  ).textContent =
    text("wordsTab");

  document.getElementById(
    "quizButton"
  ).textContent =
    text("quizTab");

  document.getElementById(
    "shuffleButton"
  ).textContent =
    `↻ ${text("shuffle")}`;

  document.getElementById(
    "searchInput"
  ).placeholder =
    text("searchPlaceholder");

  document.getElementById(
    "installTip"
  ).textContent =
    text("install");

  document.getElementById(
    "todayButton"
  ).classList.toggle(
    "primary",
    view === "today"
  );

  document.getElementById(
    "wordsButton"
  ).classList.toggle(
    "primary",
    view === "words"
  );

  document.getElementById(
    "quizButton"
  ).classList.toggle(
    "primary",
    view === "quiz"
  );

  const list =
    document.getElementById(
      "cardList"
    );

  list.innerHTML = "";

  document.getElementById(
    "screenTitle"
  ).textContent = QUERY
    ? text("searchTitle")
    : view === "words"
      ? text("wordsTitle")
      : view === "quiz"
        ? text("quizTitle")
        : text("todayTitle");

  if (view === "words") {
    const openCard = CARDS.find(
      card =>
        card.id === getOpenCardId()
    );

    if (openCard) {
      renderWordDetail(
        list,
        openCard
      );
    } else {
      renderWordIndex(list);
    }

    return;
  }

  if (view === "quiz") {
    renderQuiz(list);
    return;
  }

  renderToday(list);
}

// ==================================================
// Events
// ==================================================

document.getElementById(
  "languageButton"
).addEventListener(
  "click",
  () => {
    setLanguage(
      getLanguage() === "ja"
        ? "en"
        : "ja"
    );

    render();
  }
);

document.getElementById(
  "themeButton"
).addEventListener(
  "click",
  () => {
    applyTheme(
      document.documentElement
        .classList
        .contains("dark")
        ? "light"
        : "dark"
    );
  }
);

document.getElementById(
  "todayButton"
).addEventListener(
  "click",
  () => {
    setView("today");
    setOpenCardId("");
    render();
  }
);

document.getElementById(
  "wordsButton"
).addEventListener(
  "click",
  () => {
    setView("words");
    setOpenCardId("");

    WORDS_LIMIT =
      WORDS_PAGE_SIZE;

    render();
  }
);

document.getElementById(
  "quizButton"
).addEventListener(
  "click",
  () => {
    setView("quiz");
    setOpenCardId("");
    render();
  }
);

document.getElementById(
  "shuffleButton"
).addEventListener(
  "click",
  () => {
    rotateSeed();
    render();
  }
);

document.getElementById(
  "bookmarkFilterButton"
).addEventListener(
  "click",
  () => {
    setBookmarkOnly(
      !getBookmarkOnly()
    );

    render();
  }
);

const searchInput =
  document.getElementById(
    "searchInput"
  );

function updateSearchQuery() {
  const query = searchInput.value.trim();
  if (query === QUERY) return;

  if (getView() === "words" && getOpenCardId()) {
    setOpenCardId("");
  }

  QUERY = query;
  WORDS_LIMIT = WORDS_PAGE_SIZE;
  render();
}

searchInput.addEventListener("input", event => {
  if (!event.isComposing) updateSearchQuery();
});

searchInput.addEventListener("compositionend", updateSearchQuery);

document.getElementById(
  "clearButton"
).addEventListener(
  "click",
  () => {
    searchInput.value = "";
    updateSearchQuery();
    searchInput.focus();
  }
);

window.addEventListener(
  "hashchange",
  render
);

// ==================================================
// Service worker
// ==================================================

if ("serviceWorker" in navigator) {
  window.addEventListener(
    "load",
    async () => {
      try {
        await navigator
          .serviceWorker
          .register("./sw.js");
      } catch (error) {
        console.warn(
          "Service worker registration failed.",
          error
        );
      }
    }
  );
}

// ==================================================
// Boot
// ==================================================

applyTheme(getTheme(), false);

(async () => {
  await Promise.all([loadCards(), loadEtymologyTrees()]);
  render();
})();
