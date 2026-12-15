# Courses: front end in large apps (Laravel and Blazor) and UI/UX for developers

Objective: two bilingual courses for the blog, eight lessons each, taught by a tutor, with code and many diagrams.
Branch: `feat/series-front-uiux`. Delivery: ask-on-risk; push, PR and merge are the user's decision. Checks: `npx tsc -b --noEmit`, `npm run lint`, `npm run build`, blog and figure drivers.

## Specs

S1. "quiero que esta vez, hagas un curso sobre como manejar la parte del front, en una aplicacion laravel y tambien en una con blazor, es decir, que digas como estructurar grandes aplicaciones en el orden de sus vistas y en el uso de estilos, ejemplos de codigo, muchos ejemplos de diagramas"
S2. "la idea es tener un curso que explique cuales son las mejores practicas, que hacer, que no hacer, como importar, que importar, donde usar los estilos del framework inline en las etiquetas, si es mejor crear hojas de estilos, como partir los html para que no sean tan grandes, etc"
S3. "luego un curso adicional que sea sobre UI/UX"
S4. "actua como un tutor, si es necesario crea o carga skills"

### Courses and lessons (assumption, mine: the user did not give a syllabus)

Course F, `series: 'Front-End in Large Apps'` (ES "El front en aplicaciones grandes"). Course U, `series: 'UI/UX for Developers'` (ES "UI/UX para quien programa").

| Task | File `src/blog/content/posts/` | Export | `id` | `slug` | Order | Subject |
|---|---|---|---|---|---|---|
| F1 | `front-1-map.ts` | `front1Map` | `front-1-map` | `curso-front-1-piezas` | F 1 | The pieces of a screen: layout, page, section, component, style, script. What goes in each, what each one is called in Laravel and in Blazor, who may know whom |
| F2 | `front-2-laravel-folders.ts` | `front2LaravelFolders` | `front-2-laravel-folders` | `curso-front-2-laravel-carpetas` | F 2 | Laravel: where each view lives. Folders by feature, `components/ui` against `components/orders`, partials, names, what the controller hands to the view |
| F3 | `front-3-laravel-split-views.ts` | `front3LaravelSplitViews` | `front-3-laravel-split-views` | `curso-front-3-laravel-partir-vistas` | F 3 | Laravel: splitting a Blade view. Layout and slots, `@include` against component, anonymous against class component, `@props`, attribute merging, `@push`/`@once` |
| F4 | `front-4-blazor-folders.ts` | `front4BlazorFolders` | `front-4-blazor-folders` | `curso-front-4-blazor-carpetas` | F 4 | Blazor: where each component lives. `Layout`, `Shared`, `Pages/<Feature>`, dialogs, the `.razor` / `.razor.cs` / `.razor.css` trio, when a class library pays |
| F5 | `front-5-blazor-split-components.ts` | `front5BlazorSplitComponents` | `front-5-blazor-split-components` | `curso-front-5-blazor-partir-componentes` | F 5 | Blazor: splitting a component. Who owns the state, `[Parameter]` down, `EventCallback` up, `RenderFragment`, `@key`, what costs in render |
| F6 | `front-6-imports.ts` | `front6Imports` | `front-6-imports` | `curso-front-6-importar` | F 6 | What to import, where and in what order, in both: Vite entries, `@vite`, npm against CDN, script per page, dynamic `import()`; `_Imports.razor`, `@Assets`, stylesheet order, JavaScript modules |
| F7 | `front-7-styles.ts` | `front7Styles` | `front-7-styles` | `curso-front-7-estilos` | F 7 | Where each style goes, in both: framework classes in the tag, component, stylesheet, `style=""`; design tokens, `@theme`, `@apply`, `MudTheme`, CSS isolation and `::deep` |
| F8 | `front-8-giant-view.ts` | `front8GiantView` | `front-8-giant-view` | `curso-front-8-vista-gigante` | F 8 | Taking a giant view apart without breaking it, in both stacks, and the checklist for reviewing a screen's code. Closes the course and hands over to course U |
| U1 | `uiux-1-task.ts` | `uiux1Task` | `uiux-1-task` | `curso-uiux-1-tarea` | U 1 | UI and UX told apart; start from the task: who, what for, how often; from task to steps to screen |
| U2 | `uiux-2-hierarchy.ts` | `uiux2Hierarchy` | `uiux-2-hierarchy` | `curso-uiux-2-jerarquia` | U 2 | Visual hierarchy: size, weight, position; spacing scale, proximity, alignment; one main action per screen |
| U3 | `uiux-3-type-color.ts` | `uiux3TypeColor` | `uiux-3-type-color` | `curso-uiux-3-letra-color` | U 3 | Type scale, line length, colour with meaning, contrast, colour never alone; tokens from F7 |
| U4 | `uiux-4-forms.ts` | `uiux4Forms` | `uiux-4-forms` | `curso-uiux-4-formularios` | U 4 | Forms: labels, order, fewer fields, right control, validation timing, error messages, keeping what was typed |
| U5 | `uiux-5-tables.ts` | `uiux5Tables` | `uiux-5-tables` | `curso-uiux-5-tablas` | U 5 | Tables and lists with a lot of data: columns, alignment, filters, paging, row actions, density, small screens |
| U6 | `uiux-6-states.ts` | `uiux6States` | `uiux-6-states` | `curso-uiux-6-estados` | U 6 | The states of a screen: loading, empty, error, partial, success; feedback; confirm against undo |
| U7 | `uiux-7-navigation.ts` | `uiux7Navigation` | `uiux-7-navigation` | `curso-uiux-7-navegacion` | U 7 | Navigation: menu grouped by task, where am I, tabs, breadcrumbs, search, small screens |
| U8 | `uiux-8-review.ts` | `uiux8Review` | `uiux-8-review` | `curso-uiux-8-revisar` | U 8 | Keyboard, focus, names for screen readers; reviewing a screen with a checklist and with a person. Closes the course |

