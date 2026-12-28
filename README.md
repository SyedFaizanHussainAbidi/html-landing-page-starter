# HTML Landing Page Starter

A **semantic, accessible and responsive** landing page starter built with plain **HTML, CSS and a little vanilla JavaScript**. No framework, no build step, no web fonts. Validated with the W3C Nu checker and html-validate, tested with **axe-core** in a real browser, light and dark mode included.

![HTML5](https://img.shields.io/badge/HTML5-semantic-e34f26) ![CSS](https://img.shields.io/badge/CSS-no%20framework-1572b6) ![axe 0 violations](https://img.shields.io/badge/axe--core-0%20violations-success) ![License GPL-2.0](https://img.shields.io/badge/license-GPL--2.0-blue)

## Overview

Clients often need a one-page site fast: a service business, a launch page, a campaign page. Many free templates look good in a screenshot but ship heavy frameworks, icon fonts, sliders, missing labels and low-contrast text. This starter is the opposite: a clean base you can open in any editor, change in an afternoon and hand over to a client, or move into a WordPress or Shopify theme later.

## Problem it solves

- A ready structure for a small-business landing page: hero, features, process, testimonials, pricing, FAQ, contact form, footer.
- Accessible from the start (WCAG 2.2 AA checks with axe-core), so fixes are not left until the end.
- Fast by default: about 27 KB of HTML, CSS, JS and SVG in total, system fonts, no third-party requests.
- Works without JavaScript (menu stays visible, form uses browser validation).

## Market research (December 2026)

| What already exists | Strength | Gap this repo fills |
|---|---|---|
| Template galleries (TemplateMo, Colorlib, HubSpot lists) | Many visual styles | Often Bootstrap/jQuery, icon fonts, sliders; accessibility rarely tested |
| Tailwind / framework starters | Fast to style | Need a build step and framework knowledge; heavier for a client hand-off |
| Zero-dependency template posts and repos | Light | Usually a single file with no tests, no dark mode and no form accessibility |

The angle here: a documented, **tested** zero-dependency starter where accessibility and validation run in CI.

## Key features

- Semantic landmarks (`header`, `nav`, `main`, `section`, `footer`), one `h1`, logical heading order, skip link.
- Responsive layout with CSS Grid, `clamp()` type scale and `auto-fit` cards; no horizontal scroll at 320px.
- **Light and dark mode** with `prefers-color-scheme`, colours chosen for AA contrast in both.
- Mobile menu button with `aria-expanded`, closes on link click and Escape, focus returns to the button.
- Accessible FAQ with native `<details>`.
- Contact form: real `<label>`s, `autocomplete`, length limits, error text linked with `aria-describedby`, `aria-invalid`, a `role="status"` summary, focus moved to the first error, and a honeypot field for simple spam bots.
- `prefers-reduced-motion` support, visible `:focus-visible` outlines, 44px touch targets on controls.
- SEO basics: title, meta description, canonical, Open Graph tags, SVG favicon.
- Inline SVG icons (no icon font), `width`/`height` on images to avoid layout shift, deferred script.

## Technology stack

- HTML5, CSS (custom properties, Grid, `clamp()`), vanilla JavaScript (ES2020)
- Checks: [html-validate](https://html-validate.org/) (recommended + a11y presets), [W3C Nu HTML Checker](https://validator.github.io/validator/) (vnu-jar), Stylelint (standard config), axe-core + Playwright
- GitHub Actions

## Folder structure

```
html-landing-page-starter/
├── index.html                 # The page
├── assets/
│   ├── css/main.css           # Tokens, base, layout, components, sections, utilities
│   ├── js/main.js             # Menu toggle, footer year, form validation
│   └── images/
│       ├── favicon.svg
│       └── hero.svg           # Original illustration, replace with your own
├── tests/browser-test.mjs     # axe-core, keyboard, form and no-JS checks
├── .htmlvalidate.json
├── .stylelintrc.json
├── .github/workflows/ci.yml
└── package.json               # Dev tools only; the site itself has no dependencies
```

**How the files connect:** `index.html` loads `main.css` and `main.js` (with `defer`). All colours, spacing and radius live as custom properties at the top of `main.css`, so re-branding means changing a few variables. `main.js` only enhances what is already in the HTML.

## Installation

```bash
git clone https://github.com/SyedFaizanHussainAbidi/html-landing-page-starter.git
cd html-landing-page-starter
```

Open `index.html` in a browser, or serve the folder with any static server (for example `npx serve .`). Deploy by uploading the files to any host (cPanel, Netlify, GitHub Pages, Cloudflare Pages).

## Configuration

1. **Brand:** change `--color-primary` and the other tokens at the top of `assets/css/main.css` (also the dark-mode block). Re-check contrast after changing colours.
2. **Content:** edit text in `index.html`; replace the sample testimonials with real ones (with permission) and the example prices.
3. **SEO:** update `<title>`, meta description, canonical URL and Open Graph URL/image.
4. **Form:** set the form `action` to your handler, for example a PHP script on your host, a WordPress endpoint, or a form service. While `action="#"`, the script shows a demo message and sends nothing. Always validate and sanitize again on the server; browser validation is only for the user's convenience. Your handler should reject submissions where the hidden `website` field is filled.

## Usage examples

**Add a new section**

```html
<section class="section" id="team" aria-labelledby="team-title">
  <div class="container">
    <h2 id="team-title" class="section__title">Our team</h2>
    <ul class="cards" role="list">
      <li class="card"><h3>Name</h3><p>Role</p></li>
    </ul>
  </div>
</section>
```

Add a matching `<li><a href="#team">Team</a></li>` to the menu.

**Change the brand colour**

```css
:root { --color-primary: #0f766e; --color-primary-hover: #115e59; }
```

## How to test

```bash
npm install
npm test               # html-validate, W3C Nu checker, Stylelint, JS syntax
npx playwright install chromium   # once, or set CHROME_PATH to an installed Chrome
npm run test:browser   # axe-core (light, dark, 320px), keyboard menu, form, no-JS
```

Manual: use only the keyboard (Tab, Shift+Tab, Enter, Escape), zoom to 200%, try a screen reader (NVDA or VoiceOver), and run Lighthouse in Chrome DevTools.

## Screenshots

Run `npx serve .` and open the page; the layout adapts from 320px phones to wide desktops, with an automatic dark theme.

## Security considerations

Checks performed before publishing:

- No third-party scripts, fonts or trackers; no external requests at all.
- JavaScript writes only with `textContent` (no `innerHTML`), so no HTML injection from user input.
- The form sends nothing until you connect it; the README requires server-side validation and sanitizing.
- No secrets or API keys in the code.
- `rel` and `target` are not used on external links (there are none); if you add `target="_blank"`, also add `rel="noopener"`.

Limitations:

- The honeypot stops only simple bots. Add rate limiting or a CAPTCHA on the server if spam is a problem.
- Automated accessibility tests find many but not all issues; manual testing is still needed.
- Add security headers (Content-Security-Policy, etc.) on your web server; a static page cannot set them itself.

## Compatibility

- Current versions of Chrome, Edge, Firefox and Safari (desktop and mobile). Uses CSS `clamp()`, Grid and custom properties.
- `text-wrap: balance` is a progressive enhancement (ignored where unsupported).
- Dev tools: Node 20+ and Java 11+ (for the W3C checker).

## Future improvements

- Optional PHP form handler example with nonce-style token and server-side validation.
- A WordPress block theme and a Shopify section version of the same layout.
- Print stylesheet.

## License

GPL-2.0-or-later. See [LICENSE](LICENSE).
