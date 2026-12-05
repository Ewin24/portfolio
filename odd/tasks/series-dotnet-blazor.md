# Series: .NET API guide and Blazor guide

Objective: two bilingual guide series for the blog, five parts each, on how the author builds .NET APIs and Blazor apps: less code, easy to build, able to grow.
Branch: `feat/series-dotnet-blazor`. Delivery: ask-on-risk; push, PR and merge are the user's decision. Checks: `npx tsc -b --noEmit`, `npm run lint`, `npm run build`, blog drivers.

## Specs

S1. "quiero que hagamos toda una serie de articulos o "curso" ... lo enfoquemos en lo que manejo de tecnologias y como las uso, entonces quiero uno de .net api otro de blazor, por ahora iniciando con eso, una guia de como reducir codigo, construir facilmente, hacer que sea escalable, etc"

S2. Approved syllabus (the user answered "si" to it). One post per row, per series:

| Part | .NET API | Blazor |
|---|---|---|
| 1 | La estructura: 4 capas y qué va en cada una | La estructura: componentes sobre la misma capa de aplicación que la API |
| 2 | Menos código: errores, validación y respuestas en un solo lugar | Menos código: componentes base y páginas que se repiten |
| 3 | Datos: Dapper, transacciones y consultas | Estado y navegación por pestañas |
| 4 | Pruebas que sí detectan fallos | Autenticación en Blazor Server frente a la API |
| 5 | Crecer: versionado, trabajo en segundo plano y cuotas | Qué cambia al crecer el número de módulos |

The syllabus is a draft: what the code actually shows wins. A writer who finds that a row's premise does not hold in the repositories writes what the code shows and reports the difference; it never invents a practice.

S3. Each part is published in Spanish and English, as the rest of the blog.

S4. "ve con todas en paralelo": the ten parts are written at the same time.

### Fixed identity of each part

| Task | File (under `src/blog/content/posts/`) | Export | `id` | `slug` | `series` | `seriesOrder` |
|---|---|---|---|---|---|---|
| A1 | `dotnet-api-1-structure.ts` | `dotnetApi1Structure` | `dotnet-api-1-structure` | `guia-dotnet-api-1-estructura` | `Building .NET APIs` | 1 |
| A2 | `dotnet-api-2-less-code.ts` | `dotnetApi2LessCode` | `dotnet-api-2-less-code` | `guia-dotnet-api-2-menos-codigo` | `Building .NET APIs` | 2 |
| A3 | `dotnet-api-3-data.ts` | `dotnetApi3Data` | `dotnet-api-3-data` | `guia-dotnet-api-3-datos` | `Building .NET APIs` | 3 |
| A4 | `dotnet-api-4-tests.ts` | `dotnetApi4Tests` | `dotnet-api-4-tests` | `guia-dotnet-api-4-pruebas` | `Building .NET APIs` | 4 |
| A5 | `dotnet-api-5-growing.ts` | `dotnetApi5Growing` | `dotnet-api-5-growing` | `guia-dotnet-api-5-crecer` | `Building .NET APIs` | 5 |
| B1 | `blazor-1-structure.ts` | `blazor1Structure` | `blazor-1-structure` | `guia-blazor-1-estructura` | `Building with Blazor` | 1 |
| B2 | `blazor-2-less-code.ts` | `blazor2LessCode` | `blazor-2-less-code` | `guia-blazor-2-menos-codigo` | `Building with Blazor` | 2 |
| B3 | `blazor-3-state-tabs.ts` | `blazor3StateTabs` | `blazor-3-state-tabs` | `guia-blazor-3-estado-pestanas` | `Building with Blazor` | 3 |
| B4 | `blazor-4-auth.ts` | `blazor4Auth` | `blazor-4-auth` | `guia-blazor-4-autenticacion` | `Building with Blazor` | 4 |
| B5 | `blazor-5-growing.ts` | `blazor5Growing` | `blazor-5-growing` | `guia-blazor-5-crecer` | `Building with Blazor` | 5 |

Common metadata: `date: '2026-12-04'`, `category: 'arquitectura'`, `featured: false`. Tags: A-series starts with `'.NET', 'C#', 'ASP.NET Core'`; B-series starts with `'.NET', 'blazor'`; up to three more specific tags. A link to another part is `#blog/article/<slug>`.

### Guide format (new for this blog)

A part is a guide, not a case story. It replaces rule 3 (five-section formula) and rule 4 (snippet limits) of `skills/blog-article-writer/SKILL.md`; every other rule of that skill stands.

1. Opening: what the reader will have at the end of this part and where it sits in the series (one line pointing to the previous part, none in part 1).
2. The problem this part removes, shown with the code that people usually write.
3. The build, step by step: each step is one decision, its reason, and a snippet.
4. What I do not do, and why (the shortcut that costs later).
5. Close: a short checklist of what is now in place, and one line on what the next part adds (part 5 closes the series instead).

- Headings follow the markdown conventions of `src/blog/content/posts/channel-background-worker-without-broker.ts`; read that file for the shape of the object and of the text.
- Snippets: four to eight per part, at most 15 lines each, C#, Razor, SQL or JSON, byte-identical in both languages.
- 1,500 to 2,000 words per language, code excluded.
- First person, plain language, titles as a person would say them, no slogans. The word is "AI", never "IA".
- Each part teaches the three aims of S1 where they apply: less code, easy to build, able to grow.

### The running example (shared by all ten parts)

