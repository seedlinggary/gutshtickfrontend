import React, { useEffect, useState } from 'react';
import { useTranslate } from '@guttools/translation-tool';

const HEBREW_CHAR_RE = /[֐-׿]/g;

// Only text with a real share of Hebrew characters counts as "written in
// Hebrew" -- an otherwise-English post with one Hebrew word (a name, a
// product) shouldn't trigger a translation call.
function isHebrew(text) {
  if (!text) return false;
  const hebrewChars = (text.match(HEBREW_CHAR_RE) || []).length;
  return hebrewChars / text.length > 0.15;
}

// Module-level (not per-component-instance) so the same post text rendered
// in a board card AND its own detail page is only ever translated once per
// page load, and a failed/pending lookup for one card doesn't re-fire for
// a second card showing the identical string.
const cache = new Map();
const inflight = new Map();

/** Gut Money's Job Board pulls in real Hebrew-language posts (scraped
 * WhatsApp groups, AllJobs' own Hebrew listings) mixed into an otherwise-
 * English site. The site-wide @guttools/translation-tool engine (see
 * src/index.js's <TranslateProvider sourceLang="en">) only ever translates
 * when the viewer's chosen display language DIFFERS from that configured
 * sourceLang -- so with English selected (the common case), `lang ===
 * sourceLang` and the engine is a deliberate no-op for the whole page,
 * Hebrew post text included, since it has no per-node source-language
 * detection of its own (confirmed in its compiled TranslationEngine:
 * every scan/flush path starts with `if (this.lang === this.opts.
 * sourceLang) return;`).
 *
 * This component fills exactly that gap for post text specifically:
 * detect Hebrew directly, and -- only in the case the main engine itself
 * would otherwise do nothing -- call its own /api/v1/translate endpoint
 * ourselves for just this string, reusing the same project key/API URL
 * already configured for the site rather than standing up a separate
 * translation service. Renders the original text unchanged in every other
 * case: non-Hebrew text, a translation that hasn't resolved yet, or a
 * failed/unreachable call -- this must never block a reader from seeing
 * the post.
 *
 * NOTE: this assumes the translation-tool backend accepts a per-request
 * `sourceLang` override in its /api/v1/translate body (the engine itself
 * never sends one -- it only ever translates FROM its one configured
 * project-level sourceLang). Verify live against a real Hebrew post after
 * deploying; if the backend ignores that field, this degrades safely to
 * showing the untranslated Hebrew text (never an error, never blocks the
 * page) but won't actually translate until the backend is confirmed to
 * honor it. */
export default function AutoTranslatedText({ text, as: Tag = 'span', className, style }) {
  const { lang, sourceLang } = useTranslate();
  const [translated, setTranslated] = useState(null);
  const shouldTranslate = lang === sourceLang && isHebrew(text);

  useEffect(() => {
    if (!shouldTranslate) {
      setTranslated(null);
      return undefined;
    }
    const cacheKey = `he|${lang}|${text}`;
    if (cache.has(cacheKey)) {
      setTranslated(cache.get(cacheKey));
      return undefined;
    }

    const apiUrl = import.meta.env.VITE_TRANSLATE_API_URL;
    const projectKey = import.meta.env.VITE_TRANSLATE_PROJECT_KEY;
    if (!apiUrl || !projectKey) return undefined;

    let cancelled = false;
    let request = inflight.get(cacheKey);
    if (!request) {
      request = fetch(new URL('/api/v1/translate', apiUrl).toString(), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          key: projectKey, lang, sourceLang: 'he', path: 'tachlis-post', strings: [text],
        }),
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((body) => (body?.translations ? body.translations[text] : null))
        .catch(() => null)
        .finally(() => inflight.delete(cacheKey));
      inflight.set(cacheKey, request);
    }

    request.then((result) => {
      if (cancelled) return;
      if (result) cache.set(cacheKey, result);
      setTranslated(result || null);
    });

    return () => { cancelled = true; };
  }, [shouldTranslate, text, lang]);

  if (!translated) return <Tag className={className} style={style}>{text}</Tag>;
  return (
    <Tag className={className} style={style}>
      <span data-no-translate>{translated}</span>
      <span style={{ display: 'block', fontSize: 11, color: 'var(--muted)', fontWeight: 400, marginTop: 2 }}>
        Translated from Hebrew
      </span>
    </Tag>
  );
}
