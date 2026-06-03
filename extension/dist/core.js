export const normalize = (value) => value.toLowerCase().trim();
export const getSearchTerms = (query) => normalize(query).split(/\s+/).filter(Boolean);
export const flattenBookmarks = (nodes, folders = []) => {
    const items = [];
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
export const scoreBookmark = (bookmark, terms) => {
    const title = normalize(bookmark.title);
    const url = normalize(bookmark.url);
    const path = normalize(bookmark.path);
    let score = 0;
    for (const term of terms) {
        if (title === term)
            score += 120;
        if (title.startsWith(term))
            score += 80;
        if (title.includes(term))
            score += 48;
        if (path.includes(term))
            score += 24;
        if (url.includes(term))
            score += 18;
    }
    return score;
};
export const searchBookmarks = (bookmarks, query, maxResults = 30) => {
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
export const getHostnameInitial = (url) => {
    try {
        return new URL(url).hostname.replace(/^www\./, "").charAt(0).toUpperCase() || "B";
    }
    catch {
        return "B";
    }
};
