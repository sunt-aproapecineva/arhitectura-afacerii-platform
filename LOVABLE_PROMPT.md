# LOVABLE PROMPT — Arhitectura Afacerii · Platformă de Studii

---

## OVERVIEW

Build a **premium learning platform** called **Arhitectura Afacerii** — a business systematization practicum by Victor Morar. This is a private, invite-only platform for 10–50 students. It must feel like a high-end SaaS product: smooth, fast, beautiful.

**Stack:** React + TypeScript + Vite + Tailwind CSS + Framer Motion + Supabase (auth + database)
**Routing:** React Router v6
**Icons:** Lucide React
**Fonts:** Aboreto (Google Fonts, titles) + Inter (body)

---

## DESIGN SYSTEM

### Colors
```
--bg-dark:       #231810   /* dark mode background */
--bg-light:      #E5F9F2   /* light mode background */
--accent:        #C4F0E4   /* mint green — primary accent */
--accent-dark:   #1A5C38   /* deep forest green */
--gold:          #C9A96E   /* gold — secondary accent */
--cream:         #EDE8DF   /* warm white text */
--muted:         #8a7a70   /* secondary text dark mode */
--muted-light:   #4a6b5a   /* secondary text light mode */
--border-dark:   rgba(196,240,228,0.1)
--border-light:  rgba(26,92,56,0.12)
```

### Typography
- **Aboreto** → all headings, module titles, navigation brand
- **Inter** → all body text, labels, descriptions

### Dark / Light Mode
- Toggle button always visible in header (sun/moon icon)
- Dark mode: `#231810` base, cream text, mint accents
- Light mode: `#E5F9F2` base, dark green text, deep green accents
- Persist choice in localStorage
- Default: dark mode

### Glass Cards (from motionsites.ai CodeNest + Taskly)
```css
background: rgba(255,255,255,0.04); /* dark mode */
backdrop-filter: blur(16px);
border: 1px solid rgba(196,240,228,0.1);
border-radius: 16px;
box-shadow: inset 0 1px 0 rgba(255,255,255,0.06);
```
Light mode variant: `background: rgba(255,255,255,0.6); border: 1px solid rgba(26,92,56,0.12)`

### Animations (Framer Motion — from motionsites.ai Loader + HR SaaS)
- Page transitions: fade + slide-up (y: 20 → 0, opacity: 0 → 1, duration: 0.4s)
- Card stagger: each card animates in with 0.07s delay between them
- Sidebar items: staggered entrance on mount
- Progress bars: animated width fill on mount (ease-out, 0.8s)
- Hover on cards: subtle scale(1.015) + border-color brighten
- Loading screen on first visit: full-screen dark overlay, counter 000→100, cycling words ("Sistematizare" → "Claritate" → "Libertate"), 2.8s total then fade out — inspired by motionsites.ai Loader component

---

## SUPABASE SCHEMA

```sql
-- Whitelist
create table whitelist (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  added_at timestamptz default now(),
  added_by uuid references auth.users(id)
);

-- Profiles
create table profiles (
  id uuid primary key references auth.users(id),
  email text unique not null,
  full_name text,
  role text default 'student' check (role in ('student','admin')),
  avatar_url text,
  created_at timestamptz default now()
);

-- Modules
create table modules (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text,
  description text,
  order_index int not null,
  etapa text,        -- "Etapa 0", "Etapa 1", etc.
  saptamana text,    -- "Săptămâna 0", "Săptămânile 3–4", etc.
  created_at timestamptz default now()
);

-- Lessons
create table lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid references modules(id) on delete cascade,
  title text not null,
  description text,
  video_url text,       -- YouTube embed URL
  pdf_url text,         -- Google Drive or direct link
  duration_min int,     -- estimated minutes
  order_index int not null,
  is_published boolean default false,
  created_at timestamptz default now()
);

-- Exercises
create table exercises (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid references lessons(id) on delete cascade,
  module_id uuid references modules(id) on delete cascade,
  title text not null,
  description text,
  order_index int not null
);

-- Progress
create table progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  lesson_id uuid references lessons(id) on delete cascade,
  completed_at timestamptz default now(),
  unique(user_id, lesson_id)
);
```

**Row Level Security:**
- `whitelist`: readable by authenticated users (for registration check), writable by admin only
- `profiles`: users read own profile; admin reads all
- `modules` + `lessons` + `exercises`: readable by authenticated; writable by admin
- `progress`: users read/write own rows; admin reads all

---

## PAGES & ROUTES

