export interface BookmarkNode {
  id: string;
  title?: string;
  url?: string;
  dateAdded?: number;
  children?: BookmarkNode[];
}

export interface BookmarkItem {
  id: string;
  title: string;
  url: string;
  path: string;
  dateAdded: number;
}

export interface SearchResult extends BookmarkItem {
  score: number;
}

export const normalize = (value: string): string => value.toLowerCase().trim();

export const getSearchTerms = (query: string): string[] =>
  normalize(query).split(/\s+/).filter(Boolean);

export const flattenBookmarks = (nodes: BookmarkNode[], folders: string[] = []): BookmarkItem[] => {
  const items: BookmarkItem[] = [];

  for (const node of nodes) {
    if (node.url) {
      items.push({
        id: node.id,
        title: node.title || node.url,
        url: node.url,
        path: folders.join(" / "),
        dateAdded: node.dateAdded || 0
      });
      continue;
    }

    const nextFolders = node.title ? [...folders, node.title] : folders;
    if (node.children) {
      items.push(...flattenBookmarks(node.children, nextFolders));
    }
  }

  return items;
};

export const scoreBookmark = (bookmark: BookmarkItem, terms: string[]): number => {
  const title = normalize(bookmark.title);
  const url = normalize(bookmark.url);
  const path = normalize(bookmark.path);
  let score = 0;

  for (const term of terms) {
    if (title === term) score += 120;
    if (title.startsWith(term)) score += 80;
    if (title.includes(term)) score += 48;
    if (path.includes(term)) score += 24;
    if (url.includes(term)) score += 18;
  }

  return score;
};

export const searchBookmarks = (
  bookmarks: BookmarkItem[],
  query: string,
  maxResults = 30
): SearchResult[] => {
  const terms = getSearchTerms(query);

  return bookmarks
    .map((bookmark) => ({
      ...bookmark,
      score: terms.length ? scoreBookmark(bookmark, terms) : bookmark.dateAdded
    }))
    .filter((bookmark) => !terms.length || bookmark.score > 0)
    .sort((a, b) => b.score - a.score || a.title.localeCompare(b.title))
    .slice(0, maxResults);
};

export const getHostnameInitial = (url: string): string => {
  try {
    return new URL(url).hostname.replace(/^www\./, "").charAt(0).toUpperCase() || "B";
  } catch {
    return "B";
  }
};

