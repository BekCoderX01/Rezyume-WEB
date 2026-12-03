import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { PROFILE_DATA } from '../data/profile.ts';
import type { DocumentId } from '../data/profile.ts';

export type AuthErrorCode = 'empty' | 'invalid' | 'network' | null;

interface AuthContextValue {
  readonly authenticated: boolean;
  readonly isLoading: boolean;
  readonly isSubmitting: boolean;
  readonly downloadingDoc: DocumentId | null;
  readonly authError: AuthErrorCode;
  readonly downloadErrorDoc: DocumentId | null;
  readonly modalOpen: boolean;
  readonly pendingDoc: DocumentId | null;
  readonly openModal: (docId?: DocumentId | null) => void;
  readonly closeModal: () => void;
  readonly clearError: () => void;
  readonly refreshStatus: () => Promise<boolean>;
  readonly login: (credential: string) => Promise<boolean>;
  readonly logout: () => Promise<void>;
  readonly handleUnauthorized: (docId?: DocumentId | null) => void;
  readonly downloadDocument: (docId: DocumentId) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function extractFilenameFromHeader(headerValue: string | null, fallback: string): string {
  if (!headerValue) {
    return fallback;
  }
  const match = /filename="([^"]+)"/i.exec(headerValue);
  return match?.[1] ? match[1] : fallback;
}

export function AuthProvider({ children }: { readonly children: ReactNode }) {
  const [authenticated, setAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [downloadingDoc, setDownloadingDoc] = useState<DocumentId | null>(null);
  const [authError, setAuthError] = useState<AuthErrorCode>(null);
  const [downloadErrorDoc, setDownloadErrorDoc] = useState<DocumentId | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [pendingDoc, setPendingDoc] = useState<DocumentId | null>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  const restoreFocus = useCallback(() => {
    const target = lastTriggerRef.current;
    lastTriggerRef.current = null;
    if (target && target.isConnected) {
      window.requestAnimationFrame(() => {
        target.focus();
      });
    }
  }, []);

  const refreshStatus = useCallback(async (): Promise<boolean> => {
    try {
      const response = await fetch('/api/auth/status', {
        method: 'GET',
        credentials: 'same-origin',
        cache: 'no-store',
      });
      if (!response.ok) {
        setAuthenticated(false);
        return false;
      }
      const data = (await response.json()) as { authenticated?: unknown };
      const nextAuth = data.authenticated === true;
      setAuthenticated(nextAuth);
      return nextAuth;
    } catch {
      setAuthenticated(false);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshStatus();
  }, [refreshStatus]);

  const openModal = useCallback((docId: DocumentId | null = null) => {
    if (document.activeElement instanceof HTMLElement) {
      lastTriggerRef.current = document.activeElement;
    }
    setAuthError(null);
    setDownloadErrorDoc(null);
    setPendingDoc(docId);
    setModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setModalOpen(false);
    setAuthError(null);
    setPendingDoc(null);
    restoreFocus();
  }, [restoreFocus]);

  const clearError = useCallback(() => {
    setAuthError(null);
  }, []);

  const handleUnauthorized = useCallback((docId: DocumentId | null = null) => {
    setAuthenticated(false);
    setAuthError(null);
    setPendingDoc(docId);
    setModalOpen(true);
  }, []);

  const login = useCallback(
    async (credential: string): Promise<boolean> => {
      const trimmed = credential.trim();
      if (!trimmed) {
        setAuthError('empty');
        return false;
      }

      setIsSubmitting(true);
      setAuthError(null);
      setDownloadErrorDoc(null);

      try {
        const response = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          cache: 'no-store',
          body: JSON.stringify({ password: trimmed }),
        });

        if (response.status === 401) {
          setAuthenticated(false);
          setAuthError('invalid');
          return false;
        }

        if (!response.ok) {
          setAuthError('network');
          return false;
        }

        const data = (await response.json()) as { authenticated?: unknown };
        if (data.authenticated === true) {
          setAuthenticated(true);
          setAuthError(null);
          setPendingDoc(null);
          setModalOpen(false);
          restoreFocus();
          return true;
        }

        setAuthenticated(false);
        setAuthError('invalid');
        return false;
      } catch {
        setAuthError('network');
        return false;
      } finally {
        setIsSubmitting(false);
      }
    },
    [restoreFocus],
  );

  const logout = useCallback(async (): Promise<void> => {
    setIsSubmitting(true);
    setAuthError(null);
    setDownloadErrorDoc(null);
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'same-origin',
        cache: 'no-store',
      });
    } catch {
      // Even if network fails, reset local locked state cleanly
    } finally {
      setAuthenticated(false);
      setPendingDoc(null);
      setModalOpen(false);
      setIsSubmitting(false);
      restoreFocus();
    }
  }, [restoreFocus]);

  const downloadDocument = useCallback(
    async (docId: DocumentId): Promise<void> => {
      if (!authenticated) {
        openModal(docId);
        return;
      }

      if (downloadingDoc !== null) {
        return;
      }

      setDownloadingDoc(docId);
      setDownloadErrorDoc(null);

      const url =
        docId === 'resume'
          ? PROFILE_DATA.documents.resumeDownloadUrl
          : PROFILE_DATA.documents.coverLetterDownloadUrl;
      const fallbackFilename =
        docId === 'resume'
          ? PROFILE_DATA.documents.resumeFileName
          : PROFILE_DATA.documents.coverLetterFileName;

      try {
        const response = await fetch(url, {
          method: 'GET',
          credentials: 'same-origin',
          cache: 'no-store',
        });

        if (response.status === 401) {
          handleUnauthorized(docId);
          return;
        }

        if (!response.ok) {
          setDownloadErrorDoc(docId);
          return;
        }

        const filename = extractFilenameFromHeader(
          response.headers.get('content-disposition'),
          fallbackFilename,
        );
        const blob = await response.blob();
        const blobUrl = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = filename;
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => {
          window.URL.revokeObjectURL(blobUrl);
        }, 1000);
      } catch {
        setDownloadErrorDoc(docId);
      } finally {
        setDownloadingDoc(null);
      }
    },
    [authenticated, downloadingDoc, handleUnauthorized, openModal],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      authenticated,
      isLoading,
      isSubmitting,
      downloadingDoc,
      authError,
      downloadErrorDoc,
      modalOpen,
      pendingDoc,
      openModal,
      closeModal,
      clearError,
      refreshStatus,
      login,
      logout,
      handleUnauthorized,
      downloadDocument,
    }),
    [
      authenticated,
      isLoading,
      isSubmitting,
      downloadingDoc,
      authError,
      downloadErrorDoc,
      modalOpen,
      pendingDoc,
      openModal,
      closeModal,
      clearError,
      refreshStatus,
      login,
      logout,
      handleUnauthorized,
      downloadDocument,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
