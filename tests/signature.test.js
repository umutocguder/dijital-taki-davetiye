/**
 * Created by 11Hopem
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const pages = execFileSync('git', ['ls-files', '*.html'], { encoding: 'utf8' }).split('\n')
  .filter((page) => page && existsSync(page) && readFileSync(page, 'utf8').includes('data-signature'));

test('at least one page carries the 11Hopem logo', () => assert.ok(pages.length > 0));

for (const page of pages) {
  test(`${page} links the 11Hopem logo and its files exist`, () => {
    const html = readFileSync(page, 'utf8');
    const root = page.startsWith('public/') ? 'public' : '.';
    const find = (src) => (src.startsWith('/') ? join(root, src) : join(dirname(page), src));
    const link = html.match(/<a [^>]*href="https:\/\/11hopem\.com"[^>]*>(?:(?!<\/a>)[\s\S])*data-signature[\s\S]*?<\/a>/)?.[0] ?? '';
    const logos = [...link.matchAll(/data-signature src="([^"]+)" alt="11Hopem"/g)];
    assert.ok(logos.length > 0);
    for (const [, src] of logos) assert.ok(existsSync(find(src)), src);
    const script = html.match(/<script type="module" src="([^"]*signature\.js)"/)?.[1];
    assert.ok(script && existsSync(find(script)));
  });
}
