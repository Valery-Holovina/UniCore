import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { getLessons, deleteLesson, getGroups } from '../api/lessonsApi';
import { getUsers } from '../api/managerApi';
import { formatDate } from '../i18n/format';
import LessonForm from '../components/LessonForm';
import './Timetable.css';

function startOfWeek(date) {
  const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const daysSinceMonday = (result.getDay() + 6) % 7;
  result.setDate(result.getDate() - daysSinceMonday);
  return result;
}

function addDays(date, days) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

function toDateKey(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

const HOUR_HEIGHT = 64;
const MIN_VISIBLE_HOURS = 6;
const MIN_CARD_HEIGHT = 24;

function toMinutes(value) {
  return Number(value.slice(11, 13)) * 60 + Number(value.slice(14, 16));
}

function formatHour(hour) {
  return `${String(hour).padStart(2, '0')}:00`;
}

function getLessonRange(lesson) {
  const start = toMinutes(lesson.starts_at);
  const sameDay = lesson.starts_at.slice(0, 10) === lesson.ends_at.slice(0, 10);
  const end = sameDay ? toMinutes(lesson.ends_at) : 24 * 60;

  return { start, end: Math.max(end, start + 15) };
}

function getSubjectColors(subject) {
  let hash = 0;

  for (const char of subject) {
    hash = (hash * 31 + char.charCodeAt(0)) % 360;
  }

  return {
    '--lesson-bg': `hsl(${hash} 55% 94%)`,
    '--lesson-accent': `hsl(${hash} 45% 38%)`,
  };
}

function layoutDay(dayLessons) {
  const items = dayLessons
    .map((lesson) => ({ lesson, ...getLessonRange(lesson), lane: 0, lanes: 1 }))
    .sort((a, b) => a.start - b.start || a.end - b.end);

  let cluster = [];
  let laneEnds = [];
  let clusterEnd = 0;

  function flush() {
    cluster.forEach((item) => {
      item.lanes = laneEnds.length;
    });
    cluster = [];
    laneEnds = [];
  }

  items.forEach((item) => {
    if (cluster.length > 0 && item.start >= clusterEnd) {
      flush();
    }

    let lane = laneEnds.findIndex((laneEnd) => laneEnd <= item.start);

    if (lane === -1) {
      lane = laneEnds.length;
      laneEnds.push(item.end);
    } else {
      laneEnds[lane] = item.end;
    }

    item.lane = lane;
    clusterEnd = cluster.length === 0 ? item.end : Math.max(clusterEnd, item.end);
    cluster.push(item);
  });

  flush();

  return items;
}

function Timetable() {
  const { user, token } = useSelector((state) => state.auth);
  const { t } = useTranslation();
  const isManager = user?.role === 'manager';

  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date()));
  const [lessons, setLessons] = useState([]);
  const [groups, setGroups] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [groupFilter, setGroupFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!isManager || !token) return;

    async function loadOptions() {
      try {
        const [groupList, userList] = await Promise.all([
          getGroups(token),
          getUsers(token),
        ]);

        setGroups(groupList);
        setTeachers(userList.filter((item) => item.role === 'teacher'));
      } catch (err) {
        setError(err.message);
      }
    }

    loadOptions();
  }, [isManager, token]);

  useEffect(() => {
    if (!token) return;

    let cancelled = false;

    async function loadLessons() {
      setIsLoading(true);
      setError('');

      try {
        const data = await getLessons(token, {
          from: toDateKey(weekStart),
          to: toDateKey(addDays(weekStart, 7)),
          groupId: isManager ? groupFilter : '',
        });

        if (!cancelled) {
          setLessons(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || t('timetable.loadError'));
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadLessons();

    return () => {
      cancelled = true;
    };
  }, [token, weekStart, groupFilter, isManager, reloadKey, t]);

  async function handleDelete(lesson) {
    const confirmed = window.confirm(
      t('timetable.removeLessonConfirm', {
        subject: lesson.subject,
        group: lesson.group_name,
      })
    );

    if (!confirmed) return;

    setError('');

    try {
      await deleteLesson(token, lesson.id);
      setReloadKey((key) => key + 1);
    } catch (err) {
      setError(err.message);
    }
  }

  const days = Array.from({ length: 7 }, (_, index) =>
    addDays(weekStart, index)
  );
  const now = new Date();
  const todayKey = toDateKey(now);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const hasLessons = lessons.length > 0;

  let firstHour = 8;
  let lastHour = 8 + MIN_VISIBLE_HOURS;

  if (hasLessons) {
    const ranges = lessons.map(getLessonRange);
    firstHour = Math.floor(Math.min(...ranges.map((r) => r.start)) / 60);
    lastHour = Math.ceil(Math.max(...ranges.map((r) => r.end)) / 60);

    if (lastHour - firstHour < MIN_VISIBLE_HOURS) {
      lastHour = Math.min(24, firstHour + MIN_VISIBLE_HOURS);
      firstHour = Math.max(0, lastHour - MIN_VISIBLE_HOURS);
    }
  }

  const totalHours = lastHour - firstHour;
  const hourLabels = Array.from({ length: totalHours + 1 }, (_, i) => firstHour + i);
  const pxPerMinute = HOUR_HEIGHT / 60;

  return (
    <div className="dashboard-page">
      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">{t('timetable.eyebrow')}</span>
            <h2>{t('timetable.title')}</h2>
          </div>
          <p>
            {user?.role
              ? t(`timetable.subtitles.${user.role}`, { defaultValue: '' })
              : ''}
          </p>
        </div>

        {isManager && (
          <LessonForm
            groups={groups}
            teachers={teachers}
            onCreated={() => setReloadKey((key) => key + 1)}
          />
        )}
      </section>

      <section className="dashboard-section">
        <div className="timetable-toolbar">
          <div className="timetable-week-nav">
            <button
              className="timetable-nav-button"
              type="button"
              onClick={() => setWeekStart(addDays(weekStart, -7))}
              aria-label={t('timetable.previousWeek')}
            >
              ←
            </button>

            <strong className="timetable-week-label">
              {formatDate(weekStart, { day: 'numeric', month: 'short' })} –{' '}
              {formatDate(addDays(weekStart, 6), { day: 'numeric', month: 'short' })}
            </strong>

            <button
              className="timetable-nav-button"
              type="button"
              onClick={() => setWeekStart(addDays(weekStart, 7))}
              aria-label={t('timetable.nextWeek')}
            >
              →
            </button>

            <button
              className="timetable-nav-button"
              type="button"
              onClick={() => setWeekStart(startOfWeek(new Date()))}
            >
              {t('timetable.today')}
            </button>
          </div>

          {isManager && (
            <select
              className="announcement-input timetable-filter"
              value={groupFilter}
              onChange={(event) => setGroupFilter(event.target.value)}
              aria-label={t('timetable.filterByGroup')}
            >
              <option value="">{t('timetable.allGroups')}</option>
              {groups.map((group) => (
                <option key={group.id} value={group.id}>
                  {group.name}
                </option>
              ))}
            </select>
          )}
        </div>

        {error && (
          <p
            className="announcement-feedback announcement-feedback-error"
            role="alert"
          >
            {error}
          </p>
        )}

        {isLoading && (
          <div className="public-announcements-state" role="status">
            <span className="announcement-loading-dot" />
            <p>{t('timetable.loading')}</p>
          </div>
        )}

        {!isLoading && !error && !hasLessons && (
          <div className="public-announcements-empty">
            <span className="public-announcements-empty-icon" aria-hidden="true">
              ▦
            </span>
            <h3>{t('timetable.noLessons')}</h3>
            <p>{t('timetable.noLessonsText')}</p>
          </div>
        )}

        {!isLoading && hasLessons && (
          <div className="tt-scroll">
            <div
              className="tt-grid"
              style={{ '--hour-h': `${HOUR_HEIGHT}px` }}
            >
              <div className="tt-header">
                <div className="tt-corner" />
                {days.map((day) => {
                  const key = toDateKey(day);

                  return (
                    <div
                      className={`tt-day-title ${key === todayKey ? 'is-today' : ''}`}
                      key={key}
                    >
                      <span>
                        {formatDate(day, { weekday: 'short' })}
                      </span>
                      <strong>
                        {formatDate(day, { day: 'numeric', month: 'short' })}
                      </strong>
                    </div>
                  );
                })}
              </div>

              <div className="tt-body">
                <div
                  className="tt-axis"
                  style={{ height: totalHours * HOUR_HEIGHT }}
                >
                  {hourLabels.map((hour) => (
                    <span
                      className="tt-axis-label"
                      key={hour}
                      style={{ top: (hour - firstHour) * HOUR_HEIGHT }}
                    >
                      {formatHour(hour)}
                    </span>
                  ))}
                </div>

                {days.map((day) => {
                  const key = toDateKey(day);
                  const isToday = key === todayKey;
                  const dayLessons = lessons.filter(
                    (lesson) => lesson.starts_at.slice(0, 10) === key
                  );
                  const items = layoutDay(dayLessons);
                  const showNow =
                    isToday &&
                    nowMinutes >= firstHour * 60 &&
                    nowMinutes <= lastHour * 60;

                  return (
                    <div
                      className={`tt-day ${isToday ? 'is-today' : ''}`}
                      key={key}
                      style={{ height: totalHours * HOUR_HEIGHT }}
                    >
                      {items.map(({ lesson, start, end, lane, lanes }) => {
                        const height = Math.max(
                          (end - start) * pxPerMinute - 2,
                          MIN_CARD_HEIGHT
                        );
                        const details = [
                          user?.role !== 'teacher' && lesson.teacher_name,
                          user?.role !== 'student' && lesson.group_name,
                          lesson.room && t('timetable.room', { room: lesson.room }),
                        ]
                          .filter(Boolean)
                          .join(' · ');
                        const time = `${lesson.starts_at.slice(11, 16)}–${lesson.ends_at.slice(11, 16)}`;

                        return (
                          <div
                            className={`tt-lesson ${height < 40 ? 'is-compact' : ''} ${lanes > 1 ? 'is-narrow' : ''} ${height < 62 ? 'is-short' : ''}`}
                            key={lesson.id}
                            title={`${lesson.subject}\n${time}\n${details}`}
                            style={{
                              top: (start - firstHour * 60) * pxPerMinute,
                              height,
                              left: `calc(${(lane / lanes) * 100}% + 2px)`,
                              width: `calc(${100 / lanes}% - 4px)`,
                              ...getSubjectColors(lesson.subject),
                            }}
                          >
                            <strong className="tt-lesson-subject">
                              {lesson.subject}
                            </strong>
                            <span className="tt-lesson-time">{time}</span>
                            {details && (
                              <span className="tt-lesson-details">{details}</span>
                            )}

                            {isManager && new Date(lesson.starts_at) > now && (
                              <button
                                className="tt-lesson-remove"
                                type="button"
                                onClick={() => handleDelete(lesson)}
                                aria-label={t('timetable.removeLesson')}
                                title={t('timetable.removeLesson')}
                              >
                                ×
                              </button>
                            )}
                          </div>
                        );
                      })}

                      {showNow && (
                        <div
                          className="tt-now"
                          style={{
                            top: (nowMinutes - firstHour * 60) * pxPerMinute,
                          }}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export default Timetable;
