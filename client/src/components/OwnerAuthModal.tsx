import { useEffect, useRef, useState } from 'react';
import type { FormEvent, MouseEvent } from 'react';
import { KeyRound, LogOut, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useLanguage } from '../context/LanguageContext.tsx';

export function OwnerAuthModal() {
  const { t } = useLanguage();
  const {
    authenticated,
    isSubmitting,
    authError,
    modalOpen,
    clearError,
    login,
    logout,
    closeModal,
  } = useAuth();

  const [pinValue, setPinValue] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!modalOpen) {
      setPinValue('');
      return;
    }

    if (!authenticated) {
      window.requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeModal();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [modalOpen, authenticated, closeModal]);

  if (!modalOpen) {
    return null;
  }

  const errorMessage =
    authError === 'empty'
      ? t.ownerAuth.errorEmpty
      : authError === 'invalid'
        ? t.ownerAuth.errorInvalid
        : authError === 'network'
          ? t.ownerAuth.errorNetwork
          : '';

  const handleBackdropClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      closeModal();
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const ok = await login(pinValue);
    if (ok) {
      setPinValue('');
    }
  };

  return (
    <div
      className="modal-backdrop"
      onClick={handleBackdropClick}
      role="presentation"
    >
      <div
        className="modal-card"
        data-testid="owner-auth-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="owner-modal-title"
      >
        <div className="modal-header">
          <div className="modal-title-wrap">
            {authenticated ? (
              <ShieldCheck size={22} aria-hidden="true" />
            ) : (
              <KeyRound size={22} aria-hidden="true" />
            )}
            <h2 id="owner-modal-title" className="modal-title">
              {authenticated ? t.ownerAuth.modalTitleUnlocked : t.ownerAuth.modalTitleLocked}
            </h2>
          </div>

          <button
            type="button"
            data-testid="owner-modal-close"
            className="modal-close-btn"
            aria-label={t.ownerAuth.closeButton}
            onClick={closeModal}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <p className="modal-description">
          {authenticated
            ? t.ownerAuth.modalDescriptionUnlocked
            : t.ownerAuth.modalDescriptionLocked}
        </p>

        {authenticated ? (
          <div>
            <div className="auth-status-banner">
              <ShieldCheck size={18} aria-hidden="true" />
              <span>{t.ownerAuth.unlockedBadge}</span>
            </div>

            <div className="modal-actions">
              <button
                type="button"
                data-testid="owner-logout-btn"
                className="btn btn-danger"
                disabled={isSubmitting}
                onClick={() => void logout()}
              >
                <LogOut size={16} aria-hidden="true" />
                <span>{t.ownerAuth.logoutButton}</span>
              </button>
              <button type="button" className="btn btn-secondary" onClick={closeModal}>
                {t.ownerAuth.closeButton}
              </button>
            </div>
          </div>
        ) : (
          <form className="modal-form" onSubmit={(e) => void handleSubmit(e)}>
            <div>
              <label htmlFor="owner-pin-field" className="field-label">
                {t.ownerAuth.pinLabel}
              </label>
              <input
                ref={inputRef}
                id="owner-pin-field"
                data-testid="owner-pin-input"
                type="password"
                autoComplete="current-password"
                className="field-input"
                placeholder={t.ownerAuth.pinPlaceholder}
                value={pinValue}
                onChange={(e) => {
                  setPinValue(e.target.value);
                  if (authError) {
                    clearError();
                  }
                }}
              />
            </div>

            {errorMessage ? (
              <p data-testid="owner-auth-error" role="alert" className="auth-error-banner">
                {errorMessage}
              </p>
            ) : null}

            <div className="modal-actions">
              <button type="button" className="btn btn-secondary" onClick={closeModal}>
                {t.ownerAuth.cancelButton}
              </button>
              <button
                type="submit"
                data-testid="owner-login-submit"
                className="btn btn-primary"
                disabled={isSubmitting}
              >
                {isSubmitting ? t.ownerAuth.submittingButton : t.ownerAuth.submitButton}
              </button>
            </div>

            <p className="unlock-hint-note">{t.ownerAuth.unlockHint}</p>
          </form>
        )}
      </div>
    </div>
  );
}
