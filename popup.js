const listContainer = document.getElementById("list");

function updateList(items) {
    listContainer.innerHTML = "";
    items.forEach(item => {
        const div = document.createElement("div");

        const title = document.createElement("span");
        title.textContent = item.filename;
        title.className = "filename";

        const btn = document.createElement("button");
        btn.textContent = "Download";
        btn.onclick = () => {
            chrome.downloads.download({
                url: item.url,
                filename: item.filename,
                conflictAction: "uniquify",
                saveAs: false,
            });
        };

        const pdfLink = document.createElement("a");
        pdfLink.href = item.url;
        pdfLink.textContent = "View PDF";
        pdfLink.target = "_blank";
        pdfLink.style.marginLeft = "10px";

        div.appendChild(title);
        div.appendChild(btn);
        div.appendChild(pdfLink);

        listContainer.appendChild(div);
    });
}

function getCurrentTab(callback) {
    let queryOptions = { active: true, lastFocusedWindow: true };
    chrome.tabs.query(queryOptions, ([tab]) => {
      if (chrome.runtime.lastError)
      console.error(chrome.runtime.lastError);
      // `tab` will either be a `tabs.Tab` instance or `undefined`.
      callback(tab);
    });
  }

function loadItems(tab) {
    if (!tab) {
        listContainer.innerHTML = "<i>No active tab detected.</i>";
        return;
    }

    chrome.storage.session.get([tab.id.toString()], (data) => {
        const list = data[tab.id.toString()];
        if (list) {
            const items = Object.values(list).sort((a, b) => new Date(b.time) - new Date(a.time));
            updateList(items);
        } else {
            listContainer.innerHTML = "<i>No PDF URLs detected in this tab.</i>";
        }
    });
}

document.addEventListener("DOMContentLoaded", () => {
    getCurrentTab((tab) => {
        loadItems(tab);
    });
});