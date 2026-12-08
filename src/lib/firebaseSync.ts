import { deleteApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type Auth,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  getFirestore,
  onSnapshot,
  setDoc,
  type Firestore,
  type Unsubscribe,
} from 'firebase/firestore';
import type { SelahStorageState } from '../types';
import { stripLocalSecretsForCloud } from './stateMerge';
import { storageRepository } from './storage';

export interface FirebaseWebConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId: string;
}

export interface CloudUserProfile {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
}

export type CloudSyncStatus =
  | 'unconfigured'
  | 'signed_out'
  | 'connecting'
  | 'syncing'
  | 'synced'
  | 'error';

export const FIREBASE_CONFIG_STORAGE_KEY = 'selah365_firebase_config_v1';

/**
 * Reads optional build-time Firebase Web Config injected via Vite env vars
 * (e.g., GitHub Actions Repository Variables during GitHub Pages deploy).
 */
export function getEnvFirebaseConfig(): FirebaseWebConfig | null {
  const apiKey = (import.meta.env.VITE_FIREBASE_API_KEY as string | undefined)?.trim() ?? '';
  const authDomain = (import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined)?.trim() ?? '';
  const projectId = (import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined)?.trim() ?? '';
  const appId = (import.meta.env.VITE_FIREBASE_APP_ID as string | undefined)?.trim() ?? '';
  const storageBucket = (import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined)?.trim();
  const messagingSenderId = (
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined
  )?.trim();

  if (!apiKey || !authDomain || !projectId || !appId) {
    return null;
  }
  return {
    apiKey,
    authDomain,
    projectId,
    storageBucket: storageBucket || undefined,
    messagingSenderId: messagingSenderId || undefined,
    appId,
  };
}

/**
 * Parses either clean JSON OR a direct copy-paste of Firebase Console's
 * `const firebaseConfig = { apiKey: "...", ... };` JavaScript snippet.
 */
export function parseFirebaseConfigInput(
  raw: string
): { ok: true; config: FirebaseWebConfig } | { ok: false; error: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, error: 'Paste your Firebase Web App config JSON or snippet.' };
  }

  // Extract object literal between outermost { ... }
  const firstBrace = trimmed.indexOf('{');
  const lastBrace = trimmed.lastIndexOf('}');
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    return {
      ok: false,
      error: 'Could not find a valid { ... } Firebase config object.',
    };
  }

  const block = trimmed.slice(firstBrace, lastBrace + 1);

  // Try strict JSON first, then relax JS object keys/quotes/trailing commas
  let parsed: Record<string, unknown> | null = null;
  try {
    parsed = JSON.parse(block) as Record<string, unknown>;
  } catch {
    try {
      const normalizedJson = block
        // Strip single-line comments
        .replace(/\/\/[^\n]*/g, '')
        // Quote unquoted keys (apiKey: -> "apiKey":)
        .replace(/([{,]\s*)([a-zA-Z0-9_]+)\s*:/g, '$1"$2":')
        // Convert single-quoted values to double-quoted
        .replace(/:\s*'([^']*)'/g, ': "$1"')
        // Remove trailing commas
        .replace(/,\s*}/g, '}');
      parsed = JSON.parse(normalizedJson) as Record<string, unknown>;
    } catch {
      return {
        ok: false,
        error:
          'Could not parse Firebase config. Copy the firebaseConfig = { ... } block directly from Firebase Console.',
      };
    }
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: 'Firebase config must be an object.' };
  }

  const apiKey = typeof parsed.apiKey === 'string' ? parsed.apiKey.trim() : '';
  const authDomain = typeof parsed.authDomain === 'string' ? parsed.authDomain.trim() : '';
  const projectId = typeof parsed.projectId === 'string' ? parsed.projectId.trim() : '';
  const appId = typeof parsed.appId === 'string' ? parsed.appId.trim() : '';

  if (!apiKey || !authDomain || !projectId || !appId) {
    return {
      ok: false,
      error: 'Config must include apiKey, authDomain, projectId, and appId.',
    };
  }

  return {
    ok: true,
    config: {
      apiKey,
      authDomain,
      projectId,
      storageBucket:
        typeof parsed.storageBucket === 'string' ? parsed.storageBucket.trim() : undefined,
      messagingSenderId:
        typeof parsed.messagingSenderId === 'string'
          ? parsed.messagingSenderId.trim()
          : undefined,
      appId,
    },
  };
}

export function getSavedRuntimeFirebaseConfig(): FirebaseWebConfig | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(FIREBASE_CONFIG_STORAGE_KEY);
    if (!raw) return null;
    const res = parseFirebaseConfigInput(raw);
    return res.ok ? res.config : null;
  } catch {
    return null;
  }
}

export function saveRuntimeFirebaseConfig(config: FirebaseWebConfig): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(FIREBASE_CONFIG_STORAGE_KEY, JSON.stringify(config));
}

export function clearRuntimeFirebaseConfig(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(FIREBASE_CONFIG_STORAGE_KEY);
}

