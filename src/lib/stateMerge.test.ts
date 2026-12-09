import { describe, expect, it } from 'vitest';
import { parseFirebaseConfigInput } from './firebaseSync';
import { createDefaultState } from './storage';
import { mergeSelahStates, stripLocalSecretsForCloud } from './stateMerge';

describe('Selah365 Multi-Device Cloud State Merge & Firebase Config Parser', () => {
  it('merges offline progress from phone and desktop without losing sessions, prayers, or flashcards', () => {
    const phone = createDefaultState();
    phone.updatedAt = '2026-12-08T10:00:00.000Z';
    phone.activeSessionNumber = 3;
    phone.sessions[1] = {
      completed: true,
      completedAt: '2026-12-08T08:00:00.000Z',
      checkedChapterKeys: ['genesis:1', 'genesis:2', 'genesis:3', 'matthew:1', 'psalms:1'],
      reflectionText: 'Psalm 1 rooted tree',
      readingSecondsSpent: 600,
    };
    phone.prayers.push({
      id: 'prayer-1',
      title: 'Peace',
      body: 'Praying Psalm 1',
      category: 'gratitude',
      createdAt: '2026-12-08T09:00:00.000Z',
      answered: false,
    });
    phone.cardMastery['vocab-pacto'] = {
      box: 2,
      nextReviewIso: '2026-12-10',
      reviewsCount: 2,
      lastReviewedAt: '2026-12-08T09:30:00.000Z',
    };
    phone.settings.geminiApiKey = 'local-secret-gemini';
    phone.activityLog['2026-12-08'] = {
      dateIso: '2026-12-08',
      count: 1,
      types: ['flashcard'],
    };

    const desktop = createDefaultState();
    desktop.updatedAt = '2026-12-08T12:00:00.000Z';
    desktop.activeSessionNumber = 4;
    desktop.sessions[2] = {
      completed: true,
      completedAt: '2026-12-08T11:00:00.000Z',
      checkedChapterKeys: ['genesis:4', 'genesis:5', 'genesis:6', 'matthew:2'],
      reflectionText: 'Noah found grace',
      readingSecondsSpent: 720,
    };
    desktop.prayers.push({
      id: 'prayer-1',
      title: 'Peace',
      body: 'Praying Psalm 1',
      category: 'gratitude',
      createdAt: '2026-12-08T09:00:00.000Z',
      answered: true,
      answeredAt: '2026-12-08T11:30:00.000Z',
    });
    desktop.prayers.push({
      id: 'prayer-2',
      title: 'Wisdom',
      body: 'Guidance for week',
      category: 'guidance',
      createdAt: '2026-12-08T11:45:00.000Z',
      answered: false,
    });
    desktop.cardMastery['vocab-pacto'] = {
      box: 3,
      nextReviewIso: '2026-12-14',
      reviewsCount: 3,
      lastReviewedAt: '2026-12-08T11:40:00.000Z',
    };
    desktop.watchedVideoIds = ['book-genesis'];
    desktop.activityLog['2026-12-07'] = {
      dateIso: '2026-12-07',
      count: 2,
      types: ['chapter', 'session'],
    };
    desktop.activityLog['2026-12-08'] = {
      dateIso: '2026-12-08',
      count: 1,
      types: ['prayer'],
    };

    const merged = mergeSelahStates(phone, desktop);

    expect(merged.sessions[1]?.completed).toBe(true);
    expect(merged.sessions[1]?.reflectionText).toBe('Psalm 1 rooted tree');
    expect(merged.sessions[2]?.completed).toBe(true);
    expect(merged.sessions[2]?.reflectionText).toBe('Noah found grace');
    expect(merged.prayers).toHaveLength(2);
    expect(merged.prayers.find((p) => p.id === 'prayer-1')?.answered).toBe(true);
    expect(merged.cardMastery['vocab-pacto']?.box).toBe(3);
    expect(merged.watchedVideoIds).toContain('book-genesis');
    expect(merged.settings.geminiApiKey).toBe('local-secret-gemini');
    expect(merged.activityLog['2026-12-07']?.types).toEqual(['chapter', 'session']);
    expect(merged.activityLog['2026-12-08']?.types).toEqual(
      expect.arrayContaining(['flashcard', 'prayer'])
    );

    const cloudPayload = stripLocalSecretsForCloud(merged);
    expect(cloudPayload.settings.geminiApiKey).toBe('');
    expect(cloudPayload.settings.apiBibleKey).toBe('');
  });

  it('parses both Firebase Console JS snippets and strict JSON configs cleanly', () => {
    const jsSnippet = `const firebaseConfig = {
      apiKey: "AIzaSyExampleKey123",
      authDomain: "selah365-demo.firebaseapp.com",
      projectId: "selah365-demo",
      storageBucket: "selah365-demo.appspot.com",
      messagingSenderId: "1234567890",
      appId: "1:1234567890:web:abcdef123456",
    };`;

    const parsedJs = parseFirebaseConfigInput(jsSnippet);
    expect(parsedJs.ok).toBe(true);
    if (parsedJs.ok) {
      expect(parsedJs.config.projectId).toBe('selah365-demo');
      expect(parsedJs.config.apiKey).toBe('AIzaSyExampleKey123');
    }

    const bad = parseFirebaseConfigInput('{"apiKey":"only-one-field"}');
    expect(bad.ok).toBe(false);
  });
});
