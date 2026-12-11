const pool = require('../config/db');

const TOP_GRADE = 12;
const GOOD_GRADE = 10;

const CATEGORIES = [
  {
    key: 'tenure',
    name: 'Time with us',
    levels: [
      {
        name: 'Hello, UniCore',
        description: 'Log in for the first time.',
        metric: 'tenure_first',
        threshold: 1,
      },
      {
        name: 'Settled In',
        description: 'Log in a month after your first login.',
        metric: 'tenure_month',
        threshold: 1,
      },
      {
        name: 'Campus Veteran',
        description: 'Log in a year after your first login.',
        metric: 'tenure_year',
        threshold: 1,
      },
    ],
  },
  {
    key: 'top_grades',
    name: 'Top marks',
    levels: [
      {
        name: 'Gold Star',
        description: `Get your first grade of ${TOP_GRADE}.`,
        metric: 'top_grades',
        threshold: 1,
      },
      {
        name: 'Star Collector',
        description: `Get 10 grades of ${TOP_GRADE}.`,
        metric: 'top_grades',
        threshold: 10,
      },
      {
        name: 'Constellation',
        description: `Get 100 grades of ${TOP_GRADE}.`,
        metric: 'top_grades',
        threshold: 100,
      },
    ],
  },
  {
    key: 'good_streak',
    name: 'Success streak',
    levels: [
      {
        name: 'On a Roll',
        description: `Get 3 grades of ${GOOD_GRADE} or higher in a row.`,
        metric: 'good_streak',
        threshold: 3,
      },
      {
        name: 'Unstoppable',
        description: `Get 10 grades of ${GOOD_GRADE} or higher in a row.`,
        metric: 'good_streak',
        threshold: 10,
      },
      {
        name: 'Legend in the Making',
        description: `Get 30 grades of ${GOOD_GRADE} or higher in a row.`,
        metric: 'good_streak',
        threshold: 30,
      },
    ],
  },
  {
    key: 'activity',
    name: 'Activity',
    levels: [
      {
        name: 'Creature of Habit',
        description: 'Log in 7 days in a row.',
        metric: 'login_streak',
        threshold: 7,
      },
      {
        name: 'Clockwork',
        description: 'Log in 30 days in a row.',
        metric: 'login_streak',
        threshold: 30,
      },
      {
        name: 'Centurion',
        description: 'Log in on 100 different days.',
        metric: 'login_days',
        threshold: 100,
      },
    ],
  },
  {
    key: 'informed',
    name: 'Well informed',
    levels: [
      {
        name: 'Good Listener',
        description: 'Read 10 notifications.',
        metric: 'read_notifications',
        threshold: 10,
      },
      {
        name: 'In the Know',
        description: 'Read 50 notifications.',
        metric: 'read_notifications',
        threshold: 50,
      },
      {
        name: 'Oracle of the Campus',
        description: 'Read 200 notifications.',
        metric: 'read_notifications',
        threshold: 200,
      },
    ],
  },
  {
    key: 'perfect',
    name: 'Perfect periods',
    levels: [
      {
        name: 'Perfect Week',
        description: `Finish a week with at least 3 grades and an average of ${GOOD_GRADE} or higher.`,
        metric: 'perfect_week',
        threshold: 1,
      },
      {
        name: 'Perfect Month',
        description: `Finish a month with at least 10 grades and an average of ${GOOD_GRADE} or higher.`,
        metric: 'perfect_month',
        threshold: 1,
      },
      {
        name: 'Perfect Year',
        description: `Finish a year with at least 50 grades and an average of ${GOOD_GRADE} or higher.`,
        metric: 'perfect_year',
        threshold: 1,
      },
    ],
  },
];

const ACHIEVEMENTS = CATEGORIES.flatMap((category) =>
  category.levels.map((level, index) => ({
    ...level,
    key: `${category.key}_${index + 1}`,
    category: category.key,
    level: index + 1,
  }))
);

const PERFECT_PERIODS = {
  perfect_week: { unit: 'week', minGrades: 3 },
  perfect_month: { unit: 'month', minGrades: 10 },
  perfect_year: { unit: 'year', minGrades: 50 },
};

async function countPerfectPeriods(userId, unit, minGrades) {
  const result = await pool.query(
    `SELECT COUNT(*)::int AS total
     FROM (
       SELECT date_trunc('${unit}', l.starts_at) AS period
       FROM grades g
       JOIN lessons l ON l.id = g.lesson_id
       WHERE g.student_id = $1
         AND date_trunc('${unit}', l.starts_at) < date_trunc('${unit}', LOCALTIMESTAMP)
       GROUP BY period
       HAVING COUNT(*) >= $2 AND AVG(g.value) >= $3
     ) AS perfect`,
    [userId, minGrades, GOOD_GRADE]
  );

  return result.rows[0].total;
}

