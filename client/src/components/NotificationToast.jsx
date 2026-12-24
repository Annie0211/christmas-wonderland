import React from 'react';
import { Sparkles, Lock } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import { useTranslation } from '../i18n/translations';

export default function NotificationToast() {
  const notifications = useGameStore((s) => s.notifications);
  const { t } = useTranslation();

  if (notifications.length === 0) return null;

  return (
    <aside className="toast-stack" aria-live="polite">
      {notifications.map((n) => {
        const title = n.titleKey ? t(n.titleKey, n.params) : n.title;
        const message = n.messageKey ? t(n.messageKey, n.params) : n.message;
        return (
          <div key={n.id} className={`toast-card ${n.accent === 'crimson' ? 'crimson' : ''}`}>
            <div className="toast-icon">
              {n.accent === 'crimson' ? <Lock size={17} /> : <Sparkles size={17} />}
            </div>
            <div>
              <div className="toast-title">{title}</div>
              <div className="toast-message">{message}</div>
            </div>
          </div>
        );
      })}
    </aside>
  );
}
