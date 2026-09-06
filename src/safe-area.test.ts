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
