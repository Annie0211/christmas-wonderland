import React from 'react';
import { Sparkles } from 'lucide-react';
import { useTranslation } from '../i18n/translations';

export default function LoadingScreen({ visible }) {
  const { t } = useTranslation();
  return (
    <div
      className={`loading-screen ${visible ? '' : 'hidden'}`}
      role="status"
      aria-live="polite"
    >
      <div className="loading-orb">
        <Sparkles size={24} />
      </div>
      <div className="loading-title">{t('loading.title')}</div>
      <p className="loading-subtitle">{t('loading.subtitle')}</p>
    </div>
  );
}
