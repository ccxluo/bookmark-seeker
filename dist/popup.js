import { flattenBookmarks, getHostnameInitial, normalize, searchBookmarks } from "./core.js";
const MAX_RESULTS = 30;
const searchInput = document.querySelector("#searchInput");
const summary = document.querySelector("#summary");
const resultsList = document.querySelector("#results");
const emptyState = document.querySelector("#emptyState");
const errorState = document.querySelector("#errorState");
if (!searchInput || !summary || !resultsList || !emptyState || !errorState) {
    throw new Error("Bookmark Seeker popup markup is incomplete.");
}
let bookmarks = [];
let visibleResults = [];
let selectedIndex = 0;
const previewBookmarks = [
    {
        id: "preview-1",
        title: "Chrome Extensions Documentation",
        url: "https://developer.chrome.com/docs/extensions",
        path: "Work / Development",
        dateAdded: Date.now() - 1000
    },
    {
        id: "preview-2",
        title: "MDN Web Docs",
        url: "https://developer.mozilla.org",
        path: "Work / Reference",
        dateAdded: Date.now() - 2000
    },
    {
        id: "preview-3",
        title: "OpenAI Platform",
        url: "https://platform.openai.com",
        path: "AI / Tools",
        dateAdded: Date.now() - 3000
    }
];
const escapeHtml = (value) => value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#039;"
})[char] || char);
const highlight = (value, query) => {
    const safeValue = escapeHtml(value);
    const cleanQuery = normalize(query);
    if (!cleanQuery) {
        return safeValue;
    }
    const index = normalize(value).indexOf(cleanQuery);
    if (index === -1) {
        return safeValue;
    }
    const before = escapeHtml(value.slice(0, index));
    const match = escapeHtml(value.slice(index, index + cleanQuery.length));
    const after = escapeHtml(value.slice(index + cleanQuery.length));
    return `${before}<mark>${match}</mark>${after}`;
};
const getFaviconUrl = (pageUrl) => {
    const runtime = globalThis.chrome?.runtime;
    if (!runtime?.getURL) {
        return "";
    }
    const faviconUrl = new URL(runtime.getURL("/_favicon/"));
    faviconUrl.searchParams.set("pageUrl", pageUrl);
    faviconUrl.searchParams.set("size", "32");
    return faviconUrl.toString();
};
const render = () => {
    const query = searchInput.value;
    visibleResults = searchBookmarks(bookmarks, query, MAX_RESULTS);
    selectedIndex = Math.min(selectedIndex, Math.max(visibleResults.length - 1, 0));
    resultsList.innerHTML = visibleResults.map((bookmark, index) => {
        const faviconUrl = getFaviconUrl(bookmark.url);
        return `
      <li
        class="result${index === selectedIndex ? " is-selected" : ""}"
        data-index="${index}"
        tabindex="-1"
        title="${escapeHtml(bookmark.title)}"
      >
        <div class="site-icon${faviconUrl ? " has-favicon" : ""}" aria-hidden="true">
          <img src="${escapeHtml(faviconUrl)}" alt="">
          <span>${getHostnameInitial(bookmark.url)}</span>
        </div>
        <div class="result-main">
          <h2 class="title">${highlight(bookmark.title, query)}</h2>
          <div class="url">${highlight(bookmark.url, query)}</div>
          <div class="path">${bookmark.path ? highlight(bookmark.path, query) : "Bookmarks"}</div>
        </div>
      </li>
    `;
    }).join("");
    emptyState.hidden = visibleResults.length > 0 || errorState.hidden === false;
    resultsList.hidden = visibleResults.length === 0;
    summary.textContent = `${bookmarks.length} bookmarks indexed`;
};
const openBookmark = (bookmark) => {
    if (!bookmark)
        return;
    const tabs = globalThis.chrome?.tabs;
    if (tabs?.create) {
        tabs.create({ url: bookmark.url });
        return;
    }
    window.open(bookmark.url, "_blank", "noopener");
};
const moveSelection = (direction) => {
    if (!visibleResults.length)
        return;
    const nextIndex = Math.max(0, Math.min(selectedIndex + direction, visibleResults.length - 1));
    if (nextIndex === selectedIndex)
        return;
    selectedIndex = nextIndex;
    render();
    const selected = resultsList.querySelector(".is-selected");
    selected?.scrollIntoView({ block: "nearest" });
};
const loadBookmarks = async () => {
    try {
        const chromeBookmarks = globalThis.chrome?.bookmarks;
        if (!chromeBookmarks?.getTree) {
            bookmarks = previewBookmarks;
            render();
            summary.textContent = "Preview data loaded";
            searchInput.focus();
            return;
        }
        const tree = await chromeBookmarks.getTree();
        bookmarks = flattenBookmarks(tree).sort((a, b) => b.dateAdded - a.dateAdded);
        render();
        searchInput.focus();
    }
    catch {
        summary.textContent = "Bookmark access unavailable";
        errorState.hidden = false;
        emptyState.hidden = true;
        resultsList.hidden = true;
    }
};
searchInput.addEventListener("input", () => {
    selectedIndex = 0;
    render();
});
searchInput.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown") {
        event.preventDefault();
        moveSelection(1);
    }
    if (event.key === "ArrowUp") {
        event.preventDefault();
        moveSelection(-1);
    }
    if (event.key === "Enter") {
        event.preventDefault();
        openBookmark(visibleResults[selectedIndex]);
    }
});
resultsList.addEventListener("mousemove", (event) => {
    const item = event.target.closest(".result");
    if (!item)
        return;
    const nextIndex = Number(item.dataset.index);
    if (nextIndex === selectedIndex)
        return;
    selectedIndex = nextIndex;
    render();
});
resultsList.addEventListener("click", (event) => {
    const item = event.target.closest(".result");
    if (!item)
        return;
    openBookmark(visibleResults[Number(item.dataset.index)]);
});
resultsList.addEventListener("error", (event) => {
    if (!(event.target instanceof HTMLImageElement))
        return;
    event.target.closest(".site-icon")?.classList.remove("has-favicon");
}, true);
document.addEventListener("DOMContentLoaded", loadBookmarks);
