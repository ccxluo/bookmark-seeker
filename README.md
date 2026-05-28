# Bookmark Seeker

Bookmark Seeker is a small Chrome extension for quickly finding bookmarks by keyword.

## Project Name

**Bookmark Seeker** is the working name. It is direct, memorable, and describes the job of the extension.

## MVP Goal

Open the extension popup, type a few keywords, and open the best matching bookmark without touching Chrome's bookmark manager.

## Small Tasks

1. Create a Manifest V3 extension shell.
2. Request bookmark access with the `bookmarks` permission.
3. Build a compact popup search interface.
4. Read and flatten Chrome's bookmark tree.
5. Search bookmark titles, URLs, and folder paths.
6. Support keyboard navigation with Up, Down, and Enter.
7. Open the selected bookmark in a new tab.
8. Add empty, loading, and error states.
9. Polish the UI for quick scanning.
10. Load the unpacked extension in Chrome and test with real bookmarks.

## Development

This project uses TypeScript with no runtime dependencies.

```sh
npm run build
npm test
npm run check
```

The popup entrypoint is `src/popup.ts`. Core bookmark search logic lives in `src/core.ts` and is covered by tests in `tests/core.test.ts`.

## Later Ideas

- Fuzzy search and typo tolerance.
- Recent or frequently opened bookmark boosting.
- Pin favorite matches.
- Search aliases or manual tags.
- Optional side panel for larger result sets.

## Run Locally

1. Open `chrome://extensions`.
2. Enable Developer Mode.
3. Click **Load unpacked**.
4. Select this project folder.
5. Click the Bookmark Seeker toolbar icon or use `Command+Shift+K` on macOS.

Run `npm run build` before reloading the extension after TypeScript changes.
