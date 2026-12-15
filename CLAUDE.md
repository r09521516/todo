# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev       # Vite dev server; app is served under /todo/ (vite.config.js base)
npm run build     # production build into dist/
npm run lint      # ESLint, --max-warnings 0 (must pass clean)
npm run deploy    # builds, then pushes dist/ to the gh-pages branch -> https://r09521516.github.io/todo/
```

There is no test framework. Verify changes in a browser: build, lint, then exercise the app (add, done, star, trash, restore, permanent remove, title edit, each view, and a reload).

`npm run deploy` publishes the **local working tree**, not master: deploy only from a committed, clean tree.

## Architecture

Single-page React 18 app. Almost everything is in `src/App.jsx` (`App` + `TaskBox`); persistence is in `src/storage.js`; styles are in `src/index.css` (`src/App.css` is all commented out).

### Task model and the id rule

A task is `{ id, word, time, val, del, tag }`: `val` = done, `del` = in trash, `tag` = starred. A done task is never starred (checking clears `tag`).

**`id` must equal the task's index in the `tasks` array.** New tasks get `id = prev.length`, and DOM ids are built from it (`taskbox${id}`, `check${id}`, `task-input${id}`, `task-tag${id}`, `btn-del${id}`, `btn-red${id}`, `task-x${id}`). Permanent removal therefore does not splice the array: it sets `id: -1` (filtered out of rendering). `loadTasks` drops `-1` entries and renumbers on load.

### Two layers: React state vs. imperative visibility

- **Data is React state.** All task changes go through `updateTask(id, changes)` (immutable `setTasks`); `useEffect`s save `tasks` and `title` to localStorage (`todo-app:tasks`, `todo-app:title`). Never mutate a task in place: nothing would re-render or save. `TaskBox` derives checkbox, opacity, strike-through, star and trash-button display from the task.
- **Which tasks are visible is not state.** The current view (ALL / STARRED / UNDONE / DONE / TRASH) lives only in the DOM: `handleSelect` -> `showSelect` / `displayHide` add and remove the `hidden` and `visuallyhidden` classes with `classList`, and also set the `#selected` label text and disable `#taskadd` outside ALL. The view is not persisted; a reload starts in ALL, so `TaskBox` hides trashed tasks on mount.

Consequences when editing:
- React owns `className` on `.box`. If a re-render changes that string, it wipes the classes added by `classList` and a hidden task reappears. Don't make a hidden box's `className` change.
- The 600 ms delays (`displayHide`, `showSelect`, trash-button swap in `TaskBox`, removal in `handleTaskX`) match the CSS `taskDel` animation in `index.css`. Change them together.
- The task checkbox is `display: none`; clicks go through its labels, and `label.isdo` sits on top of `label.undo`.

### Leftovers

`json-server`, `node-fetch` and the commented-out `fetch` block in `handleTaskAdd` are from an abandoned backend experiment. The app has no server: localStorage is its only storage.

## Local environment notes

This machine runs macOS 12 without Google Chrome, so the Playwright MCP browser (Chrome channel) can't start, and current Playwright no longer supports mac12. Browser checks work with `playwright@1.48.2` plus its bundled Chromium, installed outside the repo (`PLAYWRIGHT_BROWSERS_PATH=<dir> npx playwright install chromium`).