Metadata, common: `date: '2026-12-15'`, `category: 'frontend'`, `featured: false`. Titles: ES "Front, lección N: …" and "UI/UX, lección N: …"; EN "Front End, Lesson N: …" and "UI/UX, Lesson N: …".

### Lesson format

The format, the voice, the figure types and the shared example are in `skills/blog-course-tutor/SKILL.md`, created for this feature (S4). Publication limits: `skills/business-data-protection/SKILL.md`, in full.

## Tasks

- [x] T1 (S1) inline: figure types `tree`, `decision`, `screen`, their styles, README and driver
- [x] T2 (S4) inline: skill `blog-course-tutor`, entry in `AGENTS.md` (both ignored by git: local only)
- [x] T3 (S1-S4) delegated, eight parallel writers of two lessons each: F1+F8, F2+F3, F4+F5, F6+F7, U1+U7, U2+U3, U4+U5, U6+U8
- [x] T4 (S1-S4) inline, parent: registration (`posts.ts`, `series.ts`, `llms-full.txt`), seam check, confidentiality sweep, visual check of every figure, checks, commits

Route evidence: T3 writer trigger (a), independent units with disjoint files (own posts, own figure specs), each several hundred lines. T1, T2 and T4 share files and stay with the parent.

## Log

L1 (2026-12-15, user): "quiero que esta vez, hagas un curso sobre como manejar la parte del front, en una aplicacion laravel y tambien en una con blazor, es decir, que digas como estructurar grandes aplicaciones en el orden de sus vistas y en el uso de estilos, ejemplos de codigo, muchos ejemplos de diagramas y la idea es tener un curso que explique cuales son las mejores practicas, que hacer, que no hacer, como importar, que importar, donde usar los estilos del framework inline en las etiquetas, si es mejor crear hojas de estilos, como partir los html para que no sean tan grandes, etc, luego un curso adicional que sea sobre UI/UX, actua como un tutor, si es necesario crea o carga skills"
L2 (2026-12-15): one front course for both stacks, not two: the user asks for "un curso" on both, and the decisions are the same with different syntax. Lessons 1, 6, 7 and 8 show both; 2-3 are Laravel, 4-5 Blazor.
L3 (2026-12-15): the ten existing figure types have nothing for a folder tree, a yes/no decision or a screen mock-up, which are the three drawings these courses need most.
L4 (2026-12-15): the eight writers returned the sixteen lessons, 86 figures. Two fresh editors then read each course in full, both languages, and fixed contradictions between lessons (filter and table parameters, `@stack` position, field component, status badge, border token) and code that would not work (F8 never loaded the extracted script). Steps are headings ("Paso N."), so the contents list shows them.
L5 (2026-12-15): the published Blazor guide, part 1, had `@using Orders.…` lines that do not compile next to a `Pages/Orders` folder (reproduced by three writers); corrected with `global::`.
L6 (2026-12-15): confidentiality sweep. No client token in the 32 files. Intersection with 1,612 names of both repositories: only generic words (MainLayout, NavMenu, index, form, layout…).
L7 (2026-12-15): checks. tsc 0, lint 0, build ok, `driver/lesson.mjs` passes on the sixteen. Newspaper baselines re-cut because the front lists the new posts; `blogfront` now uses the C# tag for "a lead without a figure", since the newest .NET post has one.
L8 (2026-12-15): not verified: the Blade snippets on Laravel 13 (only 8.83 was available), the bUnit test, a real screen reader. The posts chunk grew from 352 kB to about 515 kB gzip.
