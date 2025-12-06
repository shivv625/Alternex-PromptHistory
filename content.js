// content.js

console.log("[PromptSidebar] content script loaded");

let promptEntries = [];

/**
 * Create sidebar and toggle button
 */
function createSidebar() {
  if (document.getElementById("cgpt-prompt-sidebar")) {
    return; // already created
  }

  // Sidebar
  const sidebar = document.createElement("div");
  sidebar.id = "cgpt-prompt-sidebar";
  sidebar.innerHTML = `
    <h3>Prompt History</h3>
    <div id="cgpt-prompt-list"></div>
  `;
  document.body.appendChild(sidebar);

  // Toggle button
  const toggle = document.createElement("button");
  toggle.id = "cgpt-sidebar-toggle";
  toggle.textContent = "Prompts";
  toggle.addEventListener("click", () => {
    sidebar.style.display = (sidebar.style.display === "none") ? "block" : "none";
  });
  document.body.appendChild(toggle);

  console.log("[PromptSidebar] sidebar created");
}

/**
 * Find all user message nodes in the current chat
 * ChatGPT uses data-message-author-role="user"
 */
function getUserMessageNodes() {
  const nodes = Array.from(
    document.querySelectorAll("[data-message-author-role='user']")
  );
  console.log("[PromptSidebar] found user messages:", nodes.length);
  return nodes;
}

/**
 * Extract text from a message node
 */
function getMessageText(node) {
  if (!node) return "";
  return (node.innerText || "").trim();
}

/**
 * Build the promptEntries array from DOM
 */
function refreshPromptEntries() {
  const nodes = getUserMessageNodes();
  promptEntries = nodes.map((node, index) => ({
    id: index,
    text: getMessageText(node),
    node
  }));
  renderPromptList();
}

/**
 * Render list of prompts in sidebar
 */
function renderPromptList() {
  const list = document.getElementById("cgpt-prompt-list");
  if (!list) return;

  list.innerHTML = "";

  if (!promptEntries.length) {
    const empty = document.createElement("div");
    empty.textContent = "No prompts found yet. Ask something to ChatGPT.";
    empty.style.fontSize = "12px";
    empty.style.color = "#666";
    list.appendChild(empty);
    return;
  }

  promptEntries.forEach((entry, idx) => {
    const item = document.createElement("div");
    item.className = "cgpt-prompt-item";

    const label = entry.text || "(empty prompt)";
    item.textContent = `${promptEntries.length - idx}. ${label}`;

    item.title = entry.text;

    item.addEventListener("click", () => {
      scrollToPrompt(entry);
    });

    list.appendChild(item);
  });
}

/**
 * Scroll to the selected prompt in the chat
 */
function scrollToPrompt(entry) {
  if (!entry || !entry.node) return;

  entry.node.scrollIntoView({
    behavior: "smooth",
    block: "center"
  });

  entry.node.classList.add("cgpt-prompt-highlight");
  setTimeout(() => {
    entry.node.classList.remove("cgpt-prompt-highlight");
  }, 2000);
}

/**
 * Set up MutationObserver to update prompts when chat changes
 */
function setupObserver() {
  const target = document.querySelector("main") || document.body;

  const observer = new MutationObserver((mutations) => {
    let shouldRefresh = false;

    for (const mut of mutations) {
      for (const node of mut.addedNodes) {
        if (!(node instanceof Element)) continue;
        if (node.matches("[data-message-author-role='user']") ||
            node.querySelector?.("[data-message-author-role='user']")) {
          shouldRefresh = true;
        }
      }
    }

    if (shouldRefresh) {
      console.log("[PromptSidebar] mutation detected, refreshing prompts");
      refreshPromptEntries();
    }
  });

  observer.observe(target, {
    childList: true,
    subtree: true
  });

  console.log("[PromptSidebar] mutation observer attached");
}

/**
 * Initialize everything
 */
function initPromptSidebar() {
  try {
    createSidebar();
    refreshPromptEntries();
    setupObserver();
  } catch (e) {
    console.error("[PromptSidebar] init error:", e);
  }
}

// Wait until DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initPromptSidebar);
} else {
  initPromptSidebar();
}
