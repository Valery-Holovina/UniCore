import { useTranslation } from 'react-i18next';
import { formatDate } from '../i18n/format';

const PERIODS = ['all', 'year', 'month'];

function GradesTable({
  grades,
  average,
  total,
  period,
  onPeriodChange,
  isLoading,
}) {
  const { t } = useTranslation();

  return (
    <div className="manager-table-panel">
      <div className="grades-toolbar">
        <div className="grades-average">
          <span>{t('grades.averageGrade')}</span>
          <strong>
            {isLoading || average === null ? '—' : average.toFixed(2)}
          </strong>
          <small>
            {isLoading
              ? t('common.loading')
              : t('grades.gradeCount', { count: total })}
          </small>
        </div>

        <select
          className="announcement-input grades-select"
          value={period}
          onChange={(event) => onPeriodChange(event.target.value)}
          aria-label={t('grades.period')}
        >
          {PERIODS.map((value) => (
            <option key={value} value={value}>
              {t(`grades.periods.${value}`)}
            </option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <p className="manager-empty-state">{t('grades.loadingGrades')}</p>
      ) : grades.length === 0 ? (
        <p className="manager-empty-state">{t('grades.noGrades')}</p>
      ) : (
        <div className="manager-table-scroll">
          <table className="manager-users-table">
            <thead>
              <tr>
                <th>{t('grades.columns.subject')}</th>
                <th>{t('grades.columns.teacher')}</th>
                <th>{t('grades.columns.lessonDate')}</th>
                <th>{t('grades.columns.grade')}</th>
              </tr>
            </thead>

            <tbody>
              {grades.map((grade) => (
                <tr key={grade.id}>
                  <td>
                    <strong>{grade.subject}</strong>
                  </td>
                  <td>{grade.teacher_name || '—'}</td>
                  <td>
                    {formatDate(grade.lesson_date, {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </td>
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
