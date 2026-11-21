import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { getMyAchievements } from '../api/achievementsApi';
import AchievementsGrid from '../components/AchievementsGrid';

function StudentAchievements() {
  const { token } = useSelector((state) => state.auth);
  const { t } = useTranslation();

  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) return;

    async function loadAchievements() {
      try {
        setCategories(await getMyAchievements(token));
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    }

    loadAchievements();
  }, [token]);

  return (
    <div className="dashboard-page">
      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">
              {t('achievements.student.eyebrow')}
            </span>
            <h2>{t('achievements.student.title')}</h2>
          </div>
          <p>{t('achievements.student.description')}</p>
        </div>

        {error && (
          <p
            className="announcement-feedback announcement-feedback-error"
            role="alert"
          >
            {error}
          </p>
        )}

        {isLoading ? (
          <p className="manager-empty-state">{t('achievements.student.loading')}</p>
        ) : (
          <AchievementsGrid categories={categories} />
        )}
      </section>
    </div>
  );
}

export default StudentAchievements;
