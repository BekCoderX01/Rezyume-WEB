import { Globe, Mail, MapPin, Phone } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.tsx';
import { PROFILE_DATA } from '../data/profile.ts';
import type { ContactChannelId } from '../data/profile.ts';
import { Tilt3DCard } from './Tilt3DCard.tsx';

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

export function ContactSection() {
  const { t } = useLanguage();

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
          {PROFILE_DATA.contacts.map((channel) => {
            const copy = t.contact.items[channel.id];
            const content = (
              <Tilt3DCard className="contact-card">
                <div className="contact-icon-wrap">{renderContactIcon(channel.id)}</div>
                <div className="contact-body">
                  <div className="contact-label">{copy.label}</div>
                  <div className="contact-value">{channel.displayValue}</div>
                  <div className="contact-desc">{copy.description}</div>
                </div>
              </Tilt3DCard>
            );

            if (channel.href) {
              return (
                <a
                  key={channel.id}
                  href={channel.href}
                  data-testid={channel.dataTestId}
                  target={channel.external ? '_blank' : undefined}
                  rel={channel.external ? 'noopener noreferrer' : undefined}
                >
                  {content}
                </a>
              );
            }

            return (
              <div key={channel.id} data-testid={channel.dataTestId}>
                {content}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
