import { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import {
  getGradeGroups,
  getGroupLessons,
  getLessonGrades,
  saveGrade,
} from '../api/gradesApi';
import CornerToast from '../components/CornerToast';

const GRADE_VALUES = Array.from({ length: 12 }, (_, index) => index + 1);

function formatLesson(lesson) {
  const date = new Date(lesson.starts_at).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return `${lesson.subject} · ${date} ${lesson.starts_at.slice(11, 16)}`;
}

function TeacherGrades() {
  const { token } = useSelector((state) => state.auth);

  const [groups, setGroups] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [students, setStudents] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [groupId, setGroupId] = useState('');
  const [lessonId, setLessonId] = useState('');
  const [savingId, setSavingId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState(null);
  const toastCounter = useRef(0);

  useEffect(() => {
    if (!token) return;

    async function loadGroups() {
      try {
        setGroups(await getGradeGroups(token));
      } catch (err) {
        setError(err.message);
      }
    }

    loadGroups();
  }, [token]);

  async function handleGroupChange(value) {
    setGroupId(value);
    setLessonId('');
    setLessons([]);
    setStudents([]);
    setDrafts({});
    setError('');
    setMessage(null);

    if (!value) return;

    try {
      setLessons(await getGroupLessons(token, value));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleLessonChange(value) {
    setLessonId(value);
    setStudents([]);
    setDrafts({});
    setError('');
    setMessage(null);

    if (!value) return;

    setIsLoading(true);

    try {
      setStudents(await getLessonGrades(token, value));
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSave(student) {
    setSavingId(student.student_id);
    setError('');
    setMessage(null);

    try {
      const result = await saveGrade(
        token,
        lessonId,
        student.student_id,
        Number(drafts[student.student_id])
      );

      setStudents((current) =>
        current.map((item) =>
          item.student_id === student.student_id
            ? { ...item, value: result.grade.value }
            : item
        )
      );

      setDrafts((current) => {
        const next = { ...current };
        delete next[student.student_id];
        return next;
      });

      toastCounter.current += 1;
      setMessage({
        id: toastCounter.current,
        text: `Grade saved for ${student.full_name}.`,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="dashboard-page">
      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">TEACHING TOOLS</span>
            <h2>Grade students</h2>
          </div>
          <p>Pick a group and a lesson, then grade the students.</p>
        </div>

        <div className="dashboard-panel">
          <div className="grades-picker">
            <div className="announcement-field">
              <label htmlFor="grades-group">Group</label>
              <select
                id="grades-group"
                className="announcement-input"
                value={groupId}
                onChange={(event) => handleGroupChange(event.target.value)}
              >
                <option value="">Select a group</option>
                {groups.map((group) => (
                  <option key={group.id} value={group.id}>
                    {group.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="announcement-field">
              <label htmlFor="grades-lesson">Lesson</label>
              <select
                id="grades-lesson"
                className="announcement-input"
                value={lessonId}
                onChange={(event) => handleLessonChange(event.target.value)}
                disabled={!groupId}
              >
                <option value="">Select a lesson</option>
                {lessons.map((lesson) => (
                  <option key={lesson.id} value={lesson.id}>
                    {formatLesson(lesson)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {groupId && lessons.length === 0 && (
            <p className="manager-empty-state">
              This group has no lessons that have started yet.
            </p>
          )}
        </div>
      </section>

      {error && (
        <p
          className="announcement-feedback announcement-feedback-error"
          role="alert"
        >
          {error}
        </p>
      )}

      {message && (
        <CornerToast
          key={message.id}
          className="grades-toast"
          duration={4000}
          onClose={() => setMessage(null)}
        >
          {(close) => (
            <>
              <span className="grades-toast-icon" aria-hidden="true">✓</span>
              <p>{message.text}</p>
              <button
                className="grades-toast-close"
                type="button"
                onClick={close}
                aria-label="Dismiss notification"
              >
                ×
              </button>
            </>
          )}
        </CornerToast>
      )}

      {lessonId && (
        <section className="dashboard-section">
          <div className="manager-table-panel">
            <div className="manager-table-intro">
              <p>One grade per student for this lesson. You can change it at any time.</p>
              <span>{isLoading ? 'Loading…' : `${students.length} students`}</span>
            </div>

            {isLoading ? (
              <p className="manager-empty-state">Loading students…</p>
            ) : students.length === 0 ? (
              <p className="manager-empty-state">
                There are no students in this group.
              </p>
            ) : (
              <div className="manager-table-scroll">
                <table className="manager-users-table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Current grade</th>
                      <th>New grade</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {students.map((student) => {
                      const draft = drafts[student.student_id] ?? '';

                      return (
                        <tr key={student.student_id}>
                          <td>
                            <div className="manager-person">
                              <span className="manager-person-avatar">
                                {student.full_name?.charAt(0)?.toUpperCase() || 'U'}
                              </span>
                              <strong>{student.full_name}</strong>
                            </div>
                          </td>

                          <td>
                            {student.value === null ? (
                              <span className="grades-none">Not graded</span>
                            ) : (
                              <span className="grade-badge">{student.value}</span>
                            )}
                          </td>

                          <td>
                            <select
                              className="manager-role-select"
                              value={draft}
                              aria-label={`Grade for ${student.full_name}`}
                              onChange={(event) =>
                                setDrafts((current) => ({
                                  ...current,
                                  [student.student_id]: event.target.value,
                                }))
                              }
                            >
                              <option value="">Select</option>
                              {GRADE_VALUES.map((value) => (
                                <option key={value} value={value}>
                                  {value}
                                </option>
                              ))}
                            </select>
                          </td>

                          <td>
                            <button
                              className="manager-refresh-button"
                              type="button"
                              onClick={() => handleSave(student)}
                              disabled={
                                !draft ||
                                Number(draft) === student.value ||
                                savingId === student.student_id
                              }
                            >
                              {savingId === student.student_id
                                ? 'Saving…'
                                : student.value === null
                                  ? 'Give grade'
                                  : 'Change grade'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}

export default TeacherGrades;
