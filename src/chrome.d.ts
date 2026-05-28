export {};

declare global {
  interface ChromeBookmarkTreeNode {
    id: string;
    title?: string;
    url?: string;
    dateAdded?: number;
    children?: ChromeBookmarkTreeNode[];
  }

  interface ChromeApi {
    bookmarks?: {
      getTree(): Promise<ChromeBookmarkTreeNode[]>;
    };
    runtime?: {
      getURL(path: string): string;
    };
    tabs?: {
      create(options: { url: string }): void;
    };
  }

  var chrome: ChromeApi | undefined;
}

