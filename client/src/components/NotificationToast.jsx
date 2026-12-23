import React from 'react';
import { Sparkles, Lock } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';

export default function NotificationToast() {
  const notifications = useGameStore((s) => s.notifications);

  if (notifications.length === 0) return null;

  return (
    <aside className="toast-stack" aria-live="polite">
      {notifications.map((n) => (
        <div key={n.id} className={`toast-card ${n.accent === 'crimson' ? 'crimson' : ''}`}>
          <div className="toast-icon">
            {n.accent === 'crimson' ? <Lock size={17} /> : <Sparkles size={17} />}
          </div>
          <div>
            <div className="toast-title">{n.title}</div>
            <div className="toast-message">{n.message}</div>
          </div>
        </div>
      ))}
    </aside>
  );
}
