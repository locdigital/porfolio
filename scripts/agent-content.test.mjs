import assert from 'node:assert/strict';
import { test } from 'node:test';
import { htmlToMarkdown } from './html-to-markdown.mjs';
import { preferredRepresentation } from './agent-content-handler.mjs';

test('negotiation honors explicit exclusions, quality, specificity, and browser defaults', () => {
  for (const [accept, expected] of [
    ['text/markdown', 'markdown'],
    ['Text/Markdown; charset=utf-8', 'markdown'],
    ['text/html', 'html'],
    ['*/*', 'html'],
    ['text/markdown, */*', 'markdown'],
    ['text/markdown;q=0.4, text/html;q=0.9', 'html'],
    ['text/markdown;q=0.9, text/html;q=0.4', 'markdown'],
    ['text/markdown;q=0, */*;q=1', 'html'],
    ['text/html;q=0, text/*;q=0.5', 'markdown'],
    ['text/markdown;q=0', null],
    ['application/json', null],
    ['text/markdown;q=invalid', null],
  ]) assert.equal(preferredRepresentation(accept), expected, accept);
});

test('Markdown uses the public main content, resolves links, and excludes hidden project details', () => {
  const markdown = htmlToMarkdown(`<!doctype html><body><nav>Sidebar noise</nav><main>
    <h1>Public &amp; useful</h1><p>Read <a href="/work">the work</a>.</p>
    <img src="/photo.webp" alt="A city view"><svg><title>Icon noise</title></svg>
    <div hidden data-gate-reveal>PRIVATE SHOWCASE</div><script>const password='SECRET';</script>
    <div aria-hidden="true">Decorative content</div><form><input value="PRIVATE INPUT"></form>
    <div id="photos-list">Duplicate mobile list</div>
    </main></body>`, 'https://loc.digital/about');
  assert.match(markdown, /# Public & useful/);
  assert.match(markdown, /\[the work\]\(https:\/\/loc.digital\/work\)/);
  assert.match(markdown, /!\[A city view\]\(https:\/\/loc.digital\/photo.webp\)/);
  assert.doesNotMatch(markdown, /Sidebar|PRIVATE|SECRET|Decorative|Duplicate|Icon noise/);
});

test('Markdown extracts PixelFlipPhoto image, title, capture metadata, and story without duplicating UI chrome', () => {
  const markdown = htmlToMarkdown(`<!doctype html><body><main>
    <h1>Tràng An</h1>
    <figure class="pixel-photo" data-pixel-photo data-flipped="false">
      <button type="button" data-flip-control>
        <span class="pixel-photo__front"><img src="/_next/static/media/test.webp" alt="Limestone Pinnacle — Tràng An"></span>
        <span class="pixel-photo__back" aria-hidden="true">
          <span class="pixel-photo__archive">Photo notes</span>
          <span class="pixel-photo__back-title" data-flip-title>Limestone Pinnacle on Still Water</span>
          <span class="pixel-photo__metadata">
            <span><span>Date</span><span>18/10/2025</span></span>
            <span><span>Place</span><span>Tràng An</span></span>
          </span>
          <span class="pixel-photo__story" data-flip-story>Every dip of an oar echoed against the limestone wall.</span>
          <span class="pixel-photo__back-footer">Tap to flip</span>
        </span>
      </button>
    </figure>
    <footer class="workspace-doc-footer"><a href="/privacy">Privacy</a></footer>
  </main></body>`, 'https://loc.digital/photos/trang-an');
  assert.match(markdown, /!\[Limestone Pinnacle — Tràng An\]\(https:\/\/loc\.digital\/_next\/static\/media\/test\.webp\)/);
  assert.match(markdown, /\*\*Limestone Pinnacle on Still Water\*\*/);
  assert.match(markdown, /Date: 18\/10\/2025/);
  assert.match(markdown, /Every dip of an oar echoed against the limestone wall\./);
  assert.doesNotMatch(markdown, /Tap to flip|Photo notes/);
});
