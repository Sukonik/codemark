# CodeMark Royal UI

[README](../README.md) · [CLAUDE.md rules](../CLAUDE.md)

**CodeMark Royal UI** is our own interface system. It borrows ideas from three open-source projects and ships as plain CSS and JavaScript, so the game stays static files with no build step.

| Source | What we took | Where it lives |
|---|---|---|
| [Tailwind CSS](https://github.com/tailwindlabs/tailwindcss) | A spacing scale and a few utility classes (`.flex`, `.gap-2`, `.text-muted`) | `css/royal.css` |
| [shadcn/ui](https://github.com/shadcn-ui/ui) | Semantic design tokens (`--background`, `--card`, `--primary`, `--muted`, `--border`, `--ring`, `--radius`) and component variants (default, secondary, outline, ghost, destructive; sizes sm, lg, icon) | `css/royal.css` |
| [Base UI](https://github.com/mui/base-ui) | Headless, accessible behavior: tabs with roving focus and arrow keys, a labeled dialog with a focus trap, focus restored on close | `js/royal.js` |

## Why not install them

Tailwind, shadcn/ui and Base UI are built for React and a build step. CODEMARK's rule is static files with no dependency beyond Phaser, because it deploys straight to GitHub Pages. Royal UI keeps the same vocabulary, so moving to the real libraries later (for the Godot or web 3D client) is a rename, not a redesign. If the project ever accepts a build step, this is the place to swap them in.

## Components

Use the `r-*` classes for new markup. Older class names are mapped onto the same rules, so existing menus match.

| Component | New class | Also styles |
|---|---|---|
| Button | `r-btn r-btn--default / secondary / outline / ghost / destructive`, `--sm / --lg / --icon` | `.primary`, `.ghost`, `.row button`, `.icon-btn` |
| Card | `r-card` | `.sheet-card` |
| Badge | `r-badge` | `.tag-planned` |
| Input | `r-input` | `.textin`, `textarea`, `.row select` |
| Progress | `r-progress` | `.meter` |
| Tabs | roles wired by `wireTabs()` | `.tabs button` |

## Two-level tabs (v0.9)

The main menu has too many pages for one row, so it uses two: six **groups** (`#sheetGroups`, a six-column grid, no scrolling) and the **pages** of the open group (`#sheetTabs`, wraps instead of scrolling). Both rows use `wireTabs()` with roving focus and arrow keys. The list lives in one `MENU` array in `js/ui.js`; a new page is one line. The header carries a **Save / Load** button and a "Saved 2 min ago" line, so saving is one tap from any page.

## Responsiveness rules

- Buttons show a pressed state on pointer down, not on release (iOS delays `:active`).
- Taps have no 300 ms delay (`touch-action: manipulation`).
- Sheets open in under 200 ms; they respect `prefers-reduced-motion`.
- Re-rendering a menu keeps your scroll position and keyboard focus.
- The Terminal updates in place and is never re-rendered by game events.
- Touch targets are at least 40 px.

## Accessibility

Tabs use `role=tablist/tab/tabpanel` with arrow, Home and End keys. The menu is a modal dialog: labeled, Tab stays inside, Esc closes, focus returns to where you were.
