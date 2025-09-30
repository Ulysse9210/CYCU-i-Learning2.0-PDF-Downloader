// background.js
// Manifest V3 service worker

// Config
const AUTO_DOWNLOAD = false; // 若 true，偵測到就自動下載；false = 只列出通知/popup
const TARGET_HOSTS = ["ilearning.cycu.edu.tw"]; // 可擴充

// Item structure: { url, filename, time }

function isPdfUrl(url) {
  try {
    const u = new URL(url);
    const path = u.pathname + (u.search || "");
    // Match .pdf at the end of the path
    return /\.pdf(\b|$)/i.test(path);
  } catch (e) {
    return false;
  }
}

function extractFilename(url) {
  try {
    const u = new URL(url);
    const path = u.pathname;
    const segments = path.split("/");
    let filename = segments.pop() || "download.pdf";
    // Remove query parameters if any
    filename = filename.split("?")[0];
    // Ensure it ends with .pdf
    if (!filename.toLowerCase().endsWith(".pdf")) {
      filename += ".pdf";
    }
    return decodeURIComponent(filename);
  } catch (e) {
    return "download.pdf";
  }
}

function downloadPdf(item) {
  chrome.downloads.download({
    url: item.url,
    filename: item.filename,
    conflictAction: "uniquify",
    saveAs: false,
  });
}

// Listen to web requests
chrome.webRequest.onCompleted.addListener(
  (details) => {
    const url = details.url;
    const tabId = details.tabId;
    if (tabId < 0) return; // Ignore if not related to a tab

    // Initialize found if not present
    chrome.storage.session.get([tabId.toString()], (data) => {
      const list = data[tabId.toString()] || {};
      if (isPdfUrl(url) && !(url in list)) {
        const filename = extractFilename(url);
        const time = new Date().toISOString();
        list[url] = { url, filename, time };
        const toSave = {};
        toSave[tabId.toString()] = list;
        chrome.storage.session.set(toSave);
        console.log("Detected PDF URL:", list[url]);
      }
    });
  },
  {
    urls: TARGET_HOSTS.map((host) => `*://${host}/*`),
    types: ["main_frame", "sub_frame", "xmlhttprequest", "other"],
  }
);

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === "loading") { // 當頁面重新載入或導航
    chrome.storage.session.remove(tabId.toString());
  }
});

chrome.tabs.onRemoved.addListener((tabId, removeInfo) => {
  chrome.storage.session.remove(tabId.toString());
});