const periods = [
  { value: 'all', label: 'All time' },
  { value: 'year', label: 'Last year' },
  { value: 'month', label: 'Last month' },
];

function formatDate(value) {
  return new Date(value).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function GradesTable({
  grades,
  average,
  total,
  period,
  onPeriodChange,
  isLoading,
}) {
  return (
    <div className="manager-table-panel">
      <div className="grades-toolbar">
        <div className="grades-average">
          <span>Average grade</span>
          <strong>
            {isLoading || average === null ? '—' : average.toFixed(2)}
          </strong>
          <small>
            {isLoading ? 'Loading…' : `${total} ${total === 1 ? 'grade' : 'grades'}`}
          </small>
        </div>

        <select
          className="announcement-input grades-select"
          value={period}
          onChange={(event) => onPeriodChange(event.target.value)}
          aria-label="Period"
        >
          {periods.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <p className="manager-empty-state">Loading grades…</p>
      ) : grades.length === 0 ? (
        <p className="manager-empty-state">No grades for this period.</p>
      ) : (
        <div className="manager-table-scroll">
          <table className="manager-users-table">
            <thead>
              <tr>
                <th>Subject</th>
                <th>Teacher</th>
                <th>Lesson date</th>
                <th>Grade</th>
              </tr>
            </thead>

            <tbody>
              {grades.map((grade) => (
                <tr key={grade.id}>
                  <td>
                    <strong>{grade.subject}</strong>
                  </td>
                  <td>{grade.teacher_name || '—'}</td>
                  <td>{formatDate(grade.lesson_date)}</td>
                  <td>
                    <span className="grade-badge">{grade.value}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default GradesTable;
