-- EtudiaLab seed data.
-- Idempotent: safe to run multiple times (fixed ids + ON CONFLICT DO NOTHING).
-- Covers: Moroccan academic levels, one subject, one curriculum, one complete
-- module (unit, lessons, resources, objective), one mastery assessment with
-- every supported question type, one targeted-practice cycle, one freebie.

-- ---------------------------------------------------------------------------
-- Academic system & Moroccan grade levels
-- ---------------------------------------------------------------------------
insert into public.academic_systems (id, code, name, country) values
  ('00000000-0000-0000-0000-000000000001', 'ma', 'Système marocain', 'Morocco')
on conflict (id) do nothing;

insert into public.grades (id, academic_system_id, code, name, name_ar, name_en, sort_order) values
  ('00000000-0000-0000-0000-000000000011', '00000000-0000-0000-0000-000000000001', '3eme-college', '3ème Collège', 'الثالثة إعدادي', '9th Grade', 10),
  ('00000000-0000-0000-0000-000000000012', '00000000-0000-0000-0000-000000000001', 'tronc-commun', 'Tronc Commun', 'الجذع المشترك', '10th Grade', 20),
  ('00000000-0000-0000-0000-000000000013', '00000000-0000-0000-0000-000000000001', '1ere-bac', '1ère Bac', 'الأولى بكالوريا', '11th Grade', 30),
  ('00000000-0000-0000-0000-000000000014', '00000000-0000-0000-0000-000000000001', '2eme-bac', '2ème Bac', 'الثانية بكالوريا', '12th Grade', 40)
on conflict (id) do nothing;

insert into public.branches (id, grade_id, code, name, sort_order) values
  ('00000000-0000-0000-0000-000000000021', '00000000-0000-0000-0000-000000000014', 'sciences-math', 'Sciences Mathématiques', 10),
  ('00000000-0000-0000-0000-000000000022', '00000000-0000-0000-0000-000000000014', 'sciences-experimentales', 'Sciences Expérimentales', 20),
  ('00000000-0000-0000-0000-000000000023', '00000000-0000-0000-0000-000000000013', 'sciences-math', 'Sciences Mathématiques', 10),
  ('00000000-0000-0000-0000-000000000024', '00000000-0000-0000-0000-000000000013', 'sciences-experimentales', 'Sciences Expérimentales', 20)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Subject
-- ---------------------------------------------------------------------------
insert into public.subjects (id, code, name, name_ar, name_en, icon, color) values
  ('00000000-0000-0000-0000-000000000031', 'math', 'Mathématiques', 'الرياضيات', 'Mathematics', 'sigma', '#6C5CFF')
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Curriculum -> Unit -> Module -> Lessons -> Resources -> Objective
-- ---------------------------------------------------------------------------
insert into public.curricula (id, subject_id, grade_id, branch_id, academic_system_id, title, description, status, version) values
  ('00000000-0000-0000-0000-000000000041', '00000000-0000-0000-0000-000000000031', '00000000-0000-0000-0000-000000000014',
   '00000000-0000-0000-0000-000000000021', '00000000-0000-0000-0000-000000000001',
   'Mathématiques — 2ème Bac Sciences Mathématiques',
   'Programme complet d''analyse et d''algèbre pour la 2ème année du Baccalauréat, filière Sciences Mathématiques.',
   'published', 1)
on conflict (id) do nothing;

insert into public.units (id, curriculum_id, title, description, sort_order, status) values
  ('00000000-0000-0000-0000-000000000051', '00000000-0000-0000-0000-000000000041',
   'Analyse — Limites et continuité', 'Étude des limites de fonctions et de la continuité.', 10, 'published')
on conflict (id) do nothing;

insert into public.modules (id, unit_id, title, slug, description, sort_order, is_required, mastery_threshold, estimated_minutes, status) values
  ('00000000-0000-0000-0000-000000000061', '00000000-0000-0000-0000-000000000051',
   'Limites de fonctions', 'limites-de-fonctions',
   'Comprendre et calculer la limite d''une fonction en un point ou à l''infini.',
   10, true, 0.80, 45, 'published')
on conflict (id) do nothing;

insert into public.lessons (id, module_id, title, sort_order, content_markdown, status) values
  ('00000000-0000-0000-0000-000000000071', '00000000-0000-0000-0000-000000000061',
   'Introduction aux limites', 10,
E'## Qu''est-ce qu''une limite ?\n\nLa limite d''une fonction f en un point a décrit le comportement de f(x) lorsque x se rapproche de a, sans nécessairement l''atteindre.\n\n### Définition intuitive\nOn écrit lim(x→a) f(x) = L si f(x) se rapproche d''une valeur L quand x se rapproche de a.\n\n### Méthode pour une fonction continue\n1. Si f est continue en a (polynôme, fonction usuelle définie en a), alors lim(x→a) f(x) = f(a).\n2. Sinon, factoriser, utiliser un taux d''accroissement, ou une limite usuelle (ex : lim(x→0) sin(x)/x = 1).\n\n### Exemple résolu\nlim(x→2) (2x + 3) = 2(2) + 3 = 7, car x ↦ 2x+3 est continue partout.',
   'published')
