![banner img](banner.png)

# React Todo App

A simple, minimal todo list. Add tasks, check them off, star the important ones, and keep everything between visits: your list is saved in the browser.

**Live demo:** https://r09521516.github.io/todo/

<p align="center">
  <img src="docs/screenshot.png" alt="Todo app showing starred, done and open tasks" width="360">
</p>

## Features

- **Add tasks**: each new task records the date and time it was created.
- **Edit in place**: click a task or the title ("Hello TODO!") to rename it.
- **Mark as done**: checked tasks fade and get a strike-through. Finishing a task removes its star.
- **Star important tasks**: starred tasks are highlighted.
- **Trash and restore**: deleted tasks go to the trash, where you can restore them or remove them for good.
- **Category views**: open the menu (☰) to switch between ALL, STARRED, UNDONE, DONE and TRASH.
- **Saved automatically**: tasks, the title, and done, starred and trash state are stored in `localStorage`, so they are still there after a reload. Data stays in your browser and is never sent to a server.

## Built with

- [React 18](https://react.dev/): UI and state
- [Vite 5](https://vitejs.dev/): dev server and build
- Browser `localStorage`: persistence
- HTML + CSS: layout and animations
- [Font Awesome](https://fontawesome.com/): icons
- [GitHub Pages](https://pages.github.com/) via [`gh-pages`](https://www.npmjs.com/package/gh-pages): hosting

## Getting started

Requires [Node.js](https://nodejs.org/) 18 or 20+.

```bash
git clone https://github.com/r09521516/todo.git
cd todo
npm install
npm run dev
```

Then open the URL Vite prints (the app is served under `/todo/`).

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Build for production into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |
| `npm run deploy` | Build and publish `dist/` to GitHub Pages |

To start over with an empty list, clear the site's data in your browser, or run `localStorage.clear()` in the developer console.

## Contact

- Email: leihsu97@gmail.com
- Project link: https://github.com/r09521516/todo

## Acknowledgments

- [Font Awesome](https://fontawesome.com/start)
