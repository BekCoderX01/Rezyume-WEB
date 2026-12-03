import { useState } from 'react';
import type { FormEvent } from 'react';
import { CheckCircle2, ExternalLink, Globe, Mail, MapPin, Phone, Send } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.tsx';
import { PROFILE_DATA } from '../data/profile.ts';
import type { ContactChannelId } from '../data/profile.ts';
import { Tilt3DCard } from './Tilt3DCard.tsx';

type MessageChannel = 'telegram' | 'instagram' | 'github' | 'email';

const MESSAGE_CHANNELS: readonly MessageChannel[] = [
  'telegram',
  'instagram',
  'github',
  'email',
];

function TelegramIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M21.5 4.2 3.2 11.4c-1.2.5-1.2 1.2-.2 1.5l4.7 1.5 1.8 5.5c.2.6.1.9.8.9.5 0 .8-.2 1.1-.5l2.7-2.6 5.5 4.1c1 .6 1.7.3 2-.9l3.3-15.6c.4-1.5-.5-2.1-1.4-1.1ZM9.1 14.3l8.9-5.6c.4-.3.8-.1.5.2l-7.2 6.5-.3 3.1-1.9-4.2Z"
        fill="currentColor"
      />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.48 2 2 6.58 2 12.23c0 4.52 2.87 8.35 6.84 9.7.5.09.68-.22.68-.49 0-.24-.01-1.04-.01-1.89-2.78.62-3.37-1.21-3.37-1.21-.46-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.63.07-.63 1 .07 1.53 1.05 1.53 1.05.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.27 2.75 1.05A9.36 9.36 0 0 1 12 6.84c.85 0 1.71.12 2.51.35 1.91-1.32 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.8-4.57 5.05.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.59.69.49A10.22 10.22 0 0 0 22 12.23C22 6.58 17.52 2 12 2Z"
      />
    </svg>
  );
}

function renderContactIcon(id: ContactChannelId) {
  switch (id) {
    case 'telegram':
      return <TelegramIcon />;
    case 'instagram':
      return <InstagramIcon />;
    case 'github':
      return <GitHubIcon />;
    case 'email':
      return <Mail size={20} aria-hidden="true" />;
    case 'phone':
      return <Phone size={20} aria-hidden="true" />;
    case 'location':
      return <MapPin size={20} aria-hidden="true" />;
  }
}

function buildFallbackTelegramUrl(
  name: string,
  contact: string,
  channel: MessageChannel,
  message: string,
): string {
  const text = [
    `Saytdan yangi xabar (${channel.toUpperCase()}):`,
    `Ism: ${name}`,
    `Aloqa: ${contact}`,
    '',
    message,
  ].join('\n');
  return `https://t.me/Tuychiyevw?text=${encodeURIComponent(text)}`;
}

