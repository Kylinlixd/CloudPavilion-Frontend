# Mobile Safe Area Adaptation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Keep every mobile page's content below the iOS status bar/Dynamic Island and keep fixed notifications above the bottom Home Indicator without changing desktop layout.

**Architecture:** Enable `viewport-fit=cover` in the document viewport, define safe-area CSS variables once in `src/styles.css`, and apply the top/bottom insets at `#root` plus the existing sticky topbar and fixed toast. This keeps the behavior centralized so login, protected routes, and fallback pages inherit it without React changes.

**Tech Stack:** React 19, Vite 7, TypeScript, Vitest, CSS environment variables (`env(safe-area-inset-*)`).

---

### Task 1: Add a failing safe-area regression test

**Files:**
- Create: `src/safe-area.test.ts`

- [ ] **Step 1: Write the failing test**

Create a static contract test that reads the checked-in entry HTML and global stylesheet, then asserts the browser viewport opt-in and the selectors that must consume the inset variables:

```ts
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const projectRoot = process.cwd()
const indexHtml = readFileSync(resolve(projectRoot, 'index.html'), 'utf8')
const stylesCss = readFileSync(resolve(projectRoot, 'src/styles.css'), 'utf8')

describe('mobile safe-area contract', () => {
  it('opts the document into the full safe-area viewport', () => {
    expect(indexHtml).toContain('viewport-fit=cover')
  })

  it('protects the root, sticky header, and fixed toast from device insets', () => {
    expect(stylesCss).toContain('--safe-area-top: env(safe-area-inset-top, 0px)')
    expect(stylesCss).toContain('--safe-area-bottom: env(safe-area-inset-bottom, 0px)')
    expect(stylesCss).toMatch(/#root\s*\{[^}]*padding-top:\s*var\(--safe-area-top\)/s)
    expect(stylesCss).toMatch(/\.topbar\s*\{[^}]*top:\s*var\(--safe-area-top\)/s)
    expect(stylesCss).toMatch(/\.toast\s*\{[^}]*bottom:\s*calc\(22px \+ var\(--safe-area-bottom\)\)/s)
    expect(stylesCss).toContain('100svh')
  })
})
```

- [ ] **Step 2: Run the test to verify it fails for the missing behavior**

Run:

```bash
npm test -- --run src/safe-area.test.ts
```

Expected: Vitest reports failures because `index.html` lacks `viewport-fit=cover` and `src/styles.css` lacks the safe-area variables/selectors.

- [ ] **Step 3: Commit the failing test**

```bash
git add src/safe-area.test.ts
git commit -m "test: define mobile safe area contract"
```

### Task 2: Implement the centralized safe-area layout rules

**Files:**
- Modify: `index.html:5` — add `viewport-fit=cover` to the existing viewport meta tag.
- Modify: `src/styles.css:3-39` — define safe-area variables, make the root/full-height fallback stable, and move the sticky topbar boundary below the top inset.
- Modify: `src/styles.css:292` — offset the fixed toast from the bottom inset.

- [ ] **Step 1: Update the document viewport**

Change the existing viewport meta tag to:

```html
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
```

- [ ] **Step 2: Add the safe-area variables and root padding**

Extend `:root` with:

```css
  --safe-area-top: env(safe-area-inset-top, 0px);
  --safe-area-right: env(safe-area-inset-right, 0px);
  --safe-area-bottom: env(safe-area-inset-bottom, 0px);
  --safe-area-left: env(safe-area-inset-left, 0px);
```

Update the global height rules to keep the existing `100vh` fallback while preferring the stable mobile viewport, and add the root inset boundary:

```css
html { min-width: 320px; min-height: 100%; background: var(--paper); }
body { margin: 0; min-width: 320px; min-height: 100vh; min-height: 100svh; background: var(--paper); }
#root { min-height: 100vh; min-height: 100svh; padding-top: var(--safe-area-top); padding-bottom: var(--safe-area-bottom); }
```

The fallback value in every `env()` call is `0px`, so desktop browsers retain the current spacing.

- [ ] **Step 3: Keep the sticky topbar below the top inset**

Change `.topbar`'s existing `top: 0` declaration to:

```css
top: var(--safe-area-top);
```

The root padding handles the initial document position; the sticky offset handles the same boundary after scrolling.

- [ ] **Step 4: Keep fixed Toasts above the bottom inset**

Change `.toast`'s existing `bottom: 22px` declaration to:

```css
bottom: calc(22px + var(--safe-area-bottom));
```

- [ ] **Step 5: Run the focused regression test**

Run:

```bash
npm test -- --run src/safe-area.test.ts
```

Expected: both safe-area tests pass.

- [ ] **Step 6: Commit the implementation**

```bash
git add index.html src/styles.css src/safe-area.test.ts
git commit -m "fix: keep mobile pages below device safe areas"
```

### Task 3: Verify the full frontend

**Files:**
- No additional files.

- [ ] **Step 1: Run all tests**

Run:

```bash
npm test -- --run
```

Expected: Vitest exits with code 0 and reports 0 failed tests.

- [ ] **Step 2: Run the linter**

Run:

```bash
npm run lint
```

Expected: ESLint exits with code 0 and reports no errors.

- [ ] **Step 3: Run the production build**

Run:

```bash
npm run build
```

Expected: TypeScript compilation and Vite production bundling exit with code 0.

- [ ] **Step 4: Inspect the final diff**

Run:

```bash
git diff HEAD~1 --check
git status --short
```

Expected: no whitespace errors; only the safe-area test, viewport, and global CSS changes are present after the implementation commit (the earlier design and plan commits remain separate).
