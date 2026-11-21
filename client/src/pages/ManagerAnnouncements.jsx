import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import {
  getAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  deleteAllAnnouncements,
} from '../api/announcementsApi';
import { formatDateTime } from '../i18n/format';

const AUDIENCE_KEYS = ['all', 'student', 'teacher', 'manager'];
const FILTER_KEYS = ['all', 'student', 'teacher', 'manager'];

function ManagerAnnouncements() {
  const { token } = useSelector((state) => state.auth);
  const { t } = useTranslation();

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
      setError(err.message || t('announcements.loadError'));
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
      setError(t('manager.editor.bothRequired'));
      return;
    }

    setIsSaving(true);

    try {
      if (editingId !== null) {
        await updateAnnouncement(token, editingId, announcement);
        setMessage(t('manager.editor.updated'));
      } else {
        await createAnnouncement(token, announcement);
        setMessage(t('manager.editor.published'));
      }

      resetForm();
      await loadAnnouncements();
    } catch (err) {
      setError(err.message || t('manager.editor.saveError'));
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
    if (!window.confirm(t('courses.deleteConfirm', { title: announcement.title }))) return;

    setError('');
    setMessage('');

    try {
      await deleteAnnouncement(token, announcement.id);

      setAnnouncements((current) =>
        current.filter((item) => item.id !== announcement.id)
      );

      if (editingId === announcement.id) resetForm();

      setMessage(t('manager.list.deleted'));
    } catch (err) {
      setError(err.message || t('manager.list.deleteError'));
    }
  }

  async function handleDeleteAll() {
    if (announcements.length === 0) return;

    const confirmed = window.confirm(
      t('manager.list.deleteAllConfirm', { count: announcements.length })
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

      setMessage(t('manager.list.allDeleted'));
    } catch (err) {
      setError(err.message || t('manager.list.deleteAllError'));
    } finally {
      setIsDeletingAll(false);
    }
  }

  const filteredAnnouncements = announcements.filter((announcement) => {
    if (selectedFilter === 'all') return true;

    return announcement.target_role === selectedFilter;
  });

  function formatDate(date) {
    if (!date) return t('announcements.dateUnavailable');

    return formatDateTime(date) || t('announcements.dateUnavailable');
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
            <span className="section-eyebrow">
              {t('manager.editor.eyebrow')}
            </span>
            <h2>
              {editingId !== null
                ? t('manager.editor.edit')
                : t('manager.editor.create')}
            </h2>
            <p>{t('manager.editor.description')}</p>
          </div>

          <span className="announcement-editor-mark" aria-hidden="true">✎</span>
        </div>

        <div className="announcement-editor-grid">
          <form className="announcement-form" onSubmit={handleSubmit}>
            <div className="announcement-form-topline">
              <span>
                {editingId !== null
                  ? t('manager.editor.editingMode')
                  : t('manager.editor.newMessage')}
              </span>
              <span className="announcement-required-note">
                {t('manager.editor.required')}
              </span>
            </div>

            <div className="announcement-field">
              <label htmlFor="announcement-title">
                {t('manager.editor.titleLabel')} <span>*</span>
              </label>

              <input
                id="announcement-title"
                className="announcement-input"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={200}
                placeholder={t('manager.editor.titlePlaceholder')}
                required
              />

              <div className="announcement-field-footer">
                <span>{t('manager.editor.titleHint')}</span>
                <span>{title.length}/200</span>
              </div>
            </div>

            <div className="announcement-field">
              <label htmlFor="announcement-content">
                {t('manager.editor.messageLabel')} <span>*</span>
              </label>

              <textarea
                id="announcement-content"
                className="announcement-textarea"
                value={content}
                onChange={(event) => setContent(event.target.value)}
                rows={8}
                placeholder={t('manager.editor.messagePlaceholder')}
                required
              />

              <div className="announcement-field-footer">
                <span>{t('manager.editor.messageHint')}</span>
                <span>
                  {t('manager.editor.characters', { count: content.length })}
                </span>
              </div>
            </div>

            <fieldset className="announcement-audience-field">
              <legend>{t('manager.editor.audienceQuestion')}</legend>

              <div className="announcement-audience-options">
                {AUDIENCE_KEYS.map((value) => (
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
                      <strong>
                        {t(`announcements.audiences.${value}`)}
                      </strong>
                      <span>
                        {t(`announcements.audienceDescriptions.${value}`)}
                      </span>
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
                  ? t('courses.saving')
                  : editingId !== null
                    ? t('manager.editor.saveChanges')
                    : t('manager.editor.publish')}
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
                  {t('common.cancel')}
                </button>
              )}
            </div>
          </form>

          <aside className="announcement-preview">
            <div className="announcement-preview-top">
              <span className="announcement-preview-label">
                <span className="announcement-preview-dot" />
                {t('manager.editor.preview')}
              </span>

              <span className="announcement-preview-caption">
                {t('manager.editor.previewCaption')}
              </span>
            </div>

            <article className="announcement-preview-card">
              <div className="announcement-preview-accent" />

              <div className="announcement-preview-body">
                <div className="announcement-preview-meta">
                  <span className={`announcement-audience-badge audience-${targetRole}`}>
                    {t(`announcements.audiences.${targetRole}`)}
                  </span>

                  <span className="announcement-preview-date">
                    {t('manager.editor.previewDate')}
                  </span>
                </div>

                <h3>
                  {title.trim() || t('manager.editor.previewTitlePlaceholder')}
                </h3>

                <p className={content.trim() ? '' : 'announcement-preview-placeholder'}>
                  {content.trim() ||
                    t('manager.editor.previewContentPlaceholder')}
                </p>

                <div className="announcement-preview-footer">
                  <span className="announcement-preview-brand">U</span>
                  <span>{t('manager.editor.previewBrand')}</span>
                </div>
              </div>
            </article>

            <div className="announcement-preview-tip">
              <span aria-hidden="true">ⓘ</span>
              <p>{t('manager.editor.previewTip')}</p>
            </div>
          </aside>
        </div>
      </section>

      <section className="announcement-list-section">
        <div className="announcement-list-heading">
          <div>
            <span className="section-eyebrow">
              {t('manager.list.eyebrow')}
            </span>
            <h2>{t('manager.list.title')}</h2>
            <p>{t('manager.list.description')}</p>
          </div>

          <button
            className="announcement-refresh-button"
            type="button"
            onClick={loadAnnouncements}
            disabled={isLoading}
          >
            {isLoading
              ? t('announcements.refreshing')
              : `↻ ${t('announcements.refresh')}`}
          </button>
        </div>

        <div className="announcement-manager-controls">
          <div className="announcement-filter-section">
            <h3>{t('manager.list.filter')}</h3>

            <div
              className="announcement-filters"
              role="group"
              aria-label={t('manager.list.filter')}
            >
              {FILTER_KEYS.map((value) => (
                <button
                  key={value}
                  type="button"
                  className={`announcement-filter-button ${
                    selectedFilter === value ? 'active' : ''
                  }`}
                  onClick={() => setSelectedFilter(value)}
                  aria-pressed={selectedFilter === value}
                >
                  {t(`manager.list.filters.${value}`)}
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
            {isDeletingAll
              ? t('manager.list.deleting')
              : t('manager.list.deleteAll')}
          </button>
        </div>

        <p className="announcement-filter-count">
          {t('manager.list.showingCount', {
            shown: filteredAnnouncements.length,
            total: announcements.length,
          })}
        </p>

        {isLoading ? (
          <div className="announcement-list-empty">
            {t('announcements.loading')}
          </div>
        ) : filteredAnnouncements.length === 0 ? (
          <div className="announcement-list-empty">
            <span className="announcement-empty-icon">▤</span>
            <h3>
              {announcements.length === 0
                ? t('announcements.empty')
                : t('manager.list.noMatching')}
            </h3>
            <p>
              {announcements.length === 0
                ? t('manager.list.createFirst')
                : t('manager.list.noMatchingText')}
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
                    <span
                      className={`announcement-audience-badge audience-${announcement.target_role}`}
                    >
                      {t(`announcements.audiences.${announcement.target_role}`, {
                        defaultValue: announcement.target_role,
                      })}
                    </span>

                    <span>{formatDate(announcement.created_at)}</span>
                  </div>

                  <h3>{announcement.title}</h3>

                  <p className="announcement-published-content">
                    {announcement.content}
                  </p>

                  <div className="announcement-published-author">
                    {t('announcements.publishedBy', {
                      name:
                        announcement.created_by_name ||
                        t('announcements.administration'),
                    })}
                  </div>
                </div>

                <div className="announcement-published-actions">
                  <button
                    className="announcement-edit-button"
                    type="button"
                    onClick={() => startEditing(announcement)}
                  >
                    {t('common.edit')}
                  </button>

                  <button
                    className="announcement-delete-button"
                    type="button"
                    onClick={() => handleDelete(announcement)}
                  >
                    {t('common.delete')}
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
