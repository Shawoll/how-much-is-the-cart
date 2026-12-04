import { describe, expect, it } from 'vitest';
import manifest from '../public/manifest.webmanifest?raw';
import worker from '../public/sw.js?raw';
import styles from '../src/style.css?raw';
import page from '../index.html?raw';

/** Every file under public/, as the site serves it ("fonts/kalam-400-latin.woff2"). Listed, not loaded. */
const served = new Set(Object.keys(import.meta.glob('../public/**/*')).map((k) => k.replace('../public/', '')));

describe('install and offline', () => {
  const app = JSON.parse(manifest) as { start_url: string; scope: string; icons: { src: string; purpose?: string }[] };

  it('installs from where it is served, with icons that exist', () => {
    expect(app.start_url).toBe('./');
    expect(app.scope).toBe('./');
    for (const icon of app.icons) expect(served, icon.src).toContain(icon.src);
    expect(app.icons.some((i) => i.purpose === 'maskable')).toBe(true);
  });

  it('leaves the build a place for the file list and version', () => {
    // scripts/precache.ts fills these in dist/sw.js; without them it fails the build.
    expect(worker).toContain("const VERSION = '__VERSION__';");
    expect(worker).toContain('const FILES = [/* __FILES__ */];');
  });

  it('serves its own fonts, with their licences, and asks nothing of another site', () => {
    const fonts = [...styles.matchAll(/url\('\/(fonts\/[^']+)'\)/g)].map((m) => m[1]);
    expect(fonts.length).toBeGreaterThan(0);
    for (const font of fonts) expect(served, font).toContain(font);
    expect(served).toContain('fonts/OFL-Kalam.txt');
    expect(served).toContain('fonts/OFL-CourierPrime.txt');
    expect(page).not.toMatch(/https?:\/\/(?!www\.w3\.org)/);
    expect(styles).not.toMatch(/https?:\/\/(?!www\.w3\.org)/);
  });
});