```
/login              → Login page
/register           → Register (whitelist check)
/dashboard          → Student home dashboard
/module/:id         → Module detail + lesson list
/lesson/:id         → Lesson viewer
/admin              → Admin overview
/admin/users        → Users + whitelist management
/admin/lessons      → Lesson/module management (CRUD)
/admin/progress     → Progress per user
```

Protected routes: redirect to `/login` if not authenticated.
Admin routes: redirect to `/dashboard` if not admin.

---

## PAGE DESIGNS

### `/login` and `/register`
- Full-screen split layout: left = brand panel (dark, `#231810`), right = form panel
- Left panel: large Aboreto logo "ARHITECTURA AFACERII", tagline "Construiește afacerea care funcționează fără tine.", decorative vertical line with gold accent
- Right panel (light or dark based on mode): glass card centered with form
- **Register flow:** enter email → check against `whitelist` table → if found: show name + password fields → create account (NO email confirmation, use `emailRedirectTo: null`, set `email_confirm: false` in Supabase dashboard) → redirect to `/dashboard`
- **Login:** email + password → redirect to `/dashboard`
- Error states: "Email-ul nu este pe lista de acces." (red, subtle)
- Framer Motion: form fields fade in with stagger

### `/dashboard` (Student)
- **Header:** sticky, glass effect, logo left, nav center (Dashboard, Module, Progress), theme toggle + avatar right
- **Sidebar** (desktop, collapsible on mobile): module list with progress indicators
- **Main content:**
  - Welcome card: "Bun venit, [Nume]." with current week/stage info
  - Progress overview card: overall % complete, animated circular progress ring
  - Current module card (highlighted, with "Continuă" button)
  - Module grid: 7 module cards, each with: stage number, title, lesson count, progress bar, status badge (Blocat / În curs / Completat)
- **Module card design:** glass card, left border colored by status (gold=locked, mint=active, green=done), stage number in large Aboreto outline text (like landing watermarks)

### `/module/:id`
- Header with module title (Aboreto), etapa badge, description
- Lesson list: each lesson is a row with play icon, title, duration, PDF link, completion checkbox
- Exercise list below lessons: numbered, with description
- Sticky "Marchează ca finalizat" button per lesson
- Livrabil section at bottom: what to submit for this module

### `/lesson/:id`
- Video player (YouTube embed, responsive 16:9)
- Below: title, description, PDF download button (styled like landing page `.bn.ba`)
- Navigation: Previous / Next lesson arrows
- Mark complete button: on click → writes to `progress` table → shows checkmark animation
- Sidebar shows module lesson list with current highlighted

### `/admin` (Admin Dashboard)
- Stats grid: total students, lessons published, average completion %, active this week
- Recent activity feed: who completed what lesson, when
- Quick actions: Add Lesson, Add to Whitelist, View Progress

### `/admin/users`
- Table: email, name, role, joined date, lessons completed, % progress
- "Adaugă email în whitelist" form at top
- Remove from whitelist option (with confirmation)
- Click on user → expanded progress detail

### `/admin/lessons`
- Module accordion: each module expands to show lessons
- Add/Edit/Delete lesson form: title, video URL, PDF URL, duration, published toggle
- Drag to reorder (react-beautiful-dnd or @dnd-kit)
- Publish/unpublish toggle per lesson

### `/admin/progress`
- Table: each row = student, with columns = modules, cells = % complete
- Click cell → see which lessons done
- Color coding: red 0-30%, orange 30-70%, green 70-100%

---

## SEED DATA — CURRICULUM CONTENT

Pre-populate these modules and lessons:

### MODULE 0 — "Proiectul Casei: Diagnostică & Plan"
*Etapa 0 · Săptămâna 0 · Înainte să sapi fundația, desenezi proiectul.*

**Lessons:**
1. "Bun venit. Hai să începem." (Lecția 0) — intro video, 20 min
2. "Unde ești și de ce ești blocat acolo" (Lecția 1) — 24 slide video, 18 min

**Exercises:**
1. Chestionarul de Diagnostic — 50 de întrebări despre afacerea ta reală. Arată pe ce treaptă ești și pe ce dimensiuni stai cel mai prost. Timp estimat: 45–60 minute.
2. Auditul de Timp (5 zile) — 5 zile lucrătoare îți notezi TOT ce faci, în blocuri de 30 minute. La final marchezi fiecare activitate: 5€/oră, 50€/oră sau 100€/oră.
3. Harta Gâturilor de Sticlă — Listezi toate deciziile din săptămâna trecută care au trecut prin tine. Le clasifici: chiar trebuia să fii tu, sau e o scuză a sistemului?

