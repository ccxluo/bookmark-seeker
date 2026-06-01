import { describe, expect, it } from "vitest";
import {
  type BookmarkItem,
  flattenBookmarks,
  getHostnameInitial,
  getSearchTerms,
  scoreBookmark,
  searchBookmarks
} from "../src/core.js";

describe("bookmark search core", () => {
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

  it("keeps folder paths and ignores folders", () => {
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

    expect(flat).toEqual([
      {
        id: "bookmark",
        title: "Docs",
        url: "https://example.com",
        path: "Work",
        dateAdded: 42
      }
    ]);
  });

  it("normalizes search whitespace and casing", () => {
    expect(getSearchTerms("  Chrome   DOCS  ")).toEqual(["chrome", "docs"]);
  });

  it("favors title matches over folder and URL matches", () => {
    const titleScore = scoreBookmark(bookmarks[0], ["chrome"]);
    const pathScore = scoreBookmark(bookmarks[0], ["work"]);
    const urlScore = scoreBookmark(bookmarks[0], ["developer"]);

    expect(titleScore).toBeGreaterThan(pathScore);
    expect(pathScore).toBeGreaterThan(urlScore);
  });

  it("filters and sorts matching results", () => {
    const results = searchBookmarks(bookmarks, "platform", 10);

    expect(results).toHaveLength(1);
    expect(results[0].title).toBe("OpenAI Platform");
    expect(results[0].score).toBeGreaterThan(0);
  });

  it("returns newest bookmarks when query is empty", () => {
    const results = searchBookmarks(bookmarks, "", 2);

    expect(results.map((item) => item.id)).toEqual(["3", "2"]);
  });

  it("returns the first hostname letter with a fallback", () => {
    expect(getHostnameInitial("https://www.example.com/path")).toBe("E");
    expect(getHostnameInitial("not a url")).toBe("B");
  });
});
