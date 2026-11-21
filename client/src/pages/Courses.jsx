import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import {
  getCourses,
  getCourseMaterials,
  createMaterial,
  updateMaterial,
  deleteMaterial,
} from '../api/coursesApi';

const materialTypes = [
  { value: 'link', label: 'Link' },
  { value: 'document', label: 'Document' },
  { value: 'video', label: 'Video' },
  { value: 'presentation', label: 'Presentation' },
  { value: 'other', label: 'Other' },
];

const emptyForm = {
  title: '',
  description: '',
  materialType: 'link',
  url: '',
};

function Courses() {
  const { user, token } = useSelector((state) => state.auth);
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
        setCoursesError(err.message || 'Could not load courses.');
      } finally {
        setIsLoadingCourses(false);
      }
    }

    loadCourses();
  }, [token]);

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
        setMaterialsError(err.message || 'Could not load materials.');
      } finally {
        setIsLoadingMaterials(false);
      }
    }

    loadMaterials();
  }, [token, selectedGroupId, selectedSubject]);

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
        showFeedback('Material updated successfully.');
      } else {
        await createMaterial(token, {
          ...payload,
          groupId: selectedCourse.group_id,
          subject: selectedCourse.subject,
        });
        showFeedback('Material added successfully.');
      }

      resetForm();

      const data = await getCourseMaterials(token, {
        groupId: selectedCourse.group_id,
        subject: selectedCourse.subject,
      });
      setMaterials(data);
      setCourses(await getCourses(token));
    } catch (err) {
      showFeedback(err.message || 'Could not save the material.', 'error');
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
    const confirmed = window.confirm(`Delete "${material.title}"?`);

    if (!confirmed) return;

    setFeedback('');

    try {
      await deleteMaterial(token, material.id);
      showFeedback('Material deleted successfully.');

      if (editingId === material.id) resetForm();

      const data = await getCourseMaterials(token, {
        groupId: selectedCourse.group_id,
        subject: selectedCourse.subject,
      });
      setMaterials(data);
      setCourses(await getCourses(token));
    } catch (err) {
      showFeedback(err.message || 'Could not delete the material.', 'error');
    }
  }

  function formatDate(date) {
    if (!date) return 'Date unavailable';

    const parsedDate = new Date(date);

    return Number.isNaN(parsedDate.getTime())
      ? 'Date unavailable'
      : parsedDate.toLocaleDateString();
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
          <span className="courses-eyebrow">LEARNING</span>
          <h1>Course materials</h1>
          <p>
            Links, documents and other resources shared by your teachers.
          </p>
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
            Group
          </label>

          <select
            id="courses-group-filter"
            className="courses-group-select"
            value={groupFilter}
            onChange={(event) => setGroupFilter(event.target.value)}
          >
            <option value="">All groups</option>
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
          <h2>Courses</h2>
          <span>{visibleCourses.length} total</span>
        </div>

        {isLoadingCourses ? (
          <div className="courses-state">Loading courses...</div>
        ) : studentWithoutGroup ? (
          <div className="courses-empty">
            <h3>Nothing to show yet</h3>
            <p>
              You are not assigned to a group yet. Please contact a manager.
            </p>
          </div>
        ) : visibleCourses.length === 0 ? (
          <div className="courses-empty">
            <h3>No courses yet</h3>
            <p>
              Courses appear here as soon as lessons are scheduled for your
              group.
            </p>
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
                    {course.materials_count}{' '}
                    {course.materials_count === 1
                      ? 'material'
                      : 'materials'}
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
                {formOpen ? 'Close form' : 'Add material'}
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
                <span>{editingId !== null ? 'EDIT MATERIAL' : 'NEW MATERIAL'}</span>
              </div>

              <div className="courses-field">
                <label htmlFor="courses-title">Title</label>
                <input
                  id="courses-title"
                  className="courses-input"
                  value={form.title}
                  onChange={(event) =>
                    handleFormChange('title', event.target.value)
                  }
                  maxLength={200}
                  placeholder="e.g. Chapter 3 slides"
                  required
                />
              </div>

              <div className="courses-field">
                <label htmlFor="courses-description">Description</label>
                <textarea
                  id="courses-description"
                  className="courses-textarea"
                  value={form.description}
                  onChange={(event) =>
                    handleFormChange('description', event.target.value)
                  }
                  rows={3}
                  placeholder="Optional short description"
                />
              </div>

              <div className="courses-field-row">
                <div className="courses-field">
                  <label htmlFor="courses-type">Type</label>
                  <select
                    id="courses-type"
                    className="courses-select"
                    value={form.materialType}
                    onChange={(event) =>
                      handleFormChange('materialType', event.target.value)
                    }
                  >
                    {materialTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="courses-field">
                <label htmlFor="courses-url">URL</label>
                <input
                  id="courses-url"
                  className="courses-input"
                  value={form.url}
                  onChange={(event) => handleFormChange('url', event.target.value)}
                  placeholder="https://"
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
                    ? 'Saving...'
                    : editingId !== null
                      ? 'Save changes'
                      : 'Add material'}
                </button>

                {editingId !== null && (
                  <button
                    type="button"
                    className="courses-cancel-button"
                    onClick={resetForm}
                    disabled={isSaving}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          )}

          {isLoadingMaterials ? (
            <div className="courses-state">Loading materials...</div>
          ) : materials.length === 0 ? (
            <div className="courses-empty">
              <h3>No materials yet</h3>
              <p>No materials have been added to this course yet.</p>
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
                        {material.material_type}
                      </span>
                      <span>{formatDate(material.created_at)}</span>
                    </div>

                    <h3>{material.title}</h3>

                    {material.description && (
                      <p className="courses-material-description">
                        {material.description}
                      </p>
                    )}

                    <div className="courses-material-author">
                      Added by {material.created_by_name || 'Unknown'}
                    </div>
                  </div>

                  <div className="courses-material-actions">
                    <a
                      className="courses-open-button"
                      href={material.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Open
                    </a>

                    {isTeacher && material.created_by === user.id && (
                      <button
                        type="button"
                        className="courses-edit-button"
                        onClick={() => startEditing(material)}
                      >
                        Edit
                      </button>
                    )}

                    {canManage(material) && (
                      <button
                        type="button"
                        className="courses-delete-button"
                        onClick={() => handleDelete(material)}
                      >
                        Delete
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
