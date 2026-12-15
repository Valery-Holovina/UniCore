import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import {
  getCourses,
  getCourseMaterials,
  createMaterial,
  updateMaterial,
  deleteMaterial,
} from '../api/coursesApi';
import { formatDate } from '../i18n/format';

const materialTypes = ['link', 'document', 'video', 'presentation', 'other'];

const emptyForm = {
  title: '',
  description: '',
  materialType: 'link',
  url: '',
};

function Courses() {
  const { user, token } = useSelector((state) => state.auth);
  const { t } = useTranslation();
  const isTeacher = user?.role === 'teacher';
  const isManager = user?.role === 'manager';

  const [courses, setCourses] = useState([]);
  const [selectedKey, setSelectedKey] = useState(null);
  const [groupFilter, setGroupFilter] = useState('');
  const [materials, setMaterials] = useState([]);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const [isLoadingCourses, setIsLoadingCourses] = useState(true);
  const [isLoadingMaterials, setIsLoadingMaterials] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [coursesError, setCoursesError] = useState('');
  const [materialsError, setMaterialsError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [feedbackType, setFeedbackType] = useState('success');

  useEffect(() => {
    if (!token) return;

    async function loadCourses() {
      setIsLoadingCourses(true);
      setCoursesError('');

      try {
        const data = await getCourses(token);
        setCourses(data);
      } catch (err) {
        setCoursesError(err.message || t('courses.loadCoursesError'));
      } finally {
        setIsLoadingCourses(false);
      }
    }

    loadCourses();
  }, [token, t]);

  const courseKey = (course) => `${course.group_id}:${course.subject}`;

  const selectedCourse =
    courses.find((course) => courseKey(course) === selectedKey) ||
    (courses.length > 0 ? courses[0] : null);

  const selectedGroupId = selectedCourse ? selectedCourse.group_id : null;
  const selectedSubject = selectedCourse ? selectedCourse.subject : null;

  useEffect(() => {
    if (!token || selectedGroupId === null || !selectedSubject) return;

    async function loadMaterials() {
      setIsLoadingMaterials(true);
      setMaterialsError('');

      try {
        const data = await getCourseMaterials(token, {
          groupId: selectedGroupId,
          subject: selectedSubject,
        });
        setMaterials(data);
      } catch (err) {
        setMaterialsError(err.message || t('courses.loadMaterialsError'));
      } finally {
        setIsLoadingMaterials(false);
      }
    }

    loadMaterials();
  }, [token, selectedGroupId, selectedSubject, t]);

  const visibleCourses = groupFilter
    ? courses.filter((course) => course.group_id === Number(groupFilter))
    : courses;

  const groups = [
    ...new Map(
      courses.map((course) => [course.group_id, course.group_name])
    ).entries(),
  ].map(([id, name]) => ({ id, name }));

  const studentWithoutGroup =
    user?.role === 'student' && !isLoadingCourses && courses.length === 0;

  function handleSelectCourse(course) {
    setSelectedKey(courseKey(course));
    setFormOpen(false);
    setEditingId(null);
    setForm(emptyForm);
    setFeedback('');
  }

  function showFeedback(message, type = 'success') {
    setFeedback(message);
    setFeedbackType(type);
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setFormOpen(false);
  }

  function handleFormChange(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!selectedCourse) return;

    setIsSaving(true);
    setFeedback('');

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      materialType: form.materialType,
      url: form.url.trim(),
    };

    try {
      if (editingId !== null) {
        await updateMaterial(token, editingId, payload);
        showFeedback(t('courses.materialUpdated'));
      } else {
        await createMaterial(token, {
          ...payload,
          groupId: selectedCourse.group_id,
          subject: selectedCourse.subject,
        });
        showFeedback(t('courses.materialAdded'));
      }

      resetForm();

      const data = await getCourseMaterials(token, {
        groupId: selectedCourse.group_id,
        subject: selectedCourse.subject,
      });
      setMaterials(data);
      setCourses(await getCourses(token));
    } catch (err) {
      showFeedback(err.message || t('courses.saveError'), 'error');
    } finally {
      setIsSaving(false);
    }
  }

  function startEditing(material) {
    setEditingId(material.id);
    setForm({
      title: material.title,
      description: material.description || '',
      materialType: material.material_type,
      url: material.url,
    });
    setFormOpen(true);
    setFeedback('');
  }

  async function handleDelete(material) {
    const confirmed = window.confirm(
      t('courses.deleteConfirm', { title: material.title })
    );

    if (!confirmed) return;

    setFeedback('');

    try {
      await deleteMaterial(token, material.id);
      showFeedback(t('courses.materialDeleted'));

      if (editingId === material.id) resetForm();

      const data = await getCourseMaterials(token, {
        groupId: selectedCourse.group_id,
        subject: selectedCourse.subject,
      });
      setMaterials(data);
      setCourses(await getCourses(token));
    } catch (err) {
      showFeedback(err.message || t('courses.deleteError'), 'error');
    }
  }

  function materialDate(date) {
    if (!date) return t('courses.dateUnavailable');

    return formatDate(date) || t('courses.dateUnavailable');
  }

  function canManage(material) {
    return (
      isManager || (isTeacher && material.created_by === user.id)
    );
  }

  return (
    <div className="courses-page">
      <div className="courses-header">
        <div>
          <span className="courses-eyebrow">{t('courses.eyebrow')}</span>
          <h1>{t('courses.pageTitle')}</h1>
          <p>{t('courses.pageDescription')}</p>
        </div>
      </div>

      {feedback && (
        <p
          className={`courses-feedback courses-feedback-${feedbackType}`}
          role={feedbackType === 'error' ? 'alert' : 'status'}
        >
          {feedback}
        </p>
      )}

      {isManager && groups.length > 0 && (
        <div className="courses-filter-row">
          <label className="courses-filter-label" htmlFor="courses-group-filter">
            {t('courses.groupFilter')}
          </label>

          <select
            id="courses-group-filter"
            className="courses-group-select"
            value={groupFilter}
            onChange={(event) => setGroupFilter(event.target.value)}
          >
            <option value="">{t('courses.allGroups')}</option>
            {groups.map((group) => (
              <option key={group.id} value={group.id}>
                {group.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {coursesError && (
        <p
          className="courses-feedback courses-feedback-error"
          role="alert"
        >
          {coursesError}
        </p>
      )}

      <section className="courses-cards-section">
        <div className="courses-section-heading">
          <h2>{t('courses.courses')}</h2>
          <span>{t('courses.total', { count: visibleCourses.length })}</span>
        </div>

        {isLoadingCourses ? (
          <div className="courses-state">{t('courses.loadingCourses')}</div>
        ) : studentWithoutGroup ? (
          <div className="courses-empty">
            <h3>{t('courses.noGroupTitle')}</h3>
            <p>{t('courses.noGroupText')}</p>
          </div>
        ) : visibleCourses.length === 0 ? (
          <div className="courses-empty">
            <h3>{t('courses.noCoursesTitle')}</h3>
            <p>{t('courses.noCoursesText')}</p>
          </div>
        ) : (
          <div className="courses-cards">
            {visibleCourses.map((course) => (
              <button
                type="button"
                key={`${course.group_id}-${course.subject}`}
                className={`courses-card ${
                  selectedCourse &&
                  selectedCourse.group_id === course.group_id &&
                  selectedCourse.subject === course.subject
                    ? 'active'
                    : ''
                }`}
                onClick={() => handleSelectCourse(course)}
                aria-pressed={
                  selectedCourse &&
                  selectedCourse.group_id === course.group_id &&
                  selectedCourse.subject === course.subject
                }
              >
                <strong className="courses-card-subject">
                  {course.subject}
                </strong>
                <span className="courses-card-group">{course.group_name}</span>
                <span className="courses-card-meta">
                  <span>{course.teacher_names}</span>
                  <span>
                    {t('courses.materialsCount', {
                      count: course.materials_count,
                    })}
                  </span>
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      {selectedCourse && (
        <section className="courses-materials-section">
          <div className="courses-section-heading">
            <div>
              <h2>
                {selectedCourse.subject} · {selectedCourse.group_name}
              </h2>
            </div>

            {isTeacher && (
              <button
                type="button"
                className="courses-add-button"
                onClick={() => {
                  setFormOpen((open) => !open);
                  setEditingId(null);
                  setForm(emptyForm);
                }}
              >
                {formOpen
                  ? t('courses.closeForm')
                  : t('courses.addMaterial')}
              </button>
            )}
          </div>

          {materialsError && (
            <p
              className="courses-feedback courses-feedback-error"
              role="alert"
            >
              {materialsError}
            </p>
          )}

          {isTeacher && formOpen && (
            <form className="courses-form" onSubmit={handleSubmit}>
              <div className="courses-form-topline">
                <span>
                  {editingId !== null
                    ? t('courses.editMaterial')
                    : t('courses.newMaterial')}
                </span>
              </div>

              <div className="courses-field">
                <label htmlFor="courses-title">{t('courses.title')}</label>
                <input
                  id="courses-title"
                  className="courses-input"
                  value={form.title}
                  onChange={(event) =>
                    handleFormChange('title', event.target.value)
                  }
                  maxLength={200}
                  placeholder={t('courses.titlePlaceholder')}
                  required
                />
              </div>

              <div className="courses-field">
                <label htmlFor="courses-description">
                  {t('courses.description')}
                </label>
                <textarea
                  id="courses-description"
                  className="courses-textarea"
                  value={form.description}
                  onChange={(event) =>
                    handleFormChange('description', event.target.value)
                  }
                  rows={3}
                  placeholder={t('courses.descriptionPlaceholder')}
                />
              </div>

              <div className="courses-field-row">
                <div className="courses-field">
                  <label htmlFor="courses-type">{t('courses.type')}</label>
                  <select
                    id="courses-type"
                    className="courses-select"
                    value={form.materialType}
                    onChange={(event) =>
                      handleFormChange('materialType', event.target.value)
                    }
                  >
                    {materialTypes.map((type) => (
                      <option key={type} value={type}>
                        {t(`courses.types.${type}`)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="courses-field">
                <label htmlFor="courses-url">{t('courses.url')}</label>
                <input
                  id="courses-url"
                  className="courses-input"
                  value={form.url}
                  onChange={(event) => handleFormChange('url', event.target.value)}
                  placeholder={t('courses.urlPlaceholder')}
                  required
                />
              </div>

              <div className="courses-form-actions">
                <button
                  type="submit"
                  className="courses-save-button"
                  disabled={isSaving}
                >
                  {isSaving
                    ? t('courses.saving')
                    : editingId !== null
                      ? t('courses.saveChanges')
                      : t('courses.addMaterial')}
                </button>

                {editingId !== null && (
                  <button
                    type="button"
                    className="courses-cancel-button"
                    onClick={resetForm}
                    disabled={isSaving}
                  >
                    {t('common.cancel')}
                  </button>
                )}
              </div>
            </form>
          )}

          {isLoadingMaterials ? (
            <div className="courses-state">{t('courses.loadingMaterials')}</div>
          ) : materials.length === 0 ? (
            <div className="courses-empty">
              <h3>{t('courses.noMaterialsTitle')}</h3>
              <p>{t('courses.noMaterialsText')}</p>
            </div>
          ) : (
            <div className="courses-materials-list">
              {materials.map((material) => (
                <article className="courses-material-card" key={material.id}>
                  <div className="courses-material-main">
                    <div className="courses-material-meta">
                      <span
                        className={`courses-type-badge type-${material.material_type}`}
                      >
                        {t(`courses.types.${material.material_type}`, {
                          defaultValue: material.material_type,
                        })}
                      </span>
                      <span>{materialDate(material.created_at)}</span>
                    </div>

                    <h3>{material.title}</h3>

                    {material.description && (
                      <p className="courses-material-description">
                        {material.description}
                      </p>
                    )}

                    <div className="courses-material-author">
                      {t('courses.addedBy', {
                        name:
                          material.created_by_name ||
                          t('courses.unknownAuthor'),
                      })}
                    </div>
                  </div>

                  <div className="courses-material-actions">
                    <a
                      className="courses-open-button"
                      href={material.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {t('common.open')}
                    </a>

                    {isTeacher && material.created_by === user.id && (
                      <button
                        type="button"
                        className="courses-edit-button"
                        onClick={() => startEditing(material)}
                      >
                        {t('common.edit')}
                      </button>
                    )}

                    {canManage(material) && (
                      <button
                        type="button"
                        className="courses-delete-button"
                        onClick={() => handleDelete(material)}
                      >
                        {t('common.delete')}
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export default Courses;