**Livrabil:** Raport diagnostic de 1–2 pagini + Plan personalizat pe 8 săptămâni. Fără acest raport nu se intră în Etapa 1.

### MODULE 1 — "Fundația: Claritate & Poziționare"
*Etapa 1 · Săptămâna 1 · Dacă fundația e strâmbă, toată casa e strâmbă.*

**Lessons:**
1. "Rolul tău rescris — ce faci TU și ce nu mai faci TU" — 10 min
2. "Misiunea care chiar conduce o firmă, nu cea pentru flyere" — 12 min
3. "Viziunea cu cifre — cum o scrii și cum o folosești săptămânal" — 11 min
4. "Valorile ca reguli de comportament, nu ca slogane" — 9 min
5. "Identitatea companiei — de ce contează pentru recrutare, vânzări și brand" — 13 min

**Exercises:**
1. Lista Rolului Tău — Coloana A: ce faci TU acum (minim 15 itemi). Coloana B: ce NU mai faci TU de săptămâna viitoare (minim 15 itemi). Pentru fiecare item din B: cui predai și până când.
2. Manifestul Fundației — Misiunea (5 variante, tai 4), Viziunea cu cifre reale la 3 ani, Valorile (max 5, cu comportamentele asociate), Rolul tău rescris pe 1 pagină.

**Livrabil:** Manifestul Fundației — 1 pagină A4. Imprimat și pus pe perete în birou.

### MODULE 2 — "Pereții Portanți: Structură Organizațională"
*Etapa 2 · Săptămâna 2 · Pereții portanți împart casa în camere și o țin în picioare la cutremur.*

**Lessons:**
1. "Cum se desenează o organigramă reală — de ce desenezi VIITORUL, nu prezentul" — 14 min
2. "Cele 7 funcții obligatorii ale oricărei companii — de la 5 la 500 de angajați" — 12 min
3. "Fișa de rol funcțională — de ce fără indicatori e o foaie albă" — 10 min

**Exercises:**
1. Organigrama Actuală — cu NUME REALE, toate rolurile pe care le porți TU evidențiate
2. Organigrama Finală la 3 ani — cum trebuie să arate când ajungi la viziune
3. Fișele de Rol pentru 3 Poziții Pilot — scop, responsabilități, indicatori, decizii autonome

**Livrabil:** Pachetul Structurii — 2 organigrame + fișe de rol + matrice decizională

### MODULE 3 — "Instalațiile: Procese Operaționale"
*Etapa 3 · Săptămânile 3–4 · Fără țevi, fără curent — nu poți locui în casă.*

**Lessons:**
1. "Cum identifici cele 5–7 procese care chiar contează în afacerea ta" — 10 min
2. "Cum scrii un proces exact așa cum SE FACE — nu cum ar trebui să fie" — 18 min
3. "Standardizarea deciziilor — cum scoți butonul tău de OK din mijlocul firmei" — 14 min
4. "Instrucțiunea pas cu pas care nu lasă loc de interpretare" — 12 min

**Exercises:**
1. Inventarul Proceselor — listezi 20–40 procese, le scorezi pe impact + frecvență, alegi top 5–7
2. Cartografierea unui Proces Real — pași REALI, cine face ce, unde apar întârzierile
3. Documentezi 2 Procese Pas cu Pas — metodă recomandată: filmezi cu telefonul, transcrii
4. Matricea Decizională pentru Procese — cine poate decide singur, când escaladează
5. Testul Instrucțiunii — dai instrucțiunea unui coleg care NU lucrează în acel rol

**Livrabil:** Mapa de Operare — minimum 2 procese documentate + 1 instrucțiune testată

### MODULE 4 — "Contoarele: Control & KPI"
*Etapa 4 · Săptămâna 5 · Fără contoare nu conduci — ghicești.*

**Lessons:**
1. "Produsul finit al fiecărui rol — cum îl identifici și de ce contează" — 12 min
2. "De ce indicatorii complicați nu se folosesc — și cei simpli, da" — 10 min
3. "Sistemul de raportare în 3 întrebări" — 11 min

**Exercises:**
1. Produsul Finit al Fiecărui Rol — ce livrează concret fiecare din cele 5 roluri cheie
2. Cei 3–5 Indicatori per Rol — testul celor 3 condiții: e o cifră? e verificabilă? omul are control?
3. Tabloul de Bord în Excel (1 pagină) — maxim 10 cifre, citit în 5 minute luni dimineața
4. Testul de Absență de 2 Zile — pleci de la birou 2 zile fără să suni pe nimeni

