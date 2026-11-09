import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import {
  getGradeGroups,
  getGroupStudents,
  getStudentGrades,
} from '../api/gradesApi';
import GradesTable from '../components/GradesTable';

function ManagerGrades() {
  const { token } = useSelector((state) => state.auth);

  const [groups, setGroups] = useState([]);
  const [students, setStudents] = useState([]);
  const [groupId, setGroupId] = useState('');
  const [studentId, setStudentId] = useState('');
  const [period, setPeriod] = useState('all');
  const [data, setData] = useState({ grades: [], average: null, total: 0 });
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

    async function loadGrades() {
      setIsLoading(true);
      setError('');

      try {
        const result = await getStudentGrades(token, studentId, period);

        if (!cancelled) {
          setData(result);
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

    loadGrades();

    return () => {
      cancelled = true;
    };
  }, [token, studentId, period]);

  return (
    <div className="dashboard-page">
      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">ACADEMIC PROGRESS</span>
            <h2>Student grades</h2>
          </div>
          <p>Pick a group and a student to review their grades.</p>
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
              <label htmlFor="grades-student">Student</label>
              <select
                id="grades-student"
                className="announcement-input"
                value={studentId}
                onChange={(event) => setStudentId(event.target.value)}
                disabled={!groupId}
              >
                <option value="">Select a student</option>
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
              There are no students in this group.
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
          <GradesTable
            grades={data.grades}
            average={data.average}
            total={data.total}
            period={period}
            onPeriodChange={setPeriod}
            isLoading={isLoading}
          />
        </section>
      )}
    </div>
  );
}

export default ManagerGrades;