on conflict (id) do nothing;

insert into public.learning_resources (id, module_id, lesson_id, type, title, url, sort_order) values
  ('00000000-0000-0000-0000-000000000081', '00000000-0000-0000-0000-000000000061', '00000000-0000-0000-0000-000000000071',
   'worked_example', 'Exemple corrigé : limites usuelles', null, 10)
on conflict (id) do nothing;

insert into public.learning_objectives (id, subject_id, code, title, description) values
  ('00000000-0000-0000-0000-000000000091', '00000000-0000-0000-0000-000000000031', 'limits-basic',
   'Calculer une limite simple', 'Calculer la limite d''une fonction usuelle en un point ou à l''infini.')
on conflict (id) do nothing;

insert into public.module_objectives (module_id, objective_id, weight) values
  ('00000000-0000-0000-0000-000000000061', '00000000-0000-0000-0000-000000000091', 1)
on conflict do nothing;

-- ---------------------------------------------------------------------------
-- Mastery assessment — one of every supported question type
-- ---------------------------------------------------------------------------
insert into public.assessments (id, module_id, title, type, mastery_threshold, max_attempts, shuffle_questions, status) values
  ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-000000000061',
   'Évaluation — Limites de fonctions', 'mastery', 0.80, 5, true, 'published')
on conflict (id) do nothing;

insert into public.assessment_questions
  (id, assessment_id, objective_id, type, prompt, explanation, method_steps, reference_note, reference_lesson_id, sort_order, points, numeric_answer, numeric_tolerance, short_text_answer, requires_manual_review)
values
  ('00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-000000000091',
   'single_choice', 'Quelle est la limite de f(x) = 2x + 3 quand x tend vers 2 ?',
   'f est une fonction affine, donc continue sur R. On peut donc remplacer x par 2 directement.',
   E'1. Identifier que f est continue en 2 (fonction affine).\n2. Remplacer x par 2 : f(2) = 2(2) + 3.\n3. Calculer : 4 + 3 = 7.',
   'Voir "Introduction aux limites" — Exemple résolu', '00000000-0000-0000-0000-000000000071',
   10, 1, null, null, null, false),
  ('00000000-0000-0000-0000-0000000000b2', '00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-000000000091',
   'true_false', 'Si une fonction f est continue en a, alors lim(x→a) f(x) = f(a).',
   'C''est la définition même de la continuité en un point.',
   '1. Rappeler la définition de la continuité : f est continue en a si lim(x→a) f(x) existe et vaut f(a).',
   'Voir "Introduction aux limites" — Méthode', '00000000-0000-0000-0000-000000000071',
   20, 1, null, null, null, false),
  ('00000000-0000-0000-0000-0000000000b3', '00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-000000000091',
   'multiple_choice', 'Parmi les propositions suivantes, lesquelles tendent vers +∞ quand x tend vers +∞ ?',
   'x², x³ et eˣ divergent vers +∞. 1/x tend vers 0 et -x tend vers -∞.',
   E'1. Étudier chaque fonction séparément pour x très grand.\n2. x² → +∞, x³ → +∞, eˣ → +∞.\n3. 1/x → 0 et -x → -∞, donc à exclure.',
   'Voir "Introduction aux limites" — limites usuelles', '00000000-0000-0000-0000-000000000071',
   30, 2, null, null, null, false),
  ('00000000-0000-0000-0000-0000000000b4', '00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-000000000091',
   'numeric', 'Calculer lim(x→0) sin(x)/x.',
   'Il s''agit d''une limite usuelle à connaître par cœur.',
   '1. Reconnaître la forme indéterminée 0/0.\n2. Appliquer la limite usuelle lim(x→0) sin(x)/x = 1.',
   'Voir "Introduction aux limites" — limites usuelles', '00000000-0000-0000-0000-000000000071',
   40, 1, 1, 0.01, null, false),
  ('00000000-0000-0000-0000-0000000000b5', '00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-000000000091',
   'short_text', 'En une phrase, expliquez ce que signifie intuitivement "la limite de f(x) quand x tend vers a".',
   'Réponse de référence utilisée pour la correction manuelle.',
   'Comparer la réponse de l''élève à la définition intuitive vue en cours.',
   'Voir "Introduction aux limites" — Définition intuitive', '00000000-0000-0000-0000-000000000071',
   50, 1, null, null,
   'Cela signifie que f(x) se rapproche d''une valeur précise lorsque x se rapproche de a, sans forcément atteindre a.',
   true)
on conflict (id) do nothing;

