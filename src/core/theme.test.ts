import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * The library owns structure and motion; the HOST owns colour and font.
 *
 * These tests lock that contract down. They read the shipped CSS, because the
 * regression this guards against is a stylesheet quietly re-introducing a
 * palette (and therefore silently overriding whatever theme the host set).
 */

const core = (file: string) => readFileSync(resolve(__dirname, file), 'utf8');

const themeCss = core('theme.css');
const componentsCss = core('components.css');

/** Strip comments so documentation examples are never mistaken for rules. */
const rules = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, '');

describe('colour tokens belong to the host', () => {
  const css = rules(themeCss);

  it('ships no palette of its own', () => {
    // No hard-coded colours anywhere in the token layer.
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(css).not.toMatch(/\brgba?\(/i);
    expect(css).not.toMatch(/\bhsla?\(/i);
  });

  it('derives every colour token from the host palette', () => {
    expect(css).toMatch(/--lotus-primary:\s*var\(--primary/);
    expect(css).toMatch(/--lotus-secondary:\s*var\(--secondary/);
    expect(css).toMatch(/--lotus-background:\s*var\(--background/);
    expect(css).toMatch(/--lotus-border-color:\s*var\(--lotus-secondary\)/);
  });

  it('gives every token a fallback for hosts that set nothing', () => {
    expect(css).toMatch(/--lotus-primary:\s*var\(--primary,\s*currentColor\)/);
    expect(css).toMatch(/--lotus-secondary:\s*var\(--secondary,\s*var\(--lotus-primary\)\)/);
    expect(css).toMatch(/--lotus-background:\s*var\(--background,\s*transparent\)/);
  });

  it('does not substitute its own palette in any mode', () => {
    // Light/dark are fine — inventing a grey pair for them is not. The host
    // defines its mode palettes; lotus only ever reads host tokens.
    expect(css).not.toMatch(/\.lotus-dark\s*{[^}]*--lotus-background/);
    expect(css).not.toMatch(/prefers-color-scheme/);
  });

  it('exposes a separate surface token for raised panels (e.g. the modal)', () => {
    expect(css).toMatch(/--lotus-surface:\s*var\(--lotus-background\)/);
  });
});

describe('typography belongs to the host', () => {
  const css = rules(themeCss);

  it('inherits the host font by default', () => {
    expect(css).toMatch(/font-family:\s*var\(--lotus-font-sans,\s*inherit\)/);
  });

  it('keeps an explicit opt-in to the bundled stack', () => {
    expect(css).toMatch(/--lotus-font-sans-default:/);
  });
});

describe('components never guess the theme', () => {
  const css = rules(componentsCss);

  it('does not recolour components per theme class', () => {
    // Contrast hints are host-declared hooks, not theme lookups.
    expect(css).not.toMatch(/prefers-color-scheme/);
  });

  it('paints the modal from the host surface token', () => {
    expect(css).toMatch(/\.lotus-modal-container\s*{[^}]*background:\s*var\(--lotus-surface/);
  });

  it('tints the modal scrim from the host surface, not black', () => {
    const scrim = css.match(/\.lotus-modal-backdrop\s*{([^}]*)}/)?.[1] ?? '';
    expect(scrim).toMatch(/var\(--lotus-surface/);
  });

  it('lets the host declare logo contrast instead of inferring it', () => {
    expect(css).toMatch(/--lotus-nav-logo-invert/);
  });
});
