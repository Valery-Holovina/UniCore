import { useState } from 'react';
import { useSelector } from 'react-redux';
import { createLesson } from '../api/lessonsApi';

function LessonForm({ groups, teachers, onCreated }) {
  const { token } = useSelector((state) => state.auth);

  const [groupId, setGroupId] = useState('');
  const [teacherId, setTeacherId] = useState('');
  const [subject, setSubject] = useState('');
  const [room, setRoom] = useState('');
  const [startsAt, setStartsAt] = useState('');
  const [endsAt, setEndsAt] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();

    setIsSaving(true);
    setError('');
    setMessage('');

    try {
      await createLesson(token, {
        group_id: groupId,
        teacher_id: teacherId,
        subject,
        room,
        starts_at: startsAt,
        ends_at: endsAt,
      });

      setSubject('');
      setRoom('');
      setStartsAt('');
      setEndsAt('');
      setMessage('Lesson added to the timetable.');

      onCreated();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="dashboard-panel">
      <div className="timetable-form-heading">
        <h3>Add a lesson</h3>
        <p>Pick a group and a teacher, then set the time.</p>
      </div>

      {groups.length === 0 && (
        <p className="announcement-feedback announcement-feedback-error">
          There are no groups yet. Add groups in the database first.
        </p>
      )}

      {error && (
        <p
          className="announcement-feedback announcement-feedback-error"
          role="alert"
        >
          {error}
        </p>
      )}

      {message && (
        <p
          className="announcement-feedback announcement-feedback-success"
          role="status"
        >
          {message}
        </p>
      )}

      <form className="timetable-form" onSubmit={handleSubmit}>
        <div className="announcement-field">
          <label htmlFor="lesson-group">Group <span>*</span></label>
          <select
            id="lesson-group"
            className="announcement-input"
            value={groupId}
            onChange={(event) => setGroupId(event.target.value)}
            required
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
          <label htmlFor="lesson-teacher">Teacher <span>*</span></label>
          <select
            id="lesson-teacher"
            className="announcement-input"
            value={teacherId}
            onChange={(event) => setTeacherId(event.target.value)}
            required
          >
            <option value="">Select a teacher</option>
            {teachers.map((teacher) => (
              <option key={teacher.id} value={teacher.id}>
                {teacher.full_name}
              </option>
            ))}
          </select>
        </div>

        <div className="announcement-field">
          <label htmlFor="lesson-subject">Subject <span>*</span></label>
          <input
            id="lesson-subject"
            className="announcement-input"
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
            maxLength={100}
            placeholder="e.g. Algorithms"
            required
          />
        </div>

        <div className="announcement-field">
          <label htmlFor="lesson-room">Room</label>
          <input
            id="lesson-room"
            className="announcement-input"
            value={room}
            onChange={(event) => setRoom(event.target.value)}
            maxLength={50}
            placeholder="e.g. B-204"
          />
        </div>

        <div className="announcement-field">
          <label htmlFor="lesson-start">Starts <span>*</span></label>
          <input
            id="lesson-start"
            className="announcement-input"
            type="datetime-local"
            value={startsAt}
            onChange={(event) => setStartsAt(event.target.value)}
            required
          />
        </div>

        <div className="announcement-field">
          <label htmlFor="lesson-end">Ends <span>*</span></label>
          <input
            id="lesson-end"
            className="announcement-input"
            type="datetime-local"
            value={endsAt}
            onChange={(event) => setEndsAt(event.target.value)}
            required
          />
        </div>

        <div className="timetable-form-actions">
          <button
            className="announcement-publish-button"
            type="submit"
            disabled={isSaving || groups.length === 0}
          >
            {isSaving ? 'Saving…' : 'Add lesson'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default LessonForm;