async function getMetrics(userId) {
  const [tenure, loginStreak, topGrades, goodStreak, notifications, ...perfect] =
    await Promise.all([
      pool.query(
        `SELECT
           COUNT(*)::int AS total,
           COALESCE(MAX(login_date) >= MIN(login_date) + INTERVAL '1 month', FALSE) AS month,
           COALESCE(MAX(login_date) >= MIN(login_date) + INTERVAL '1 year', FALSE) AS year
         FROM user_logins
         WHERE user_id = $1`,
        [userId]
      ),
      pool.query(
        `SELECT COALESCE(MAX(days), 0)::int AS longest
         FROM (
           SELECT COUNT(*) AS days
           FROM (
             SELECT login_date - (ROW_NUMBER() OVER (ORDER BY login_date))::int AS grp
             FROM user_logins
             WHERE user_id = $1
           ) AS numbered
           GROUP BY grp
         ) AS streaks`,
        [userId]
      ),
      pool.query(
        `SELECT COUNT(*)::int AS total
         FROM grades
         WHERE student_id = $1 AND value = $2`,
        [userId, TOP_GRADE]
      ),
      pool.query(
        `SELECT COALESCE(MAX(run), 0)::int AS longest
         FROM (
           SELECT COUNT(*) AS run
           FROM (
             SELECT
               g.value >= $2 AS is_good,
               ROW_NUMBER() OVER (ORDER BY l.starts_at, g.id)
                 - ROW_NUMBER() OVER (
                     PARTITION BY g.value >= $2 ORDER BY l.starts_at, g.id
                   ) AS grp
             FROM grades g
             JOIN lessons l ON l.id = g.lesson_id
             WHERE g.student_id = $1
           ) AS numbered
           WHERE is_good
           GROUP BY grp
         ) AS runs`,
        [userId, GOOD_GRADE]
      ),
      pool.query(
        `SELECT COUNT(*)::int AS total
         FROM notifications
         WHERE user_id = $1 AND is_read = TRUE`,
        [userId]
      ),
      ...Object.entries(PERFECT_PERIODS).map(([, { unit, minGrades }]) =>
        countPerfectPeriods(userId, unit, minGrades)
      ),
    ]);

  const [perfectWeek, perfectMonth, perfectYear] = perfect;

  return {
    tenure_first: tenure.rows[0].total > 0 ? 1 : 0,
    tenure_month: tenure.rows[0].month ? 1 : 0,
    tenure_year: tenure.rows[0].year ? 1 : 0,
    login_days: tenure.rows[0].total,
    login_streak: loginStreak.rows[0].longest,
    top_grades: topGrades.rows[0].total,
    good_streak: goodStreak.rows[0].longest,
    read_notifications: notifications.rows[0].total,
    perfect_week: perfectWeek,
    perfect_month: perfectMonth,
    perfect_year: perfectYear,
  };
}

async function evaluateAchievements(userId) {
  const metrics = await getMetrics(userId);

  const earnedKeys = ACHIEVEMENTS.filter(
    (achievement) => metrics[achievement.metric] >= achievement.threshold
  ).map((achievement) => achievement.key);

  if (earnedKeys.length === 0) {
    return [];
  }

  const result = await pool.query(
    `INSERT INTO user_achievements (user_id, achievement_id, achievement_key)
     SELECT $1, a.id, k.key
     FROM UNNEST($2::text[]) AS k(key)
     JOIN achievements a ON a."key" = k.key
     ON CONFLICT (user_id, achievement_key) DO NOTHING
     RETURNING achievement_key`,
    [userId, earnedKeys]
  );

  return result.rows.map((row) => row.achievement_key);
}

async function recordLogin(userId) {
  await pool.query(
    `INSERT INTO user_logins (user_id)
     VALUES ($1)
     ON CONFLICT (user_id, login_date) DO NOTHING`,
    [userId]
  );
}

async function getUserAchievements(userId) {
  const result = await pool.query(
    `SELECT achievement_key, earned_at
     FROM user_achievements
     WHERE user_id = $1`,
    [userId]
  );

  const earnedAt = new Map(
    result.rows.map((row) => [row.achievement_key, row.earned_at])
  );

  const categories = CATEGORIES.map((category) => ({
    key: category.key,
    name: category.name,
    levels: ACHIEVEMENTS.filter(
      (achievement) => achievement.category === category.key
    ).map((achievement) => ({
      key: achievement.key,
      level: achievement.level,
      name: achievement.name,
      description: achievement.description,
      earned_at: earnedAt.get(achievement.key) || null,
    })),
  }));

  return categories;
}

function describeAchievement(key) {
  const achievement = ACHIEVEMENTS.find((item) => item.key === key);

  return achievement
    ? { name: achievement.name, description: achievement.description }
    : null;
}

module.exports = {
  evaluateAchievements,
  recordLogin,
  getUserAchievements,
  describeAchievement,
};