export function ContactSection() {
  const { t } = useLanguage();
  const [channel, setChannel] = useState<MessageChannel>('telegram');
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [result, setResult] = useState<{
    mode: 'bot' | 'direct_link';
    telegramUrl: string;
    mailtoUrl: string;
  } | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedContact = contact.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName || !trimmedContact || !trimmedMessage) {
      setErrorMsg(t.contact.form.errorRequired);
      setResult(null);
      return;
    }

    setErrorMsg('');
    setSubmitting(true);

    const fallbackUrl = buildFallbackTelegramUrl(
      trimmedName,
      trimmedContact,
      channel,
      trimmedMessage,
    );
    const mailtoUrl = `mailto:otabektuychiyev444@gmail.com?subject=${encodeURIComponent(
      `Portfolio message from ${trimmedName}`,
    )}&body=${encodeURIComponent(
      `Name: ${trimmedName}\nContact (${channel}): ${trimmedContact}\n\n${trimmedMessage}`,
    )}`;

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
          contact: trimmedContact,
          channel,
          message: trimmedMessage,
        }),
      });

      if (response.status === 404) {
        setResult({ mode: 'direct_link', telegramUrl: fallbackUrl, mailtoUrl });
        return;
      }

      if (!response.ok) {
        setErrorMsg(t.contact.form.errorNetwork);
        return;
      }

      const data = (await response.json()) as {
        deliveredVia?: string;
        telegramUrl?: string;
      };

      setResult({
        mode: data.deliveredVia === 'bot' ? 'bot' : 'direct_link',
        telegramUrl: data.telegramUrl || fallbackUrl,
        mailtoUrl,
      });

      if (data.deliveredVia === 'bot') {
        setName('');
        setContact('');
        setMessage('');
      }
    } catch {
      setErrorMsg(t.contact.form.errorNetwork);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="section-block scene-3d-section">
      <div className="container">
        <div className="section-header">
          <div className="section-heading-group">
            <p className="section-eyebrow">
              <Globe size={13} aria-hidden="true" />
              <span>{t.contact.eyebrow}</span>
            </p>
            <h2 className="section-title">{t.contact.title}</h2>
            <p className="section-subtitle">{t.contact.subtitle}</p>
          </div>
        </div>

        <div className="contact-grid">
          {PROFILE_DATA.contacts.map((item) => {
            const copy = t.contact.items[item.id];
            const content = (
              <Tilt3DCard className="contact-card">
                <div className="contact-icon-wrap">{renderContactIcon(item.id)}</div>
                <div className="contact-body">
                  <div className="contact-label">{copy.label}</div>
                  <div className="contact-value">{item.displayValue}</div>
                  <div className="contact-desc">{copy.description}</div>
                </div>
              </Tilt3DCard>
            );

            if (item.href) {
              return (
                <a
                  key={item.id}
                  href={item.href}
                  data-testid={item.dataTestId}
                  target={item.external ? '_blank' : undefined}
                  rel={item.external ? 'noopener noreferrer' : undefined}
                >
                  {content}
                </a>
              );
            }

            return (
              <div key={item.id} data-testid={item.dataTestId}>
                {content}
              </div>
            );
          })}
        </div>

        <Tilt3DCard className="contact-form-card" as="article">
          <div className="contact-form-header">
            <h3 className="contact-form-title">{t.contact.form.title}</h3>
            <p className="contact-form-subtitle">{t.contact.form.subtitle}</p>
          </div>

          <form
            className="contact-form"
            data-testid="contact-message-form"
            onSubmit={(e) => void handleSubmit(e)}
            noValidate
          >
            <div className="contact-channel-row">
              <span className="field-label">{t.contact.form.channelLabel}</span>
              <div className="channel-pills" role="group" aria-label={t.contact.form.channelLabel}>
                {MESSAGE_CHANNELS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    data-testid={`contact-channel-${item}`}
                    className={`channel-pill${channel === item ? ' is-active' : ''}`}
                    aria-pressed={channel === item}
                    onClick={() => {
                      setChannel(item);
                      setErrorMsg('');
                    }}
                  >
                    {t.contact.form.channels[item]}
                  </button>
                ))}
              </div>
            </div>

            <div className="contact-form-row">
              <div>
                <label htmlFor="contact-name-input" className="field-label">
                  {t.contact.form.nameLabel}
                </label>
                <input
                  id="contact-name-input"
                  data-testid="contact-form-name"
                  type="text"
                  className="field-input"
                  placeholder={t.contact.form.namePlaceholder}
                  value={name}
                  maxLength={100}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                />
              </div>

              <div>
                <label htmlFor="contact-handle-input" className="field-label">
                  {t.contact.form.contactLabel}
                </label>
                <input
                  id="contact-handle-input"
                  data-testid="contact-form-handle"
                  type="text"
                  className="field-input"
                  placeholder={t.contact.form.contactPlaceholder}
                  value={contact}
                  maxLength={160}
                  onChange={(e) => {
                    setContact(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-message-input" className="field-label">
                {t.contact.form.messageLabel}
              </label>
              <textarea
                id="contact-message-input"
                data-testid="contact-form-message"
                className="field-input field-textarea"
                rows={4}
                placeholder={t.contact.form.messagePlaceholder}
                value={message}
                maxLength={2000}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
              />
            </div>

            {errorMsg ? (
              <div role="alert" data-testid="contact-form-error" className="field-error">
                {errorMsg}
              </div>
            ) : null}

            {result ? (
              <div
                role="status"
                data-testid="contact-form-success"
                className="contact-form-success"
              >
                <div className="contact-success-text">
                  <CheckCircle2 size={18} aria-hidden="true" />
                  <span>
                    {result.mode === 'bot'
                      ? t.contact.form.successBot
                      : t.contact.form.successDirect}
                  </span>
                </div>
                {result.mode === 'direct_link' ? (
                  <div className="contact-success-actions">
                    <a
                      href={result.telegramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-primary"
                      data-testid="contact-direct-telegram"
                    >
                      <TelegramIcon />
                      <span>{t.contact.form.openTelegramButton}</span>
                      <ExternalLink size={14} aria-hidden="true" />
                    </a>
                    {channel === 'instagram' ? (
                      <a
                        href="https://instagram.com/tuychiyev_2009"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-secondary"
                      >
                        <InstagramIcon />
                        <span>{t.contact.form.openInstagramButton}</span>
                      </a>
                    ) : null}
                    {channel === 'github' ? (
                      <a
                        href="https://github.com/BekCoderX01"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-secondary"
                      >
                        <GitHubIcon />
                        <span>{t.contact.form.openGithubButton}</span>
                      </a>
                    ) : null}
                    {channel === 'email' ? (
                      <a href={result.mailtoUrl} className="btn btn-secondary">
                        <Mail size={16} aria-hidden="true" />
                        <span>{t.contact.form.openEmailButton}</span>
                      </a>
                    ) : null}
                  </div>
                ) : null}
              </div>
            ) : null}

            <div className="contact-form-actions">
              <button
                type="submit"
                data-testid="contact-form-submit"
                className="btn btn-primary"
                disabled={submitting}
              >
                <Send size={16} aria-hidden="true" />
                <span>
                  {submitting ? t.contact.form.submittingButton : t.contact.form.submitButton}
                </span>
              </button>
            </div>
          </form>
        </Tilt3DCard>
      </div>
    </section>
  );
}
