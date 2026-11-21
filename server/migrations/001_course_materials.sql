CREATE TABLE IF NOT EXISTS public.course_materials (
    id SERIAL PRIMARY KEY,
    group_id INTEGER NOT NULL REFERENCES public.groups(id) ON DELETE CASCADE,
    subject VARCHAR(100) NOT NULL,
    created_by INTEGER NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    material_type VARCHAR(20) NOT NULL DEFAULT 'link',
    url TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT course_materials_type_check CHECK (material_type IN ('link', 'document', 'video', 'presentation', 'other'))
);

CREATE INDEX IF NOT EXISTS course_materials_group_subject_idx ON public.course_materials (group_id, subject);
