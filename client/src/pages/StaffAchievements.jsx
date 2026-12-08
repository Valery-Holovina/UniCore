import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { getGradeGroups, getGroupStudents } from '../api/gradesApi';
import { getStudentAchievements } from '../api/achievementsApi';
import AchievementsGrid from '../components/AchievementsGrid';

function StaffAchievements() {
  const { token } = useSelector((state) => state.auth);
  const { t } = useTranslation();

  const [groups, setGroups] = useState([]);
  const [students, setStudents] = useState([]);
  const [groupId, setGroupId] = useState('');
  const [studentId, setStudentId] = useState('');
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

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
    setStudentId('');
    setStudents([]);
    setCategories([]);
    setError('');

    if (!value) return;

    try {
      setStudents(await getGroupStudents(token, value));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    if (!token || !studentId) return;

    let cancelled = false;

    async function loadAchievements() {
      setIsLoading(true);
      setError('');

      try {
        const result = await getStudentAchievements(token, studentId);

        if (!cancelled) {
          setCategories(result.categories);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadAchievements();

    return () => {
      cancelled = true;
    };
  }, [token, studentId]);

  return (
    <div className="dashboard-page">
      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">
              {t('achievements.staff.eyebrow')}
            </span>
            <h2>{t('achievements.staff.title')}</h2>
          </div>
          <p>{t('achievements.staff.description')}</p>
        </div>

        <div className="dashboard-panel">
          <div className="grades-picker">
            <div className="announcement-field">
              <label htmlFor="achievements-group">{t('grades.group')}</label>
              <select
                id="achievements-group"
                className="announcement-input"
                value={groupId}
                onChange={(event) => handleGroupChange(event.target.value)}
              >
                <option value="">{t('grades.selectGroup')}</option>
                {groups.map((group) => (
                  <option key={group.id} value={group.id}>
                    {group.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="announcement-field">
              <label htmlFor="achievements-student">
                {t('common.roles.student')}
              </label>
              <select
                id="achievements-student"
                className="announcement-input"
                value={studentId}
                onChange={(event) => setStudentId(event.target.value)}
                disabled={!groupId}
              >
                <option value="">{t('grades.selectStudent')}</option>
                {students.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.full_name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {groupId && students.length === 0 && (
            <p className="manager-empty-state">
              {t('grades.noStudents')}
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

      {studentId && (
        <section className="dashboard-section">
          {isLoading ? (
            <p className="manager-empty-state">
              {t('achievements.student.loading')}
            </p>
          ) : (
            <AchievementsGrid categories={categories} />
          )}
        </section>
      )}
    </div>
  );
}

export default StaffAchievements;
