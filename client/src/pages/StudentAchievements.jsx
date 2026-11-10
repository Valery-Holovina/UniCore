import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { getMyAchievements } from '../api/achievementsApi';
import AchievementsGrid from '../components/AchievementsGrid';

function StudentAchievements() {
  const { token } = useSelector((state) => state.auth);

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
            <span className="section-eyebrow">YOUR MILESTONES</span>
            <h2>My achievements</h2>
          </div>
          <p>Achievements are earned automatically as you use UniCore.</p>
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
          <p className="manager-empty-state">Loading achievements…</p>
        ) : (
          <AchievementsGrid categories={categories} />
        )}
      </section>
    </div>
  );
}

export default StudentAchievements;
