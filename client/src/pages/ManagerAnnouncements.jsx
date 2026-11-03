
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import {
  getAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  deleteAllAnnouncements,
} from '../api/announcementsApi';

const audiences = {
  all: { label: 'Everyone', description: 'All university users' },
  student: { label: 'Students', description: 'Student accounts only' },
  teacher: { label: 'Teachers', description: 'Teaching staff only' },
  manager: { label: 'Managers', description: 'Administration only' },
};

const filters = [
  { value: 'all', label: 'All announcements' },
  { value: 'student', label: 'Students' },
  { value: 'teacher', label: 'Teachers' },
  { value: 'manager', label: 'Managers' },
];

function ManagerAnnouncements() {
  const { token } = useSelector((state) => state.auth);

  const [announcements, setAnnouncements] = useState([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [targetRole, setTargetRole] = useState('all');
  const [editingId, setEditingId] = useState(null);
  const [selectedFilter, setSelectedFilter] = useState('all');

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeletingAll, setIsDeletingAll] = useState(false);

  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function loadAnnouncements() {
    setIsLoading(true);
    setError('');

    try {
      const data = await getAnnouncements(token);
      setAnnouncements(data);
    } catch (err) {
      setError(err.message || 'Could not load announcements.');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    if (token) loadAnnouncements();
  }, [token]);

  function resetForm() {
    setTitle('');
    setContent('');
    setTargetRole('all');
    setEditingId(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setMessage('');

    const announcement = {
      title: title.trim(),
      content: content.trim(),
      target_role: targetRole,
    };

    if (!announcement.title || !announcement.content) {
      setError('Please enter both a title and a message.');
      return;
    }

    setIsSaving(true);

    try {
      if (editingId !== null) {
        await updateAnnouncement(token, editingId, announcement);
        setMessage('Your announcement has been updated.');
      } else {
        await createAnnouncement(token, announcement);
        setMessage('Your announcement has been published.');
      }

      resetForm();
      await loadAnnouncements();
    } catch (err) {
      setError(err.message || 'Could not save the announcement.');
    } finally {
      setIsSaving(false);
    }
  }

  function startEditing(announcement) {
    setEditingId(announcement.id);
    setTitle(announcement.title);
    setContent(announcement.content);
    setTargetRole(announcement.target_role);
    setError('');
    setMessage('');
  }

  async function handleDelete(announcement) {
    if (!window.confirm(`Delete "${announcement.title}"?`)) return;

    setError('');
    setMessage('');

    try {
      await deleteAnnouncement(token, announcement.id);

      setAnnouncements((current) =>
        current.filter((item) => item.id !== announcement.id)
      );

      if (editingId === announcement.id) resetForm();

      setMessage('Announcement deleted successfully.');
    } catch (err) {
      setError(err.message || 'Could not delete the announcement.');
    }
  }

  async function handleDeleteAll() {
    if (announcements.length === 0) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete all ${announcements.length} announcements? This action cannot be undone.`
    );

    if (!confirmed) return;

    setError('');
    setMessage('');
    setIsDeletingAll(true);

    try {
      await deleteAllAnnouncements(token);

      setAnnouncements([]);
      resetForm();
      setSelectedFilter('all');

      setMessage('All announcements have been deleted successfully.');
    } catch (err) {
      setError(err.message || 'Could not delete all announcements.');
    } finally {
      setIsDeletingAll(false);
    }
  }

  const filteredAnnouncements = announcements.filter((announcement) => {
  if (selectedFilter === 'all') return true;

  return announcement.target_role === selectedFilter;
});

  function formatDate(date) {
    if (!date) return 'Date unavailable';

    const parsedDate = new Date(date);

    return Number.isNaN(parsedDate.getTime())
      ? 'Date unavailable'
      : parsedDate.toLocaleString();
  }

  return (
    <div className="announcement-manager">

      {error && (
        <p className="announcement-feedback announcement-feedback-error" role="alert">
          {error}
        </p>
      )}

      {message && (
        <p className="announcement-feedback announcement-feedback-success" role="status">
          {message}
        </p>
      )}

      <section className="announcement-editor-section">
        <div className="announcement-section-heading">
          <div>
            <span className="section-eyebrow">COMMUNICATION CENTRE</span>
            <h2>
              {editingId !== null ? 'Edit announcement' : 'Create an announcement'}
            </h2>
            <p>
              Share important news and updates with your university community.
            </p>
          </div>

          <span className="announcement-editor-mark" aria-hidden="true">✎</span>
        </div>

        <div className="announcement-editor-grid">
          <form className="announcement-form" onSubmit={handleSubmit}>
            <div className="announcement-form-topline">
              <span>{editingId !== null ? 'EDITING MODE' : 'NEW MESSAGE'}</span>
              <span className="announcement-required-note">* Required</span>
            </div>

            <div className="announcement-field">
              <label htmlFor="announcement-title">
                Announcement title <span>*</span>
              </label>

              <input
                id="announcement-title"
                className="announcement-input"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={200}
                placeholder="e.g. Important examination update"
                required
              />

              <div className="announcement-field-footer">
                <span>Choose a clear, descriptive title.</span>
                <span>{title.length}/200</span>
              </div>
            </div>

            <div className="announcement-field">
              <label htmlFor="announcement-content">
                Message <span>*</span>
              </label>

              <textarea
                id="announcement-content"
                className="announcement-textarea"
                value={content}
                onChange={(event) => setContent(event.target.value)}
                rows={8}
                placeholder="Write your announcement here. Include the important details and any actions people need to take."
                required
              />

              <div className="announcement-field-footer">
                <span>Keep the message clear and easy to understand.</span>
                <span>{content.length} characters</span>
              </div>
            </div>

            <fieldset className="announcement-audience-field">
              <legend>Who should receive this?</legend>

              <div className="announcement-audience-options">
                {Object.entries(audiences).map(([value, audience]) => (
                  <label
                    className={`announcement-audience-option ${
                      targetRole === value ? 'selected' : ''
                    }`}
                    key={value}
                  >
                    <input
                      type="radio"
                      name="announcement-audience"
                      value={value}
                      checked={targetRole === value}
                      onChange={() => setTargetRole(value)}
                    />

                    <span className="announcement-audience-radio" aria-hidden="true">
                      {targetRole === value ? '✓' : ''}
                    </span>

                    <span className="announcement-audience-copy">
                      <strong>{audience.label}</strong>
                      <span>{audience.description}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="announcement-form-actions">
              <button
                className="announcement-publish-button"
                type="submit"
                disabled={isSaving}
              >
                {isSaving
                  ? 'Saving…'
                  : editingId !== null
                    ? 'Save changes →'
                    : 'Publish announcement →'}
              </button>

              {editingId !== null && (
                <button
                  className="announcement-cancel-button"
                  type="button"
                  onClick={() => {
                    resetForm();
                    setError('');
                    setMessage('');
                  }}
                  disabled={isSaving}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <aside className="announcement-preview">
            <div className="announcement-preview-top">
              <span className="announcement-preview-label">
                <span className="announcement-preview-dot" />
                LIVE PREVIEW
              </span>

              <span className="announcement-preview-caption">
                How it will look
              </span>
            </div>

            <article className="announcement-preview-card">
              <div className="announcement-preview-accent" />

              <div className="announcement-preview-body">
                <div className="announcement-preview-meta">
                  <span className={`announcement-audience-badge audience-${targetRole}`}>
                    {audiences[targetRole]?.label || 'Everyone'}
                  </span>

                  <span className="announcement-preview-date">Just now</span>
                </div>

                <h3>{title.trim() || 'Your announcement title'}</h3>

                <p className={content.trim() ? '' : 'announcement-preview-placeholder'}>
                  {content.trim() ||
                    'Your message will appear here as you type. Use this preview to check the wording before publishing.'}
                </p>

                <div className="announcement-preview-footer">
                  <span className="announcement-preview-brand">U</span>
                  <span>UniCore University</span>
                </div>
              </div>
            </article>

            <div className="announcement-preview-tip">
              <span aria-hidden="true">ⓘ</span>
              <p>
                Your announcement will be visible to the audience you select.
                Check the title and message before publishing.
              </p>
            </div>
          </aside>
        </div>
      </section>

      <section className="announcement-list-section">
        <div className="announcement-list-heading">
          <div>
            <span className="section-eyebrow">YOUR COMMUNICATIONS</span>
            <h2>Published announcements</h2>
            <p>
              Review, edit, or remove previously published messages.
            </p>
          </div>

          <button
            className="announcement-refresh-button"
            type="button"
            onClick={loadAnnouncements}
            disabled={isLoading}
          >
            {isLoading ? 'Refreshing…' : '↻ Refresh'}
          </button>
        </div>

        {/* MANAGER FILTERS */}
        <div className="announcement-manager-controls">
          <div className="announcement-filter-section">
            <h3>Filter announcements</h3>

            <div className="announcement-filters" role="group" aria-label="Filter announcements">
              {filters.map((filter) => (
                <button
                  key={filter.value}
                  type="button"
                  className={`announcement-filter-button ${
                    selectedFilter === filter.value ? 'active' : ''
                  }`}
                  onClick={() => setSelectedFilter(filter.value)}
                  aria-pressed={selectedFilter === filter.value}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          <button
            className="announcement-delete-all-button"
            type="button"
            onClick={handleDeleteAll}
            disabled={announcements.length === 0 || isDeletingAll || isLoading}
          >
            {isDeletingAll ? 'Deleting…' : 'Delete all announcements'}
          </button>
        </div>

        <p className="announcement-filter-count">
          Showing {filteredAnnouncements.length} of {announcements.length} announcements
        </p>

        {isLoading ? (
          <div className="announcement-list-empty">
            Loading announcements…
          </div>
        ) : filteredAnnouncements.length === 0 ? (
          <div className="announcement-list-empty">
            <span className="announcement-empty-icon">▤</span>
            <h3>
              {announcements.length === 0
                ? 'No announcements yet'
                : 'No matching announcements'}
            </h3>
            <p>
              {announcements.length === 0
                ? 'Create your first announcement using the editor above.'
                : 'There are no announcements for this audience.'}
            </p>
          </div>
        ) : (
          <div className="announcement-published-list">
            {filteredAnnouncements.map((announcement) => (
              <article
                className="announcement-published-card"
                key={announcement.id}
              >
                <div className="announcement-published-main">
                  <div className="announcement-published-meta">
                    <span className={`announcement-audience-badge audience-${announcement.target_role}`}>
                      {audiences[announcement.target_role]?.label ||
                        announcement.target_role}
                    </span>

                    <span>{formatDate(announcement.created_at)}</span>
                  </div>

                  <h3>{announcement.title}</h3>

                  <p className="announcement-published-content">
                    {announcement.content}
                  </p>

                  <div className="announcement-published-author">
                    Published by {announcement.created_by_name || 'University administration'}
                  </div>
                </div>

                <div className="announcement-published-actions">
                  <button
                    className="announcement-edit-button"
                    type="button"
                    onClick={() => startEditing(announcement)}
                  >
                    Edit
                  </button>

                  <button
                    className="announcement-delete-button"
                    type="button"
                    onClick={() => handleDelete(announcement)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default ManagerAnnouncements;

