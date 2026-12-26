import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OWNER_EMAIL,
  OperationType,
} from '../lib/firebase';
import {
  DEFAULT_WORLD_CONTENT,
  validateEditableContent,
  WORLD_DOC_ID,
  type WorldEditableContent,
} from '../types/world';
import { romanticMusic } from '../lib/music';

interface AccessStatus {
  loading: boolean;
  configured: boolean;
  source: 'env' | 'claimed' | 'none';
  siteTitle: string;
  loginSubtitle: string;
  hasPublishedContent: boolean;
}

interface WorldContextValue {
  accessStatus: AccessStatus;
  visitorToken: string | null;
  isUnlocked: boolean;
  content: WorldEditableContent;
  contentLoading: boolean;
  contentUpdatedAt: string | null;
  ownerUser: User | null;
  authReady: boolean;
  isOwner: boolean;
  musicPlaying: boolean;
  toggleMusic: () => Promise<void>;
  refreshAccessStatus: () => Promise<void>;
  setupAccessCode: (code: string, confirmCode: string) => Promise<{ ok: boolean; error?: string }>;
  unlockWithCode: (code: string) => Promise<{ ok: boolean; error?: string; needsSetup?: boolean }>;
  lockWorld: () => Promise<void>;
  signInOwner: () => Promise<{ ok: boolean; error?: string }>;
  signOutOwner: () => Promise<void>;
  loadOwnerFirestoreContent: () => Promise<{ content: WorldEditableContent; exists: boolean }>;
  saveWorldContent: (nextContent: WorldEditableContent) => Promise<{ ok: boolean; error?: string }>;
  updateSecretCode: (code: string, confirmCode: string) => Promise<{ ok: boolean; error?: string }>;
  syncContentToServer: (contentToSync: WorldEditableContent) => Promise<{ ok: boolean; error?: string }>;
}

const WorldContext = createContext<WorldContextValue | null>(null);

