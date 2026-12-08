import type { ChapterRef, PassageGroup } from '../types';
import { BOOK_BY_ID } from '../data/books';

/**
 * Copyright-Safe Hybrid RVR60 Link & Optional API.Bible Adapter.
 * Never hardcodes or scrapes copyrighted Reina-Valera 1960 text.
 *
 * - YouVersion RVR1960 Bible ID = 149
 * - BibleGateway version code = RVR1960
 */

export function buildYouVersionRvr60Url(bookId: string, chapter: number): string {
  const book = BOOK_BY_ID[bookId];
  const usfm = book?.usfm ?? 'GEN';
  return `https://www.bible.com/bible/149/${usfm}.${chapter}.RVR1960`;
}

export function buildBibleGatewayRvr60Url(spanishPassageLabel: string): string {
  // Replace typographic en-dash with hyphen for clean BibleGateway query parsing
  const normalized = spanishPassageLabel.replace(/–/g, '-');
  return `https://www.biblegateway.com/passage/?search=${encodeURIComponent(
    normalized
  )}&version=RVR1960`;
}

export function buildChapterBibleGatewayUrl(ref: ChapterRef): string {
  const book = BOOK_BY_ID[ref.bookId];
  return buildBibleGatewayRvr60Url(`${book.nameEs} ${ref.chapter}`);
}

export function buildPassageLinks(passage: PassageGroup) {
  const firstChapter = passage.chapters[0]?.chapter ?? 1;
  return {
    youVersionFirstChapterUrl: buildYouVersionRvr60Url(passage.bookId, firstChapter),
    bibleGatewayRangeUrl: buildBibleGatewayRvr60Url(passage.labelEs),
    perChapter: passage.chapters.map((ref) => ({
      ref,
      youVersionUrl: buildYouVersionRvr60Url(ref.bookId, ref.chapter),
      bibleGatewayUrl: buildChapterBibleGatewayUrl(ref),
    })),
  };
}

export interface ApiBibleChapterResponse {
  reference: string;
  contentHtml: string;
  copyright: string;
}

/**
 * Clean adapter for user-supplied API.Bible key (optional Mode 3 in Settings).
 * Default Bible ID is public-domain Reina Valera 1909 (`592420522e16049f-01`)
 * or any user-supplied API.Bible Spanish Bible ID (including licensed RVR60).
 */
export const DEFAULT_API_BIBLE_SPANISH_ID = '592420522e16049f-01'; // Reina Valera 1909 (Public Domain on API.Bible)

export async function fetchChapterFromApiBible(params: {
  apiKey: string;
  bibleId: string;
  usfm: string;
  chapter: number;
}): Promise<ApiBibleChapterResponse> {
  const { apiKey, bibleId, usfm, chapter } = params;
  if (!apiKey.trim()) {
    throw new Error('Add your API.Bible key in Settings to load inline scripture.');
  }
  const cleanBibleId = bibleId.trim() || DEFAULT_API_BIBLE_SPANISH_ID;
  const chapterId = `${usfm}.${chapter}`;
  const url = `https://api.scripture.api.bible/v1/bibles/${encodeURIComponent(
    cleanBibleId
  )}/chapters/${encodeURIComponent(
    chapterId
  )}?content-type=html&include-notes=false&include-titles=true&include-chapter-numbers=false&include-verse-numbers=true`;

  const response = await fetch(url, {
    headers: {
      'api-key': apiKey.trim(),
    },
  });

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw new Error('API.Bible key was rejected or lacks access to this Bible ID.');
    }
    throw new Error(`API.Bible returned status ${response.status}.`);
  }

  const json = (await response.json()) as {
    data?: { reference?: string; content?: string; copyright?: string };
  };

  if (!json.data?.content) {
    throw new Error('Chapter text was not returned by API.Bible.');
  }

  return {
    reference: json.data.reference ?? `${usfm} ${chapter}`,
    contentHtml: json.data.content,
    copyright: json.data.copyright ?? 'Provided via API.Bible',
  };
}
