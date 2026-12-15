-- Link achievements to the logical keys used by the application so that
-- user_achievements can always fill its NOT NULL achievement_id foreign key.

ALTER TABLE public.achievements
  ADD COLUMN IF NOT EXISTS "key" TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS achievements_key_unique
  ON public.achievements ("key");

-- Backfill keys for the built-in achievements. The app generates keys as
-- "<category>_<level>" where level is the 1-based position of the
-- requirement within its category (ordered by requirement_value, then id).
UPDATE public.achievements a
SET "key" = r."key"
FROM (
  SELECT id,
         category || '_' || (ROW_NUMBER() OVER (
           PARTITION BY category
           ORDER BY requirement_value, id
         ))::text AS "key"
  FROM public.achievements
) r
WHERE a.id = r.id
  AND a."key" IS NULL;

-- Backfill existing user_achievements rows in both directions so every row
-- carries both the key and the achievement_id.
UPDATE public.user_achievements ua
SET achievement_key = a."key"
FROM public.achievements a
WHERE ua.achievement_id = a.id
  AND ua.achievement_key IS NULL;

UPDATE public.user_achievements ua
SET achievement_id = a.id
FROM public.achievements a
WHERE ua.achievement_key = a."key"
  AND ua.achievement_id IS NULL;

-- Defensive: drop rows that cannot be linked to any achievement.
DELETE FROM public.user_achievements
WHERE achievement_id IS NULL;

ALTER TABLE public.user_achievements
  ALTER COLUMN achievement_id SET NOT NULL;