export const WorldProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [accessStatus, setAccessStatus] = useState<AccessStatus>({
    loading: true,
    configured: true,
    source: 'none',
    siteTitle: DEFAULT_WORLD_CONTENT.siteTitle,
    loginSubtitle: DEFAULT_WORLD_CONTENT.loginSubtitle,
    hasPublishedContent: false,
  });

  // Held strictly in React memory (never persisted to localStorage / sessionStorage)
  const [visitorToken, setVisitorToken] = useState<string | null>(null);
  const [content, setContent] = useState<WorldEditableContent>(DEFAULT_WORLD_CONTENT);
  const [contentLoading, setContentLoading] = useState(false);
  const [contentUpdatedAt, setContentUpdatedAt] = useState<string | null>(null);

  const [ownerUser, setOwnerUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);

  const isOwner = Boolean(
    ownerUser &&
      ownerUser.emailVerified &&
      ownerUser.email?.toLowerCase() === OWNER_EMAIL.toLowerCase()
  );

  const isUnlocked = Boolean(visitorToken) || isOwner;

  const refreshAccessStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/access/status');
      if (!res.ok) throw new Error('Unable to reach server');
      const data = await res.json();
      setAccessStatus({
        loading: false,
        configured: Boolean(data.configured),
        source: data.source || 'none',
        siteTitle: typeof data.siteTitle === 'string' ? data.siteTitle : DEFAULT_WORLD_CONTENT.siteTitle,
        loginSubtitle:
          typeof data.loginSubtitle === 'string' ? data.loginSubtitle : DEFAULT_WORLD_CONTENT.loginSubtitle,
        hasPublishedContent: Boolean(data.hasPublishedContent),
      });
    } catch {
      setAccessStatus((prev) => ({ ...prev, loading: false }));
    }
  }, []);

  const fetchProtectedContent = useCallback(async (bearerToken: string) => {
    setContentLoading(true);
    try {
      const res = await fetch('/api/content', {
        headers: { Authorization: `Bearer ${bearerToken}` },
      });
      if (res.status === 401) {
        return;
      }
      if (!res.ok) {
        throw new Error('Could not load private letters');
      }
      const data = await res.json();
      if (data?.content) {
        setContent(data.content);
        setContentUpdatedAt(data.updatedAt || null);
      }
    } finally {
      setContentLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshAccessStatus();
  }, [refreshAccessStatus]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setOwnerUser(user);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    return () => {
      romanticMusic.stop();
    };
  }, []);

  const toggleMusic = useCallback(async () => {
    if (romanticMusic.isPlaying()) {
      romanticMusic.stop();
      setMusicPlaying(false);
    } else {
      await romanticMusic.start();
      setMusicPlaying(true);
    }
  }, []);

  const setupAccessCode = useCallback(
    async (code: string, confirmCode: string) => {
      try {
        const res = await fetch('/api/access/setup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code, confirmCode }),
        });
        const data = await res.json();
        if (!res.ok) {
          return { ok: false, error: data?.error || 'Could not save secret code.' };
        }
        const token = data.token as string;
        setVisitorToken(token);
        setAccessStatus((prev) => ({ ...prev, configured: true, source: 'claimed' }));
        await fetchProtectedContent(token);
        return { ok: true };
      } catch {
        return { ok: false, error: 'Connection interrupted. Please try again.' };
      }
    },
    [fetchProtectedContent]
  );

  const unlockWithCode = useCallback(
    async (code: string) => {
      try {
        const res = await fetch('/api/access/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code }),
        });
        const data = await res.json();
        if (!res.ok) {
          return {
            ok: false,
            needsSetup: Boolean(data?.needsSetup),
            error: data?.error || "Oops! That's not our secret code, try again, my love.",
          };
        }
        const token = data.token as string;
        setVisitorToken(token);
        await fetchProtectedContent(token);
        return { ok: true };
      } catch {
        return { ok: false, error: 'Unable to verify right now. Please try again.' };
      }
    },
    [fetchProtectedContent]
  );

  const lockWorld = useCallback(async () => {
    setVisitorToken(null);
    try {
      await fetch('/api/access/logout', { method: 'POST' });
    } catch {
      // Ignore network issues while clearing client session
    }
  }, []);

  const signInOwner = useCallback(async () => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (cred.user.emailVerified && cred.user.email?.toLowerCase() === OWNER_EMAIL.toLowerCase()) {
        // Ensure owner admin doc exists in Firestore
        const adminPath = `admins/${cred.user.uid}`;
        try {
          const adminRef = doc(db, 'admins', cred.user.uid);
          const snap = await getDoc(adminRef);
          if (!snap.exists()) {
            await setDoc(adminRef, {
              uid: cred.user.uid,
              role: 'owner',
              createdAt: serverTimestamp(),
            });
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, adminPath);
        }
      }
      return { ok: true };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in was cancelled or failed.';
      return { ok: false, error: msg };
    }
  }, []);

  const signOutOwner = useCallback(async () => {
    await signOut(auth);
  }, []);

  const syncContentToServer = useCallback(
    async (contentToSync: WorldEditableContent) => {
      if (!auth.currentUser) {
        return { ok: false, error: 'Please sign in as the owner first.' };
      }
      const idToken = await auth.currentUser.getIdToken();
      const res = await fetch('/api/content', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ content: contentToSync }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data?.error || 'Could not publish content to server.' };
      }
      setContent(contentToSync);
      setContentUpdatedAt(data.updatedAt || new Date().toISOString());
      setAccessStatus((prev) => ({
        ...prev,
        siteTitle: contentToSync.siteTitle,
        loginSubtitle: contentToSync.loginSubtitle,
        hasPublishedContent: true,
      }));
      return { ok: true };
    },
    []
  );

  const loadOwnerFirestoreContent = useCallback(async () => {
    if (!auth.currentUser || !isOwner) {
      return { content: DEFAULT_WORLD_CONTENT, exists: false };
    }
    const path = `worlds/${WORLD_DOC_ID}`;
    try {
      const ref = doc(db, 'worlds', WORLD_DOC_ID);
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        return { content: DEFAULT_WORLD_CONTENT, exists: false };
      }
      const data = snap.data() as Record<string, unknown>;
      const merged: WorldEditableContent = {
        siteTitle: typeof data.siteTitle === 'string' ? data.siteTitle : DEFAULT_WORLD_CONTENT.siteTitle,
        loginSubtitle:
          typeof data.loginSubtitle === 'string' ? data.loginSubtitle : DEFAULT_WORLD_CONTENT.loginSubtitle,
        loveCheckHeading:
          typeof data.loveCheckHeading === 'string'
            ? data.loveCheckHeading
            : DEFAULT_WORLD_CONTENT.loveCheckHeading,
        loveCheckQuestion:
          typeof data.loveCheckQuestion === 'string'
            ? data.loveCheckQuestion
            : DEFAULT_WORLD_CONTENT.loveCheckQuestion,
        noPageTitle:
          typeof data.noPageTitle === 'string' ? data.noPageTitle : DEFAULT_WORLD_CONTENT.noPageTitle,
        noPageMessage:
          typeof data.noPageMessage === 'string' ? data.noPageMessage : DEFAULT_WORLD_CONTENT.noPageMessage,
        chooseHeading:
          typeof data.chooseHeading === 'string' ? data.chooseHeading : DEFAULT_WORLD_CONTENT.chooseHeading,
        chooseSubtitle:
          typeof data.chooseSubtitle === 'string' ? data.chooseSubtitle : DEFAULT_WORLD_CONTENT.chooseSubtitle,
        bestFriendHeading:
          typeof data.bestFriendHeading === 'string'
            ? data.bestFriendHeading
            : DEFAULT_WORLD_CONTENT.bestFriendHeading,
        bestFriendSubtitle:
          typeof data.bestFriendSubtitle === 'string'
            ? data.bestFriendSubtitle
            : DEFAULT_WORLD_CONTENT.bestFriendSubtitle,
        bestFriendLetter:
          typeof data.bestFriendLetter === 'string'
            ? data.bestFriendLetter
            : DEFAULT_WORLD_CONTENT.bestFriendLetter,
        bestFriendClosingHeading:
          typeof data.bestFriendClosingHeading === 'string'
            ? data.bestFriendClosingHeading
            : DEFAULT_WORLD_CONTENT.bestFriendClosingHeading,
        bestFriendClosingMessage:
          typeof data.bestFriendClosingMessage === 'string'
            ? data.bestFriendClosingMessage
            : DEFAULT_WORLD_CONTENT.bestFriendClosingMessage,
        coupleHeading:
          typeof data.coupleHeading === 'string' ? data.coupleHeading : DEFAULT_WORLD_CONTENT.coupleHeading,
        coupleSubtitle:
          typeof data.coupleSubtitle === 'string' ? data.coupleSubtitle : DEFAULT_WORLD_CONTENT.coupleSubtitle,
        coupleLetter:
          typeof data.coupleLetter === 'string' ? data.coupleLetter : DEFAULT_WORLD_CONTENT.coupleLetter,
        coupleClosingHeading:
          typeof data.coupleClosingHeading === 'string'
            ? data.coupleClosingHeading
            : DEFAULT_WORLD_CONTENT.coupleClosingHeading,
        coupleClosingMessage:
          typeof data.coupleClosingMessage === 'string'
            ? data.coupleClosingMessage
            : DEFAULT_WORLD_CONTENT.coupleClosingMessage,
        signatureLine:
          typeof data.signatureLine === 'string' ? data.signatureLine : DEFAULT_WORLD_CONTENT.signatureLine,
      };
      setContent(merged);
      await syncContentToServer(merged);
      return { content: merged, exists: true };
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  }, [isOwner, syncContentToServer]);

  const saveWorldContent = useCallback(
    async (nextContent: WorldEditableContent) => {
      if (!auth.currentUser || !isOwner) {
        return { ok: false, error: 'Only the verified owner can save changes.' };
      }
      const checked = validateEditableContent(nextContent);
      if (!checked.valid) {
        return { ok: false, error: checked.error };
      }
      const path = `worlds/${WORLD_DOC_ID}`;
      try {
        const ref = doc(db, 'worlds', WORLD_DOC_ID);
        const snap = await getDoc(ref);
        if (!snap.exists()) {
          await setDoc(ref, {
            ownerUid: auth.currentUser.uid,
            ...checked.data,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          await updateDoc(ref, {
            ...checked.data,
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }

      const synced = await syncContentToServer(checked.data);
      if (!synced.ok) {
        return { ok: false, error: `Saved to Firestore, but live sync failed: ${synced.error}` };
      }
      return { ok: true };
    },
    [isOwner, syncContentToServer]
  );

  const updateSecretCode = useCallback(async (code: string, confirmCode: string) => {
    if (!auth.currentUser) {
      return { ok: false, error: 'Please sign in first.' };
    }
    try {
      const idToken = await auth.currentUser.getIdToken();
      const res = await fetch('/api/access/code', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ code, confirmCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data?.error || 'Could not update secret code.' };
      }
      setAccessStatus((prev) => ({ ...prev, configured: true, source: 'claimed' }));
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error while updating the secret code.' };
    }
  }, []);

  return (
    <WorldContext.Provider
      value={{
        accessStatus,
        visitorToken,
        isUnlocked,
        content,
        contentLoading,
        contentUpdatedAt,
        ownerUser,
        authReady,
        isOwner,
        musicPlaying,
        toggleMusic,
        refreshAccessStatus,
        setupAccessCode,
        unlockWithCode,
        lockWorld,
        signInOwner,
        signOutOwner,
        loadOwnerFirestoreContent,
        saveWorldContent,
        updateSecretCode,
        syncContentToServer,
      }}
    >
      {children}
    </WorldContext.Provider>
  );
};

export function useWorld(): WorldContextValue {
  const ctx = useContext(WorldContext);
  if (!ctx) {
    throw new Error('useWorld must be used inside WorldProvider');
  }
  return ctx;
}
