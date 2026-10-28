import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { getLessons, deleteLesson, getGroups } from '../api/lessonsApi';
import { getUsers } from '../api/managerApi';
import LessonForm from '../components/LessonForm';
import './Timetable.css';

const subtitles = {
  student: "Your group's lessons for the week.",
  teacher: 'The lessons you teach this week.',
  manager: 'All lessons. Filter by group or add new ones.',
};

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

function formatShortDate(date) {
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

function formatDayTitle(date) {
  return date.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

function Timetable() {
  const { user, token } = useSelector((state) => state.auth);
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
          setError(err.message || 'Could not load the timetable.');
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
  }, [token, weekStart, groupFilter, isManager, reloadKey]);

  async function handleDelete(lesson) {
    const confirmed = window.confirm(
      `Remove "${lesson.subject}" for ${lesson.group_name}?`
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
  const todayKey = toDateKey(new Date());
  const hasLessons = lessons.length > 0;

  return (
    <div className="dashboard-page">
      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">SCHEDULE</span>
            <h2>Timetable</h2>
          </div>
          <p>{subtitles[user?.role] || ''}</p>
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
              aria-label="Previous week"
            >
              ←
            </button>

            <strong className="timetable-week-label">
              {formatShortDate(weekStart)} – {formatShortDate(addDays(weekStart, 6))}
            </strong>

            <button
              className="timetable-nav-button"
              type="button"
              onClick={() => setWeekStart(addDays(weekStart, 7))}
              aria-label="Next week"
            >
              →
            </button>

            <button
              className="timetable-nav-button"
              type="button"
              onClick={() => setWeekStart(startOfWeek(new Date()))}
            >
              Today
            </button>
          </div>

          {isManager && (
            <select
              className="announcement-input timetable-filter"
              value={groupFilter}
              onChange={(event) => setGroupFilter(event.target.value)}
              aria-label="Filter by group"
            >
              <option value="">All groups</option>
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
            <p>Loading timetable…</p>
          </div>
        )}

        {!isLoading && !error && !hasLessons && (
          <div className="public-announcements-empty">
            <span className="public-announcements-empty-icon" aria-hidden="true">
              ▦
            </span>
            <h3>No lessons this week</h3>
            <p>Lessons that are scheduled for this week will appear here.</p>
          </div>
        )}

        {!isLoading && hasLessons && (
          <div className="timetable-days">
            {days.map((day) => {
              const key = toDateKey(day);
              const dayLessons = lessons.filter(
                (lesson) => lesson.starts_at.slice(0, 10) === key
              );

              if (dayLessons.length === 0) return null;

              return (
                <article className="timetable-day" key={key}>
                  <header
                    className={`timetable-day-header ${
                      key === todayKey ? 'is-today' : ''
                    }`}
                  >
                    <strong>{formatDayTitle(day)}</strong>
                    {key === todayKey && <span>Today</span>}
                  </header>

                  <ul className="timetable-lessons">
                    {dayLessons.map((lesson) => (
                      <li className="timetable-lesson" key={lesson.id}>
                        <div className="timetable-lesson-time">
                          <strong>{lesson.starts_at.slice(11, 16)}</strong>
                          <span>{lesson.ends_at.slice(11, 16)}</span>
                        </div>

                        <div className="timetable-lesson-body">
                          <h3>{lesson.subject}</h3>
                          <p>
                            {user?.role !== 'teacher' && lesson.teacher_name}
                            {user?.role === 'manager' && ' · '}
                            {user?.role !== 'student' && lesson.group_name}
                            {lesson.room && ` · Room ${lesson.room}`}
                          </p>
                        </div>

                        {isManager && (
                          <button
                            className="manager-delete-button"
                            type="button"
                            onClick={() => handleDelete(lesson)}
                          >
                            Remove
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default Timetable;