export function getActiveFirebaseConfig(): {
  config: FirebaseWebConfig | null;
  source: 'runtime' | 'env' | 'none';
} {
  const runtime = getSavedRuntimeFirebaseConfig();
  if (runtime) return { config: runtime, source: 'runtime' };
  const env = getEnvFirebaseConfig();
  if (env) return { config: env, source: 'env' };
  return { config: null, source: 'none' };
}

let activeApp: FirebaseApp | null = null;
let activeAuth: Auth | null = null;
let activeDb: Firestore | null = null;
let activeConfigKey: string | null = null;

export async function resetFirebaseInstance(): Promise<void> {
  if (activeApp) {
    try {
      await deleteApp(activeApp);
    } catch {
      // Ignore already deleted app
    }
  }
  activeApp = null;
  activeAuth = null;
  activeDb = null;
  activeConfigKey = null;
}

export function ensureFirebaseClients(): { auth: Auth; db: Firestore } | null {
  const { config } = getActiveFirebaseConfig();
  if (!config) return null;

  const key = `${config.projectId}:${config.apiKey}:${config.appId}`;
  if (activeAuth && activeDb && activeConfigKey === key) {
    return { auth: activeAuth, db: activeDb };
  }

  const existing = getApps().find((a) => a.name === 'selah365-cloud');
  const app = existing ?? initializeApp(config, 'selah365-cloud');

  activeApp = app;
  activeAuth = getAuth(app);
  activeDb = getFirestore(app);
  activeConfigKey = key;

  return { auth: activeAuth, db: activeDb };
}

function toCloudUserProfile(user: User | null): CloudUserProfile | null {
  if (!user) return null;
  return {
    uid: user.uid,
    displayName: user.displayName,
    email: user.email,
    photoURL: user.photoURL,
  };
}

export function subscribeGoogleAuth(
  onUserChange: (user: CloudUserProfile | null) => void
): Unsubscribe | null {
  const clients = ensureFirebaseClients();
  if (!clients) {
    onUserChange(null);
    return null;
  }
  return onAuthStateChanged(clients.auth, (user) => {
    onUserChange(toCloudUserProfile(user));
  });
}

export async function signInWithGoogleAccount(): Promise<CloudUserProfile | null> {
  const clients = ensureFirebaseClients();
  if (!clients) {
    throw new Error('Configure your Firebase project first in Settings -> Cloud Sync.');
  }
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });

  try {
    const result = await signInWithPopup(clients.auth, provider);
    return toCloudUserProfile(result.user);
  } catch (err) {
    const code = (err as { code?: string })?.code ?? '';
    if (
      code === 'auth/popup-blocked' ||
      code === 'auth/operation-not-supported-in-this-environment'
    ) {
      await signInWithRedirect(clients.auth, provider);
      return null;
    }
    if (code === 'auth/unauthorized-domain') {
      throw new Error(
        `Domain "${window.location.hostname}" is not authorized yet in Firebase Auth -> Settings -> Authorized domains.`
      );
    }
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      return null;
    }
    throw err;
  }
}

export async function signOutGoogleAccount(): Promise<void> {
  const clients = ensureFirebaseClients();
  if (!clients) return;
  await signOut(clients.auth);
}

interface FirestoreStateDoc {
  payloadJson?: string;
  updatedAt?: string;
  schemaVersion?: number;
}

function parseDocToSelahState(data: FirestoreStateDoc | undefined): SelahStorageState | null {
  if (!data?.payloadJson || typeof data.payloadJson !== 'string') return null;
  const imported = storageRepository.importJson(data.payloadJson);
  return imported.ok ? imported.state : null;
}

export async function pullCloudState(uid: string): Promise<SelahStorageState | null> {
  const clients = ensureFirebaseClients();
  if (!clients) return null;
  const ref = doc(clients.db, 'users', uid, 'selah365', 'state');
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return parseDocToSelahState(snap.data() as FirestoreStateDoc);
}

export async function pushCloudState(uid: string, state: SelahStorageState): Promise<void> {
  const clients = ensureFirebaseClients();
  if (!clients) return;
  const cleanState = stripLocalSecretsForCloud(state);
  const ref = doc(clients.db, 'users', uid, 'selah365', 'state');
  await setDoc(
    ref,
    {
      payloadJson: JSON.stringify(cleanState),
      updatedAt: cleanState.updatedAt,
      schemaVersion: cleanState.schemaVersion,
    },
    { merge: true }
  );
}

export function subscribeCloudState(
  uid: string,
  onRemoteState: (remote: SelahStorageState) => void,
  onError?: (err: Error) => void
): Unsubscribe | null {
  const clients = ensureFirebaseClients();
  if (!clients) return null;
  const ref = doc(clients.db, 'users', uid, 'selah365', 'state');
  return onSnapshot(
    ref,
    (snap) => {
      if (snap.metadata.hasPendingWrites || !snap.exists()) return;
      const parsed = parseDocToSelahState(snap.data() as FirestoreStateDoc);
      if (parsed) {
        onRemoteState(parsed);
      }
    },
    (err) => {
      onError?.(err);
    }
  );
}
