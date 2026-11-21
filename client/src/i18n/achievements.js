export const ACHIEVEMENT_TOP_GRADE = 12;
export const ACHIEVEMENT_GOOD_GRADE = 10;

export function getAchievementCategoryName(t, key, fallback) {
  return t(`achievements.categories.${key}`, {
    defaultValue: fallback,
  });
}

export function getAchievementLevel(t, key, { name, description }) {
  return {
    name: t(`achievements.levels.${key}.name`, {
      topGrade: ACHIEVEMENT_TOP_GRADE,
      goodGrade: ACHIEVEMENT_GOOD_GRADE,
      defaultValue: name,
    }),
    description: t(`achievements.levels.${key}.description`, {
      topGrade: ACHIEVEMENT_TOP_GRADE,
      goodGrade: ACHIEVEMENT_GOOD_GRADE,
      defaultValue: description,
    }),
  };
}