All code uses one invented, neutral domain: a small orders system. Entities `Customer`, `Order`, `OrderLine`, `Product`; an order has a status (`Draft`, `Confirmed`, `Shipped`, `Cancelled`). Solution `Orders.sln` with projects `Orders.Api`, `Orders.Application`, `Orders.Domain`, `Orders.Infrastructure`, `Orders.Contracts`, `Orders.Web` (the Blazor Server app) and `Orders.Tests`. Type names in English (`OrderService`, `IOrderRepository`, `CreateOrderRequest`, `OrderDto`, `OrdersController`). The Blazor series builds on the API series: same Application layer.

### Sources and what may be published

- The practices come from real code, read by the writer: `D:/EDWIN/EDWIN/DevManagerAPI` (the author's own product: Clean Architecture, tests) and `D:/EDWIN/Bg360/src` (a client ERP: API, Blazor Server with MudBlazor, Dapper).
- Never open `appsettings.json`, `appsettings.*.json` other than `appsettings.example.json`, `*.publishSettings`, `.env` or log files.
- `skills/business-data-protection/SKILL.md` applies in full. No real identifier of either repository reaches the text or a snippet: no type, member, table, column, stored procedure, module, host, client or product name. The pattern is rewritten on the running example from the start. The client is never named or described beyond "an ERP".
- No invented metric, number or anecdote. A sentence about how the author works must be backed by something read in the repositories.
- Existing posts are linked, not repeated; their ids are in `src/blog/content/posts.ts`.

## Tasks

- [x] A1 (S1-S4) delegated, parallel writer
- [x] A2 (S1-S4) delegated, parallel writer
- [x] A3 (S1-S4) delegated, parallel writer
- [x] A4 (S1-S4) delegated, parallel writer
- [x] A5 (S1-S4) delegated, parallel writer
- [x] B1 (S1-S4) delegated, parallel writer
- [x] B2 (S1-S4) delegated, parallel writer
- [x] B3 (S1-S4) delegated, parallel writer
- [x] B4 (S1-S4) delegated, parallel writer
- [x] B5 (S1-S4) delegated, parallel writer
- [x] I1 (S2-S3) inline, parent: register the ten posts in `posts.ts`, the two series in `series.ts`, the entries in `public/llms-full.txt`; seam check across parts; confidentiality sweep; tsc, lint, build, drivers; commits

Route evidence: writer trigger (a), ten independent units with disjoint files (one new file each), each several hundred lines, launched together at the user's request (S4). Shared files belong to the parent (I1).

## Log

L1 (2026-12-04, user): "quiero que hagamos toda una serie de articulos o "curso", revisa si ya estamos preparados y quiero que lo enfoquemos en lo que manejo de tecnologias y como las uso, entonces quiero uno de .net api otro de blazor, por ahora iniciando con eso, una guia de como reducir codigo, construir facilmente, hacer que sea escalable, etc"
L2 (2026-12-04): readiness check. Series support exists (`src/blog/content/series.ts`). .NET API material is ample; Blazor has one source (Bg360, 21 `.razor` files). Guide format is new. Syllabus proposed.
L3 (2026-12-04, user): "si, ve con todas en paralelo"
L4 (2026-12-04): assumption, mine: Blazor is not added to the stack section in this feature; raised with the user at close.
L5 (2026-12-04): the ten writers returned. Syllabus premises that did not hold, written as the code shows: no Contracts project in either repository (a folder inside Application); Dapper only in the ERP, the author's product uses EF Core (A3 teaches Dapper and switches to EF Core for the cross-repository transaction); the test suite is EF Core InMemory with two files through HTTP (A4); neither API versions its routes (A5 drops versioning as a step and links the existing post); no base component in the Blazor app (B2 teaches the convention and the written template); tabs hold a RenderFragment, no registry (B3); permissions are role claims, no policies (B4).
L6 (2026-12-04): seam check by the parent. Unified across parts: titles ("API en .NET, parte N: …", "Blazor, parte N: …"), order id as int, `AddOrdersApplication`/`AddOrdersInfrastructure`, `StateConflictException`, `ApiResult<T>`, `AddUniformValidationErrors`, `UseMiddleware<ErrorMiddleware>`, `Workspace` tab service and `WorkTab` fields, `Session.Account`, `MainLayout`/`NavMenu`; `series` fields added to B2 and B3; mentions of the syllabus and of the client repository's size removed.
L7 (2026-12-04): confidentiality sweep. Token grep over the ten files: only the ordinary words "formulario" and "proveedor". Intersection of the 1,000 type names declared in both repositories with every capitalized identifier of the ten files: AuthController, DependencyInjection, Login, LoginRequest, MainLayout, Permission, Role, Routes, User (generic framework or template names).
L8 (2026-12-04): checks. tsc 0, lint 0, build ok. Drivers: blogfront 250/250, readstate 131/131, stack, routes, reading, typography 16/16, dark, disclosures, xp-interactive, figures passed; newspaper 8/8 after re-cutting the baselines (the front lists the new posts). Driver changes: readstate seeded duplicate neighbours when a post is both next and recommended (now de-duplicated); blogfront assumed the newest post always has a figure (the figure checks now run on the essays tab).
L9 (2026-12-04): open for the user: the newest post, a guide part, now leads the blog front without a figure; A3 states in public that the author's product uses EF Core while an older post is titled "No uso Entity Framework"; A4 recounted 740 [Fact] and 496 [InlineData] in DevManagerAPI, more than the 1,183 total the case study states for November.
