import { useTranslation } from 'react-i18next';
import { formatDate } from '../i18n/format';
import {
  getAchievementCategoryName,
  getAchievementLevel,
} from '../i18n/achievements';

function AchievementsGrid({ categories }) {
  const { t } = useTranslation();
  const levels = categories.flatMap((category) => category.levels);
  const earnedCount = levels.filter((level) => level.earned_at).length;

  return (
    <div className="achievements-wrapper">
      <p className="achievements-summary">
        {t('achievements.summary', {
          earned: earnedCount,
          total: levels.length,
        })}
      </p>

      <div className="achievements-grid">
        {categories.map((category) => (
          <article className="achievements-category" key={category.key}>
            <h3>
              {getAchievementCategoryName(t, category.key, category.name)}
            </h3>

            <div className="achievements-levels">
              {category.levels.map((level) => {
                const { name, description } = getAchievementLevel(
                  t,
                  level.key,
                  level
                );

                return (
                  <div
                    className={`achievement-card ${
                      level.earned_at ? 'achievement-card-earned' : ''
                    }`}
                    key={level.key}
                  >
                    <span className="achievement-medal" aria-hidden="true">
                      {level.earned_at ? '★' : level.level}
                    </span>

                    <div>
                      <strong>{name}</strong>
                      <p>{description}</p>
                      <small>
                        {level.earned_at
                          ? t('achievements.earned', {
                              date: formatDate(level.earned_at, {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              }),
                            })
                          : t('achievements.notEarned')}
                      </small>
                    </div>
                  </div>
                );
              })}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export default AchievementsGrid;