insert into public.question_choices (id, question_id, label, is_correct, sort_order) values
  ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000b1', '5', false, 10),
  ('00000000-0000-0000-0000-0000000000c2', '00000000-0000-0000-0000-0000000000b1', '7', true, 20),
  ('00000000-0000-0000-0000-0000000000c3', '00000000-0000-0000-0000-0000000000b1', '3', false, 30),
  ('00000000-0000-0000-0000-0000000000c4', '00000000-0000-0000-0000-0000000000b1', '9', false, 40),
  ('00000000-0000-0000-0000-0000000000c5', '00000000-0000-0000-0000-0000000000b2', 'Vrai', true, 10),
  ('00000000-0000-0000-0000-0000000000c6', '00000000-0000-0000-0000-0000000000b2', 'Faux', false, 20),
  ('00000000-0000-0000-0000-0000000000c7', '00000000-0000-0000-0000-0000000000b3', 'x²', true, 10),
  ('00000000-0000-0000-0000-0000000000c8', '00000000-0000-0000-0000-0000000000b3', '1/x', false, 20),
  ('00000000-0000-0000-0000-0000000000c9', '00000000-0000-0000-0000-0000000000b3', 'x³', true, 30),
  ('00000000-0000-0000-0000-0000000000ca', '00000000-0000-0000-0000-0000000000b3', '-x', false, 40),
  ('00000000-0000-0000-0000-0000000000cb', '00000000-0000-0000-0000-0000000000b3', 'eˣ', true, 50)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Targeted-practice cycle (used by the remediation loop when limits-basic
-- mastery is not reached): a small 'practice' assessment holding the question
-- bank, plus a practice_set that references two of its questions.
-- ---------------------------------------------------------------------------
insert into public.assessments (id, module_id, title, type, mastery_threshold, shuffle_questions, status) values
  ('00000000-0000-0000-0000-0000000000a2', '00000000-0000-0000-0000-000000000061',
   'Banque d''entraînement — Limites de fonctions', 'practice', 0.80, true, 'published')
on conflict (id) do nothing;

insert into public.assessment_questions
  (id, assessment_id, objective_id, type, prompt, explanation, method_steps, reference_note, reference_lesson_id, sort_order, points, numeric_answer, numeric_tolerance)
values
  ('00000000-0000-0000-0000-0000000000d1', '00000000-0000-0000-0000-0000000000a2', '00000000-0000-0000-0000-000000000091',
   'single_choice', 'Quelle est la limite de f(x) = 3x - 1 quand x tend vers 4 ?',
   'f est affine donc continue : on remplace x par 4 directement.',
   '1. f est continue en 4.\n2. f(4) = 3(4) - 1 = 11.',
   'Voir "Introduction aux limites" — Méthode', '00000000-0000-0000-0000-000000000071', 10, 1, null, null),
  ('00000000-0000-0000-0000-0000000000d2', '00000000-0000-0000-0000-0000000000a2', '00000000-0000-0000-0000-000000000091',
   'numeric', 'Calculer lim(x→1) (x² - 1)/(x - 1).',
   'On factorise x² - 1 = (x-1)(x+1), puis on simplifie avant de substituer.',
   '1. Factoriser le numérateur : x² - 1 = (x - 1)(x + 1).\n2. Simplifier par (x - 1).\n3. Remplacer x par 1 dans (x + 1) : 2.',
   'Voir "Introduction aux limites" — Méthode', '00000000-0000-0000-0000-000000000071', 20, 1, 2, 0.01)
on conflict (id) do nothing;

insert into public.question_choices (id, question_id, label, is_correct, sort_order) values
  ('00000000-0000-0000-0000-0000000000e1', '00000000-0000-0000-0000-0000000000d1', '11', true, 10),
  ('00000000-0000-0000-0000-0000000000e2', '00000000-0000-0000-0000-0000000000d1', '13', false, 20),
  ('00000000-0000-0000-0000-0000000000e3', '00000000-0000-0000-0000-0000000000d1', '10', false, 30)
on conflict (id) do nothing;

insert into public.practice_sets (id, objective_id, module_id, title, description, status) values
  ('00000000-0000-0000-0000-0000000000f1', '00000000-0000-0000-0000-000000000091', '00000000-0000-0000-0000-000000000061',
   'Entraînement ciblé — Limites de fonctions',
   'Deux exercices supplémentaires pour consolider le calcul de limites avant de retenter l''évaluation.',
   'published')
on conflict (id) do nothing;

insert into public.practice_set_questions (practice_set_id, question_id, sort_order) values
  ('00000000-0000-0000-0000-0000000000f1', '00000000-0000-0000-0000-0000000000d1', 10),
  ('00000000-0000-0000-0000-0000000000f1', '00000000-0000-0000-0000-0000000000d2', 20)
on conflict do nothing;

-- ---------------------------------------------------------------------------
-- Sample freebie
-- ---------------------------------------------------------------------------
insert into public.freebies (id, slug, title, subtitle, description, type, subject_id, grade_id, status, published_at) values
  ('00000000-0000-0000-0000-000000000101', 'fiche-formules-limites',
   'Fiche formule — Limites de fonctions', 'Toutes les limites usuelles sur une page',
   'Une fiche récapitulative gratuite avec toutes les limites usuelles à connaître pour le Bac, prête à imprimer.',
   'formula_sheet', '00000000-0000-0000-0000-000000000031', '00000000-0000-0000-0000-000000000014',
   'published', now())
on conflict (id) do nothing;
