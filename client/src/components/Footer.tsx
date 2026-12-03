import { useLanguage } from '../context/LanguageContext.tsx';
import { PROFILE_DATA } from '../data/profile.ts';

export function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div>
          <div>{t.footer.copyright}</div>
          <div>{t.footer.builtWith}</div>
        </div>

        <div className="footer-links">
          {PROFILE_DATA.navOrder.map((sectionId) => (
            <a key={sectionId} href={`#${sectionId}`}>
              {t.nav.links[sectionId]}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
