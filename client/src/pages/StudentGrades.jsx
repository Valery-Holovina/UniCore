import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { getMyGrades } from '../api/gradesApi';
import GradesTable from '../components/GradesTable';

function StudentGrades() {
  const { token } = useSelector((state) => state.auth);

  const [period, setPeriod] = useState('all');
  const [data, setData] = useState({ grades: [], average: null, total: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) return;

    let cancelled = false;

    async function loadGrades() {
      setIsLoading(true);
      setError('');

      try {
        const result = await getMyGrades(token, period);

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
  }, [token, period]);

  return (
    <div className="dashboard-page">
      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">ACADEMIC PROGRESS</span>
            <h2>My grades</h2>
          </div>
          <p>Your grades and average for the selected period.</p>
        </div>

        {error && (
          <p
            className="announcement-feedback announcement-feedback-error"
            role="alert"
          >
            {error}
          </p>
        )}

        <GradesTable
          grades={data.grades}
          average={data.average}
          total={data.total}
          period={period}
          onPeriodChange={setPeriod}
          isLoading={isLoading}
        />
      </section>
    </div>
  );
}

export default StudentGrades;
