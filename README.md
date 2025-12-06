# ChatGPT Prompt Sidebar (prototype)

## What it does
Shows a sidebar on chat.openai.com listing the prompts you typed in the current conversation. Click a prompt to jump to it.

## Install (developer / test)
1. Download or clone this repo.
2. Open Chrome → `chrome://extensions/`
3. Enable **Developer mode** (top-right).
4. Click **Load unpacked** and select this project folder.
5. Open **https://chat.openai.com/**, open a conversation, and try sending prompts.

## Notes
- All data is stored locally in Chrome's extension storage.
- The script uses heuristics to find user messages. If it misses messages, inspect the page and update selectors in `content.js`.
