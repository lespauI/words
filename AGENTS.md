# Agent Rules — words-game

## Target Device

**iPad 3rd generation (2012), iOS 9.3.6, Safari 9.1 (WebKit)**

This is a hard constraint. Every code change must run on this device without polyfills or transpilation.

---

## JavaScript Rules

Use **ES5-style JavaScript only**. The existing code already follows this — keep it that way.

| Rule | Good | Bad |
|---|---|---|
| Variable declarations | `var` | `let`, `const` |
| Functions | `function foo() {}` | `() => {}` arrow functions |
| String formatting | `'hello ' + name` | `` `hello ${name}` `` template literals |
| Classes | constructor functions | `class Foo {}` |
| Iteration | `for (var i=0; ...)` | `for...of`, `Array.from` |
| Async | callbacks, no Promises | `fetch`, `async/await` |
| Modules | `<script src="...">` tags | `import / export` |
| Array spread | `[].concat(arr)` | `[...arr]` |
| Object spread | `Object.assign({}, obj)` | `{ ...obj }` |
| Default params | manual `arg = arg || default` | `function f(x = 1)` |
| Destructuring | `var x = obj.x` | `var { x } = obj` |

**No external network requests.** No `fetch`, no CDN scripts, no remote fonts. Everything must be self-contained.

---

## CSS Rules

| Rule | Good | Bad |
|---|---|---|
| Flexbox | always include `-webkit-` prefix variants | flexbox without `-webkit-` |
| Transitions | include `-webkit-transition` | `transition` only |
| Transforms | include `-webkit-transform` | `transform` only |
| Animations | include both `@-webkit-keyframes` and `@keyframes`, `-webkit-animation` | keyframes/animation without prefix |
| Box sizing | include `-webkit-box-sizing` | `box-sizing` only |
| Overflow scrolling | `-webkit-overflow-scrolling: touch` on scroll containers | omitting this on iOS |
| Grid layout | **do not use** | `display: grid` |
| Custom properties | **do not use** | `var(--color)` |
| Backface visibility | include `-webkit-backface-visibility` | without prefix |

The existing code already includes all `-webkit-` prefixes — maintain this pattern everywhere.

---

## Emoji Rules

The device renders **Unicode 8.0 / Emoji 3.0** (iOS 9.3, released 2016-03-21). Use only emojis from that set.

**Safe to use — Emoji 1.0–3.0 (pre-2016):**
- All classic smileys: 😀 😊 😄 😂 😍 😢 😡
- Animals: 🐶 🐱 🐭 🐰 🐻 🐼 🐨 🐯 🦁 🐮 🐷 🐸 🐙 🐧 🐦 🐤 🐣 🦄
- Food: 🍎 🍊 🍋 🍇 🍓 🍕 🍔 🎂 🍭 🍬
- Objects: ✏️ 📖 📚 🎮 🏆 ⭐ 🌟 💡 🔑 🗝 🔒 🔔
- Symbols: ➕ ➖ ✅ ❌ ❓ ❗ 🔴 🔵 🟡 (basic colored circles)
- Activities: 🎯 🎲 🎪 ⚽ 🏀 🎨 🎭
- Travel: 🏠 🏰 🚗 🚀 🌍

**Do NOT use — added in Emoji 4.0+ (2016 or later):**
- 🤣 🤔 🤗 🤩 🥳 🥰 — "W-face" smileys (Unicode 9+)
- 🦊 🦋 🦖 🦕 🦑 🦞 — newer animals
- 🥑 🥦 🧀 🥐 — newer food
- 🧩 🎰 (some variants) — newer objects
- Any emoji using ZWJ sequences (family combos like 👨‍👩‍👧)
- Skin tone modifier variants (🏻🏼🏽🏾🏿)
- Flag emojis (🇷🇺 etc.) — unreliable on older iOS

**When in doubt:** check [emojipedia.org/apple/ios-9.3](https://emojipedia.org/apple/ios-9.3) to confirm support.

---

## Audio

Web Audio API (`AudioContext` / `webkitAudioContext`) **is available** on Safari 9.1. The existing audio engine works — keep the same pattern:
- Always use `window.AudioContext || window.webkitAudioContext`
- Always wrap audio calls in `try/catch`
- Resume context on user gesture (`audioCtx.resume()`)

---

## Deployment

**GitHub Pages** — the `main` branch is served directly as a static site.

- All paths must be **relative** (e.g. `shared/styles.css`, not `/shared/styles.css`) so the site works regardless of the repository subdirectory GitHub Pages serves from.
- No build step, no `gh-pages` branch, no CI pipeline — pushing to `main` deploys immediately.
- Never add files that require a server (no `.php`, no server-side logic, no `_redirects`).
- Keep the repo root clean: `index.html` is the entry point.

---

## General

- No build tools, no npm, no bundlers. Files are served as static HTML.
- All game files are self-contained pages. Shared code lives in `shared/` and is loaded via `<script src>` and `<link rel="stylesheet">`.
- Test in Safari or a WebKit-based browser. Chrome/Firefox may accept code that Safari 9 rejects.
- The app is in **Russian** (`lang="ru"`). Keep all user-visible text in Russian.
- Target audience is **children aged 5–7**. All text, instructions, and UI must be simple, short, and readable for early readers. No complex vocabulary, no long sentences.
- Feedback must be immediate, positive, and encouraging. Wrong answers should never feel punishing.
- Font sizes must be large and legible (minimum `18px` for body text, `24px+` for game content).
- Touch targets must be large (minimum `44×44px`) — children have imprecise taps.
- No timed pressure mechanics unless the game is specifically about time (e.g. `clock.html`).
