function formatDate(value) {
  return new Date(value).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function AchievementsGrid({ categories }) {
  const levels = categories.flatMap((category) => category.levels);
  const earnedCount = levels.filter((level) => level.earned_at).length;

  return (
    <div className="achievements-wrapper">
      <p className="achievements-summary">
        <strong>{earnedCount}</strong> of {levels.length} achievements earned
      </p>

      <div className="achievements-grid">
        {categories.map((category) => (
          <article className="achievements-category" key={category.key}>
            <h3>{category.name}</h3>

            <div className="achievements-levels">
              {category.levels.map((level) => (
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
                    <strong>{level.name}</strong>
                    <p>{level.description}</p>
                    <small>
                      {level.earned_at
                        ? `Earned ${formatDate(level.earned_at)}`
                        : 'Not earned yet'}
                    </small>
                  </div>
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export default AchievementsGrid;
