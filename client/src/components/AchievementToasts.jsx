import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import {
  getUnseenAchievements,
  markAchievementsSeen,
} from '../api/achievementsApi';
import CornerToast from './CornerToast';
import './AchievementToasts.css';

const CHECK_INTERVAL_MS = 30000;
const TOAST_DURATION_MS = 7000;

function AchievementToast({ achievement, onClose }) {
  return (
    <CornerToast
      className="achievement-toast"
      duration={TOAST_DURATION_MS}
      onClose={() => onClose(achievement.id)}
    >
      {(close) => (
        <>
          <span className="achievement-toast-icon" aria-hidden="true">★</span>

          <div className="achievement-toast-body">
            <strong>Congratulations!</strong>
            <p>
              You earned the achievement <b>{achievement.name}</b>.
            </p>
          </div>

          <button
            className="achievement-toast-close"
            type="button"
            onClick={close}
            aria-label="Dismiss notification"
          >
            ×
          </button>
        </>
      )}
    </CornerToast>
  );
}

function AchievementToasts() {
  const { token, user } = useSelector((state) => state.auth);
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  useEffect(() => {
    if (!token || user?.role !== 'student') return;

    let cancelled = false;

    async function checkAchievements() {
      try {
        const unseen = await getUnseenAchievements(token);

        if (cancelled || unseen.length === 0) return;

        setToasts((current) => {
          const knownIds = new Set(current.map((toast) => toast.id));

          return [
            ...current,
            ...unseen.filter((achievement) => !knownIds.has(achievement.id)),
          ];
        });

        await markAchievementsSeen(
          token,
          unseen.map((achievement) => achievement.id)
        );
      } catch (error) {
        console.error('Achievement check failed:', error.message);
      }
    }

    checkAchievements();

    const intervalId = setInterval(checkAchievements, CHECK_INTERVAL_MS);

    return () => {
      cancelled = true;
      clearInterval(intervalId);
    };
  }, [token, user?.role]);

  if (toasts.length === 0) return null;

  return (
    <div className="achievement-toasts">
      {toasts.map((toast) => (
        <AchievementToast
          key={toast.id}
          achievement={toast}
          onClose={dismiss}
        />
      ))}
    </div>
  );
}

export default AchievementToasts;
