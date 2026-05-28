import test from "node:test";
import assert from "node:assert/strict";
import {
  type BookmarkItem,
  flattenBookmarks,
  getHostnameInitial,
  getSearchTerms,
  scoreBookmark,
  searchBookmarks
} from "../src/core.js";

const bookmarks: BookmarkItem[] = [
  {
    id: "1",
    title: "Chrome Extensions Documentation",
    url: "https://developer.chrome.com/docs/extensions",
    path: "Work / Development",
    dateAdded: 100
  },
  {
    id: "2",
    title: "Recipe Ideas",
    url: "https://example.com/recipes",
    path: "Personal / Cooking",
    dateAdded: 200
  },
  {
    id: "3",
    title: "OpenAI Platform",
    url: "https://platform.openai.com",
    path: "AI / Tools",
    dateAdded: 300
  }
];

test("flattenBookmarks keeps folder paths and ignores folders", () => {
  const flat = flattenBookmarks([
    {
      id: "root",
      title: "",
      children: [
        {
          id: "folder",
          title: "Work",
          children: [
            {
              id: "bookmark",
              title: "Docs",
              url: "https://example.com",
              dateAdded: 42
            }
          ]
        }
      ]
    }
  ]);

  assert.deepEqual(flat, [
    {
      id: "bookmark",
      title: "Docs",
      url: "https://example.com",
      path: "Work",
      dateAdded: 42
    }
  ]);
});

test("getSearchTerms normalizes whitespace and casing", () => {
  assert.deepEqual(getSearchTerms("  Chrome   DOCS  "), ["chrome", "docs"]);
});

test("scoreBookmark favors title matches over folder and URL matches", () => {
  const titleScore = scoreBookmark(bookmarks[0], ["chrome"]);
  const pathScore = scoreBookmark(bookmarks[0], ["work"]);
  const urlScore = scoreBookmark(bookmarks[0], ["developer"]);

  assert.ok(titleScore > pathScore);
  assert.ok(pathScore > urlScore);
});

test("searchBookmarks filters and sorts matching results", () => {
  const results = searchBookmarks(bookmarks, "platform", 10);

  assert.equal(results.length, 1);
  assert.equal(results[0].title, "OpenAI Platform");
  assert.ok(results[0].score > 0);
});

test("searchBookmarks returns newest bookmarks when query is empty", () => {
  const results = searchBookmarks(bookmarks, "", 2);

  assert.deepEqual(results.map((item) => item.id), ["3", "2"]);
});

test("getHostnameInitial returns the first hostname letter with a fallback", () => {
  assert.equal(getHostnameInitial("https://www.example.com/path"), "E");
  assert.equal(getHostnameInitial("not a url"), "B");
});

