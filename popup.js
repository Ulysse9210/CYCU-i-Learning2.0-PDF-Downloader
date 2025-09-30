const listContainer = document.getElementById("list");

function updateList(items) {
    listContainer.innerHTML = "";
    items.forEach(item => {
        const div = document.createElement("div");
        div.classList.add("d-flex", "justify-content-center", "align-items-center");

        const title = document.createElement("h5")
        title.classList.add("mb-0");

        const badge = document.createElement("span")
        badge.classList.add("badge", "bg-success", "me-2");
        badge.textContent = 'PDF';

        const titleText = document.createTextNode(item.filename);

        title.appendChild(badge);
        title.appendChild(titleText);

        const button = document.createElement("button");
        button.classList.add("btn", "bg-success");
        button.textContent = 'Download';
        button.onclick = () => {
            chrome.downloads.download({
                url: item.url,
                filename: item.filename,
                conflictAction: "uniquify",
                saveAs: false,
            });
        };

        div.appendChild(title);
        div.appendChild(button);

        console.log(div.innerHTML);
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