**Livrabil:** Sistemul de Control — tablou de bord gata + format raport + ritm fix

### MODULE 5 — "Predarea Cheilor: Delegare Reală"
*Etapa 5 · Săptămânile 6–7 · Constructorul nu locuiește în casa pe care a construit-o.*

**Lessons:**
1. "Diferența dintre a delega o sarcină și a delega un rezultat" — 16 min
2. "Greșelile controlate — de ce, dacă echipa nu greșește niciodată, nu ai delegat" — 14 min
3. "Ieșirea treptată din operațional — planul de retragere pe 30 de zile" — 15 min
4. "Studiu de caz: cum am ieșit eu din operațional — și ce am stricat în prima încercare" — 20 min

**Exercises:**
1. Lista de Eliberare — 20 de lucruri pe care le faci tu și altcineva le-ar putea face
2. Acordul de Responsabilitate — rezultat așteptat, autoritate de decizie, ritm de raportare, semnat fizic
3. Zona Greșelii Admise — ce greșeli sunt acceptabile, ce sunt linii roșii
4. Planul de Retragere pe 30 de Zile — 4 săptămâni cu nivel de implicare descrescând
5. Analiza Primei Greșeli — când apare, repari sistemul, nu omul

**Livrabil:** Dovada Delegării Reale — 1 proces complet predat + acord semnat + jurnal 2 săptămâni

### MODULE 6 — "Recepția Finală: Management & Scalare"
*Etapa 6 · Săptămâna 8 · La recepție verifici că totul funcționează și semnezi.*

**Lessons:**
1. "Nivelul de management — când îl introduci și cum recunoști momentul" — 13 min
2. "Owner de sistem — ce faci tu de luni încolo" — 12 min
3. "Optimizarea continuă — revizuirea trimestrială a proceselor" — 10 min
4. "Măsurarea corectă a succesului — testul de absență de 2 săptămâni" — 14 min

**Exercises:**
1. Fișa Noului Tău Rol — maxim 5 zone de responsabilitate de acum înainte
2. Calendarul Săptămânii Tale de Proprietar — cum arată o săptămână normală
3. Calendarul Trimestrial de Revizuire — date fixe pentru revizuirea proceselor
4. Planificarea Vacanței-Test — 1–2 săptămâni în următoarele 60 de zile

**Livrabil:** Dosarul Complet "Arhitectura Afacerii Mele" — toate livrabilele etapelor 0–6

---

## KEY UX BEHAVIORS

1. **Module locking:** Module N+1 is locked until the student marks Module N's main lesson as complete. Show a lock icon + "Finalizează [Modulul N] pentru a debloca" tooltip.

2. **Progress persistence:** Every "Mark complete" action writes instantly to Supabase. On dashboard load, fetch progress and compute % per module and overall.

3. **Smooth loading:** Use the Loader component (000→100 counter, cycling words) on the initial app load. After that, use skeleton loading states for content.

4. **PDF/resource buttons:** Styled exactly like the lesson HTML snippets the client uses — monospace font (JetBrains Mono), uppercase, mint green background, dark text.

5. **Responsive:** Mobile-first. Sidebar collapses to bottom tab bar on mobile. Video embeds are always 16:9. All cards stack vertically on mobile.

6. **Empty states:** When a student has no progress, show a warm encouraging message: "Hai să construim prima etapă. Deschide Modulul 0 →"

---

## BRANDING DETAILS

- Platform name: **ARHITECTURA AFACERII**
- Sub-tagline: *Practicum de Sistematizare · Victor Morar*
- Logo: Text-based "ARHITECTURA AFACERII" in Aboreto, with a thin gold underline accent
- Favicon: "AA" monogram in Aboreto
- No external images needed — use initials avatars generated from user names (colored circle, Aboreto initial)
- Module stage numbers displayed as large, ghost/outline Aboreto text in the background of cards (like the landing page watermarks)

---

## ADMIN ACCOUNT

Seed one admin user:
- Email: `babaradumi@gmail.com`
- Role: `admin` in profiles table

---

## NOTES FOR LOVABLE

- Use Supabase Auth with `autoConfirm: true` (disable email confirmation in Supabase dashboard Settings → Auth → Email)
- All text in Romanian
- No payment integration needed
- No email sending needed
- Keep the platform completely separate from the landing page — different domain, different repo
- The lesson HTML format (with `.lx`, `.vid`, `.btns` classes) from the client should be supported as raw HTML inside lesson descriptions if needed
