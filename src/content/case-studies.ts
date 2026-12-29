import type { CaseStudy } from '../types'

/**
 * CASOS DE ESTUDIO REALES — extraídos de sistemas en producción.
 * ───────────────────────────────────────────────────────────
 * Cada entrada representa un proyecto real con datos factuales
 * extraídos de la documentación técnica y decisiones de arquitectura.
 *
 * FÓRMULA para `impact`:
 * ✅ "Redujimos el tiempo de procesamiento de 48h a 5min (↓98%)"
 * ❌ "Mejoré el rendimiento"
 *
 * FÓRMULA para `problem`:
 * ✅ "10,000 facturas diarias con cuello de botella de 48h en pagos"
 * ❌ "No tenían sistema"
 */

export const caseStudies: CaseStudy[] = [
  // ═════════════════════════════════════════════════════════════════════════
  // PROYECTO 1 — Fintech de crédito de consumo (LOS)
  // Sistema de Originación de Crédito completo
  // ═════════════════════════════════════════════════════════════════════════
  {
    id: 'fabricas-credit-los',
    slug: 'sistema-originacion-credito-los',
    featured: true,
    lead: true,
    order: 1,

    title: 'Sistema de Originación de Crédito (LOS)',
    titleEn: 'Loan Origination System (LOS)',

    company: 'Fintech de crédito de consumo (NDA)',
    companyAnon: false,
    industry: 'Fintech / Crédito',

    period: '2025 – 2026',
    role: 'Arquitecto de Software / Desarrollador Full Stack',
    roleEn: 'Software Architect / Full Stack Developer',

    problem:
      'La empresa no contaba con un sistema digital de originación de crédito. Las solicitudes se procesaban de forma manual, tomando días en completarse, sin validación de identidad ni detección de fraude. Cada solicitud requería revisión humana sin automatización, generando demoras, errores de conciliación y exposición a suplantación de identidad.',
    problemEn:
      'The company had no digital loan origination system. Applications were processed manually, taking days to complete, with no identity verification or fraud detection. Each application required human review without automation, causing delays, reconciliation errors, and exposure to identity theft.',

    solution:
      'Diseñé y construí el sistema completo desde cero. En la capa de datos: DDL con 4 esquemas lógicos (cfg/cat/fab/aud), 30+ tablas transaccionales, máquina de estados de 23 estados, y 27 stored procedures optimizados. En la capa de servicios: API REST en .NET con Clean Architecture — repositorios por esquema, servicios por dominio funcional (Estudio, Tercero, OTP, Biometría) y controladores por canal (Admin/Tienda/Web/Handoff). Implementé el SOVI (Sistema Orquestador de Validación de Identidad) con patrón Strategy para verificación por bot de voz + validación manual, con motor de decisiones catalog-driven (sin if/switch hardcodeados). Integré detección de fraude con análisis biométrico de fotografías y un flujo completo de auditoría INSERT-ONLY. Más adelante hice configurable el proveedor de datos de riesgo mediante una interfaz de estrategia (`IContactDataProvider`) y un resolvedor que mapea por diccionario el proveedor configurado a su implementación —sumar un tercer proveedor es una clase nueva y un registro de inyección de dependencias, cero `if`—, detrás de un feature flag que funciona como kill switch sin redespliegue y con un stub de falla explícita para la rama cuyo mapeo semántico todavía no está definido: nunca aprueba ni niega en silencio, y nunca cae de vuelta al otro proveedor.',
    solutionEn:
      'Designed and built the complete system from scratch. Data layer: DDL with 4 logical schemas (cfg/cat/fab/aud), 30+ transactional tables, 23-state state machine, and 27 optimized stored procedures. Service layer: REST API in .NET with Clean Architecture — repositories per schema, services per functional domain (Study, ThirdParty, OTP, Biometrics), controllers per channel (Admin/Store/Web/Handoff). Implemented SOVI (Identity Validation Orchestrator System) with Strategy pattern for voice bot verification + manual validation, with a catalog-driven decision engine (no hardcoded if/switch). Integrated fraud detection with biometric photo analysis and a complete INSERT-ONLY audit trail. Later I made the risk-data provider configurable through a strategy interface (`IContactDataProvider`) and a resolver that maps the configured provider to its implementation by dictionary —adding a third provider is one new class and one dependency-injection registration, zero `if`— behind a feature flag that acts as a kill switch without redeployment, and with an explicit-fail stub for the branch whose semantic mapping is not defined yet: it never silently approves or denies, and never falls back to the other provider.',

    impact:
      'La API pasó de 8 archivos de prueba a 3.009 pruebas automatizadas en verde en ~10 semanas, con 0 fallos en cada gate de verificación. Sobre el mismo motor de flujo entregué un segundo canal de venta (autoservicio web) con 0 regresiones en el canal presencial. 114+ endpoints API en 6 capas BFF (Admin/Core/Tienda/Web/Handoff/Util). 27 stored procedures en producción. 23 estados de ciclo de vida de crédito con trazabilidad completa. Verificación de identidad automatizada vía bot de voz con plan B manual como ciudadano de primera clase. Auditoría inmutable de todas las operaciones. 474/474 pruebas verdes tras hacer configurable el proveedor de datos de riesgo, entregado como 3 PRs encadenados. Después rediseñé el espacio de trabajo del operador sobre cada caso: cada acción pasó a tener su propio diálogo en lugar de compartir uno genérico, entregado como 10 commits encadenados de no más de 400 líneas cada uno y cerrado con 23 requisitos y 117 escenarios verificados. Un endpoint administrativo reemplazó una operación que antes solo podía ejecutar un DBA, entregado como 3 PRs encadenados, con el permiso que lo protege demostrado a través de la tubería HTTP real y no de una llamada directa al método.',
    impactEn:
      'The API went from 8 test files to 3,009 passing automated tests in ~10 weeks, with 0 failures at every verification gate. On the same workflow engine I shipped a second sales channel (web self-service) with 0 regressions in the in-store channel. 114+ API endpoints across 6 BFF layers (Admin/Core/Store/Web/Handoff/Util). 27 stored procedures in production. 23-state loan lifecycle with full traceability. Automated identity verification via voice bot with manual Plan B as a first-class citizen. Immutable audit trail of all operations. 474/474 tests green after making the risk-data provider configurable, delivered as 3 chained PRs. I then redesigned the operator\'s case workspace so every action gets its own dialog instead of sharing a generic one, delivered as 10 chained commits of at most 400 lines each and closed with 23 requirements and 117 verified scenarios. An administrative endpoint replaced an operation only a DBA could previously run, delivered as 3 chained PRs, with its guarding permission proven through the real HTTP pipeline rather than a direct method call.',

    highlights: [
      { value: '3.009', valueEn: '3,009', label: 'pruebas automatizadas', labelEn: 'automated tests' },
      { value: '114+', label: 'endpoints en 6 capas BFF', labelEn: 'endpoints across 6 BFF layers' },
      { value: '23', label: 'estados del ciclo de crédito', labelEn: 'loan lifecycle states' },
    ],
    stack: ['.NET 8+', 'C#', 'Dapper', 'SQL Server', 'Clean Architecture', 'REST API', 'JWT', 'Strategy Pattern'],
    architectureDiagram: 'Arquitectura en 3 capas: BFFs (Admin/Tienda/Web/Handoff/Util) → Domain Services (Estudio, Tercero, OTP, Biometría) → Repositories por Schema (cfg/cat/fab/aud). Cada BFF inyecta los mismos servicios de dominio. Sin duplicación entre canales.',
    hasNDA: true,
    tags: ['fintech', 'architecture', 'fullstack', 'los', 'ddd', 'dotnet', 'strategy', 'feature-flags'],
  },

  // ═════════════════════════════════════════════════════════════════════════
  // PROYECTO 2 — SOVI (Sistema Orquestador de Validación de Identidad)
  // Módulo de verificación biométrica + bot de voz
  // ═════════════════════════════════════════════════════════════════════════
  {
    id: 'sovi-identity-verification',
    slug: 'sistema-orquestador-validacion-identidad',
    featured: true,
    order: 5,

    title: 'SOVI — Sistema Orquestador de Validación de Identidad',
    titleEn: 'SOVI — Identity Validation Orchestrator System',

    company: 'Fintech de crédito de consumo (NDA)',
    companyAnon: false,
    industry: 'Fintech / Seguridad',

    period: '2026',
    role: 'Arquitecto de Software',
    roleEn: 'Software Architect',

    problem:
      'El sistema de originación de crédito (LOS) requería validar la identidad del cliente en tiempo real mientras estaba activo en el flujo de solicitud. Sin esta validación, el riesgo de suplantación de identidad era crítico. Necesitaba un sistema que funcionara tanto automatizado (bot de voz) como con respaldo manual, con trazabilidad completa de cada intento.',
    problemEn:
      'The loan origination system (LOS) needed to validate borrower identity in real-time while the client was active in the application flow. Without this validation, the risk of identity theft was critical. It needed to work both automated (voice bot) and with manual backup, with full traceability of each attempt.',

    solution:
      'Diseñé el SOVI con tres tablas especializadas (catálogo de diagnósticos, campañas por estudio, intentos con biometría). Implementé el patrón Strategy con dos estrategias: BotValidacionStrategy (automático vía bot de voz) y ManualValidacionStrategy (asesor humano como plan B). El motor de decisiones no tiene if/switch hardcodeados — cada diagnóstico del bot dispara una AccionSistema desde el catálogo en base de datos. Cada intento registra timestamps, URL de audio y datos biométricos para auditoría completa.',
    solutionEn:
      'Designed SOVI with three specialized tables (diagnosis catalog, campaigns per study, attempts with biometrics). Implemented the Strategy pattern with two strategies: BotValidacionStrategy (automatic via voice bot) and ManualValidacionStrategy (human advisor as Plan B). The decision engine has no hardcoded if/switch — each bot diagnosis triggers a SystemAction from the database catalog. Each attempt logs timestamps, audio URL, and biometric data for complete audit trail.',

    impact:
      'Validación de identidad en tiempo real sin intervención humana en el flujo estándar. Plan B manual como ciudadano de primera clase (no un fallback after-thought). Motor de decisiones catalog-driven: agregar nuevos diagnósticos no requiere cambios de código. Trazabilidad completa por estudio con 10+ diagnósticos de bot categorizados. Cuando el bot agota sus intentos sin respuesta, el caso escala a soporte humano en lugar de quedar en un punto muerto.',
    impactEn:
      'Real-time identity validation without human intervention in the standard flow. Manual Plan B as a first-class citizen (not a fallback after-thought). Catalog-driven decision engine: adding new diagnoses requires no code changes. Full traceability per study with 10+ categorized bot diagnoses. When the bot exhausts its attempts with no answer, the case escalates to human support instead of dead-ending.',

    highlights: [
      { value: '2', label: 'estrategias: bot de voz y manual', labelEn: 'strategies: voice bot and manual' },
      { value: '10+', label: 'diagnósticos de bot catalogados', labelEn: 'catalogued bot diagnoses' },
      { value: '3', label: 'tablas especializadas', labelEn: 'purpose-built tables' },
    ],
    stack: ['.NET', 'C#', 'SQL Server', 'Strategy Pattern', 'REST API'],
    architectureDiagram: 'Strategy Pattern: IValidacionStrategy → BotValidacionStrategy + ManualValidacionStrategy. Motor de decisiones catalog-driven: cat.CatalogoDiagnosticosBot.AccionSistema determina el flujo. Cada intento registra timestamp + UrlAudio + biometría en fab.IntentosValidacionBot.',
    hasNDA: true,
    tags: ['identity', 'security', 'architecture', 'fintech', 'strategy-pattern'],
  },

  // ═════════════════════════════════════════════════════════════════════════
  // PROYECTO 3 — ApiDatacreditoV2 — Buró de Crédito
  // API de consulta a centrales de riesgo
  // ═════════════════════════════════════════════════════════════════════════
  {
    id: 'datacredito-api',
    slug: 'api-buro-credito-datacredito',
    featured: true,
    order: 4,

    title: 'API de Integración con Burós de Crédito — Datacredito',
    titleEn: 'Credit Bureau Integration API — Datacredito',

    company: 'Baguer Software',
    companyAnon: false,
    industry: 'Fintech / Riesgo Crediticio',

    period: '2024 – 2025',
    role: 'Desarrollador Backend',
    roleEn: 'Backend Developer',

    problem:
      'El proceso de consulta a centrales de riesgo (Datacredito) requería integración manual con formatos legacy. Las consultas tardaban más de 3 segundos en promedio por falta de índices optimizados, las credenciales de cada servicio estaban hardcodeadas en código y archivos de configuración dispersos, y cuando una consulta fallaba no había forma de saber si el problema era del proveedor, de la red, o de los datos de entrada. Sin trazabilidad: cero registro de respuestas, cero auditoría de fallos, cero posibilidad de reproducir un error reportado por un usuario.',
    problemEn:
      'The credit bureau query process (Datacredito) required manual integration with legacy formats. Queries took over 3 seconds on average due to missing optimized indexes, each service\'s credentials were hardcoded in code and scattered across config files, and when a query failed there was no way to know if the problem was the provider, the network, or the input data. Zero traceability: no response logging, no failure audit, no way to reproduce a user-reported error.',

    solution:
      'Construí una API REST en .NET 8 con Dapper + SQL Server. Para la resiliencia: Polly con circuit breaker (separa fallos del proveedor del resto del sistema) + retry policy exponencial. Para las credenciales: diseñé un patrón de CredentialFactory con interfaz ICredentialProvider (las credenciales se consultan desde base de datos, no del código), con caché por servicio y expiración automática — agregar un nuevo proveedor es una fila en una tabla, no un cambio de código. Para la trazabilidad: middleware de request/response logging con sanitización de campos sensibles (números de documento, claves), Serilog con tres pipelines (consola + archivo + base de datos), y el patrón always-register que persiste el resultado de cada consulta con su campo FueExitoso tanto en éxito como en fallo. Arquitectura en 3 capas (Web/Data/Common) con inyección de dependencias, optimización de índices en las tablas de historial, y procedimientos almacenados específicos por cada uno de los 5 servicios del proveedor (Preselecta, CrossCore, Historia, Evidente, Reconocer).',
    solutionEn:
      'Built a REST API in .NET 8 with Dapper + SQL Server. For resilience: Polly with circuit breaker (isolates provider failures from the rest of the system) + exponential retry policy. For credentials: designed a CredentialFactory pattern with an ICredentialProvider interface (credentials are queried from the database, not from code), with per-service caching and automatic expiration — adding a new provider is a row in a table, not a code change. For traceability: request/response logging middleware with sensitive field sanitization (document numbers, keys), Serilog with three pipelines (console + file + database), and the always-register pattern that persists every query result with its FueExitoso field for both success and failure. 3-layer architecture (Web/Data/Common) with dependency injection, index optimization on history tables, and specific stored procedures for each of the 5 provider services (Preselecta, CrossCore, Historia, Evidente, Reconocer).',

    impact:
      'Reducción drástica de tiempos de consulta (de 3+ segundos a sub-segundo) mediante índices optimizados y caché de credenciales. CredentialFactory centralizado: cero duplicación de claves, agregar un nuevo proveedor sin desplegar código. Resiliencia operativa: circuit breaker aísla fallos del proveedor sin afectar otras integraciones. Trazabilidad completa: cada consulta queda registrada con su respuesta real del proveedor — cuando un analista reporta un fallo, se reproduce en segundos abriendo la tabla de auditoría. Patrón always-register: FueExitoso=true/false para todos los servicios, sin excepciones. Arquitectura preparada para migración a .NET 10 sin cambios estructurales.',
    impactEn:
      'Drastic query time reduction (from 3+ seconds to sub-second) through optimized indexes and credential caching. Centralized CredentialFactory: zero key duplication, adding a new provider without deploying code. Operational resilience: circuit breaker isolates provider failures without affecting other integrations. Complete traceability: every query is logged with its real provider response — when an analyst reports a failure, it is reproduced in seconds by opening the audit table. Always-register pattern: FueExitoso=true/false for all services, no exceptions. Architecture ready for .NET 10 migration without structural changes.',

    highlights: [
      { value: '<1 s', label: 'por consulta (antes 3 s+)', labelEn: 'per query (was 3 s+)' },
      { value: '0', label: 'credenciales en código', labelEn: 'credentials in code' },
      { value: '100%', label: 'consultas con registro de auditoría', labelEn: 'queries with an audit record' },
    ],
    stack: ['.NET 8', 'C#', 'Dapper', 'SQL Server', 'Polly', 'Serilog', 'JWT', 'REST API', 'Strategy Pattern', 'Factory Pattern'],
    architectureDiagram:
      'Flujo: Cliente → [Controller] → [CredentialFactory] → ICredentialProvider (BD) → Token con caché por servicio\n                                              ↓\n                                     [Polly: retry + circuit breaker]\n                                              ↓\n                                     [5 Servicios del proveedor]\n                                              ↓\n                          Preselecta | CrossCore | Historia | Evidente | Reconocer\n                                              ↓\n                                     [Dapper] → SQL Server (con índices optimizados)\n                                              ↓\n                                     [Always-Register: FueExitoso + response payload]\n                                              ↓\n                                     [Serilog: console + file + BD] ← auditoría completa',
    hasNDA: true,
    tags: ['fintech', 'api', 'backend', 'resilience', 'dotnet', 'credentials', 'audit'],
  },

  // ═════════════════════════════════════════════════════════════════════════
  // PROYECTO 4 — Extensión de Nóminas para Cadena de Franquicias
  // Sistema de generación de documentos de nómina
  // ═════════════════════════════════════════════════════════════════════════
  {
    id: 'nominas-franquicias',
    slug: 'extension-plantillas-nomina-franquicias',
    featured: true,
    order: 11,

    title: 'Sistema de Nómina — Generación de Documentos para Franquicias',
    titleEn: 'Payroll System — Document Generation for Franchise Chain',

    company: 'Baguer Software',
    companyAnon: false,
    industry: 'ERP / RRHH',

    period: '2025 – 2026',
    role: 'Desarrollador Full Stack',
    roleEn: 'Full Stack Developer',

    problem:
      'El ERP manejaba 45+ tipos de nómina (contratos, terminaciones, cartas) con rutas de documentos estáticas. Una cadena de franquicias de tiendas de ropa requería 3 nuevos tipos de nómina (Comercial, Administrativa, Temporada) con sus propias plantillas Crystal Reports, pero el sistema existente usaba rutas compartidas que no permitían personalización por tipo.',
    problemEn:
      'The ERP handled 45+ payroll types (contracts, terminations, letters) with static document routes. A clothing franchise chain required 3 new payroll types (Commercial, Administrative, Seasonal) with their own Crystal Reports templates, but the existing system used shared routes that did not allow per-type customization.',

    solution:
      'Extendí el sistema de enrutamiento de documentos del CRM para soportar los 3 nuevos tipos de nómina de la cadena de franquicias. Modifiqué el controlador para actualizar la lógica de enrutamiento dinámico: añadí los IDs 46/47/48 al array de nóminas por cuotas, agregué casos específicos en el método de resolución de nombres, y creé 21 archivos .rpt (7 por nómina) en una nueva carpeta dedicada. Todo siguiendo el patrón existente sin afectar las 45+ nóminas legacy.',
    solutionEn:
      'Extended the CRM document routing system to support the 3 new franchise chain payroll types. Modified the controller to update dynamic routing logic: added IDs 46/47/48 to the installments array, added specific cases in the name resolution method, and created 21 .rpt files (7 per payroll type) in a new dedicated folder. All following the existing pattern without affecting 45+ legacy payroll types.',

    impact:
      'Extensión no-invasiva: 0 breaks en nóminas legacy. 21 plantillas Crystal Reports organizadas por tipo de nómina. Patrón reusable para futuros tipos de contrato. Sistema de enrutamiento dinámico probado con 48 tipos de nómina.',
    impactEn:
      'Non-invasive extension: zero breaks in legacy payroll types. 21 Crystal Reports templates organized by payroll type. Reusable pattern for future contract types. Dynamic routing system tested with 48 payroll types.',

    highlights: [
      { value: '48', label: 'tipos de nómina enrutados', labelEn: 'payroll types routed' },
      { value: '21', label: 'plantillas de reporte', labelEn: 'report templates' },
      { value: '0', label: 'roturas en nóminas existentes', labelEn: 'breaks in existing payrolls' },
    ],
    stack: ['C#', '.NET Framework', 'Crystal Reports', 'SQL Server', 'ERP'],
    hasNDA: true,
    tags: ['erp', 'crm', 'reports', 'dotnet', 'payroll'],
  },

  // ═════════════════════════════════════════════════════════════════════════
  // PROYECTO 5 — apiquac Admin Module
  // UI/UX realignment para sistema de originación de crédito
  // ═════════════════════════════════════════════════════════════════════════
  {
    id: 'apiquac-admin-ui',
    slug: 'admin-module-realignment-los',
    featured: true,
    order: 12,

    title: 'Arquitectura UI para Módulo Administrativo de LOS',
    titleEn: 'UI Architecture for LOS Admin Module',

    company: 'Baguer Software',
    companyAnon: false,
    industry: 'Fintech / SaaS',

    period: '2026',
    role: 'Arquitecto Frontend',
    roleEn: 'Frontend Architect',

    problem:
      'La API V2 del sistema de originación de crédito tenía dominios backend bien estructurados (AUD, CAT, CFG, FAB), pero la interfaz de administración no reflejaba esta separación. El monitoreo en tiempo real (auditoría, colas de crédito) estaba mezclado con la configuración CRUD (catálogos, reglas de negocio), creando una experiencia confusa para el operador.',
    problemEn:
      'The V2 API of the loan origination system had well-structured backend domains (AUD, CAT, CFG, FAB), but the admin interface did not reflect this separation. Real-time monitoring (audit, credit queues) was mixed with CRUD configuration (catalogs, business rules), creating a confusing operator experience.',

    solution:
      'Diseñé la reestructuración del módulo Admin en dos macro-módulos: "Panel de Control" (dashboard de monitoreo consumiendo endpoints AUD + FAB read-only) y "Módulo Administrar" (interfaz tipo navegador con tabs: Catálogos/CAT, Workflow/CFG, Operación/FAB). Mapeé cada área del backend a su macro-módulo correspondiente, delegando la gestión de roles/permisos a la aplicación host. La navegación refleja la arquitectura limpia del backend.',
    solutionEn:
      'Designed the restructuring of the Admin module into two macro-modules: "Panel de Control" (monitoring dashboard consuming AUD + FAB read-only endpoints) and "Módulo Administrar" (browser-like interface with tabs: Catalogs/CAT, Workflow/CFG, Operations/FAB). Mapped each backend area to its corresponding macro-module, delegating role/permission management to the host application. Navigation reflects the clean backend architecture.',

    impact:
      'Separación clara de responsabilidades UI (monitoreo vs. configuración). Arquitectura escalable: agregar nuevas capacidades solo requiere crear un nuevo tab en el macro-módulo correspondiente. Sin duplicación de lógica de permisos. Consistencia con la arquitectura limpia del backend.',
    impactEn:
      'Clear separation of UI responsibilities (monitoring vs. configuration). Scalable architecture: adding new capabilities only requires creating a new tab in the corresponding macro-module. No permission logic duplication. Consistency with the clean backend architecture.',

    highlights: [
      { value: '2', label: 'macro-módulos: monitoreo y configuración', labelEn: 'macro-modules: monitoring and configuration' },
      { value: '3', label: 'pestañas, una por área del backend', labelEn: 'tabs, one per backend area' },
      { value: '0', label: 'lógica de permisos duplicada', labelEn: 'duplicated permission logic' },
    ],
    stack: ['React', 'TypeScript', 'REST API', 'UI Architecture'],
    hasNDA: true,
    tags: ['frontend', 'architecture', 'ui', 'fintech'],
  },

  // ═════════════════════════════════════════════════════════════════════════
  // PROYECTO 6 — Portfolio Personal (público)
  // ═════════════════════════════════════════════════════════════════════════
  {
    id: 'portfolio-hybrid',
    slug: 'portfolio-arquitectura-hibrida',
    featured: true,
    order: 14,

    title: 'Portfolio con Arquitectura Híbrida (React 19 + Vite)',
    titleEn: 'Hybrid Architecture Portfolio (React 19 + Vite)',

    company: 'Proyecto Personal',
    companyAnon: false,
    industry: 'Desarrollo Web',

    period: '2026 – Presente',
    role: 'Desarrollador Frontend y Diseñador',
    roleEn: 'Frontend Developer & Designer',

    problem:
      'Los portfolios de desarrolladores muestran código pero no el impacto de negocio. Depender exclusivamente de la API de GitHub para mostrar proyectos oculta el trabajo más valioso: sistemas privados empresariales bajo NDA. Necesitaba una plataforma que vendiera ingeniería, no solo repositorios públicos.',
    problemEn:
      'Developer portfolios show code but not business impact. Relying exclusively on the GitHub API to showcase projects hides the most valuable work: private enterprise systems under NDA. I needed a platform that sells engineering, not just public repositories.',

    solution:
      'Diseñé una arquitectura híbrida: capa de contenido curado (casos de estudio en TypeScript con formato STAR, experiencia laboral, blog) como fuente principal de verdad, y API de GitHub como widget secundario de actividad. Implementé i18n nativo (ES/EN), design system editorial pixel-art con sombras pixeladas y tipografía de periódico, y animaciones con Framer Motion. Construido con React 19 + Vite + TypeScript + Tailwind CSS v4. Sobre esa base sumé un segundo tema seleccionable por `data-theme` —del periódico editorial a un escritorio interactivo estilo XP— con un WindowManager que es dueño de cada rectángulo, clamp y orden Z: ventanas arrastrables, redimensionado por 8 asas, menú de inicio, barra de tareas con bandeja de utilidades, pestañas dentro de una misma ventana y una ventana de ayuda fuera del registro visible. También traté la visibilidad ante motores de AI como ingeniería medible: datos estructurados JSON-LD, `llms.txt` y `llms-full.txt`, con los que una auditoría GEO automatizada pasó de 58 a 83/100.',
    solutionEn:
      'Designed a hybrid architecture: curated content layer (STAR-format case studies in TypeScript, work experience, blog) as the primary source of truth, and GitHub API as a secondary activity widget. Implemented native i18n (ES/EN), pixel-art editorial design system with pixel shadows and newspaper typography, and Framer Motion animations. Built with React 19 + Vite + TypeScript + Tailwind CSS v4. On top of that I added a second theme selected through `data-theme` —from the editorial newspaper to an interactive XP-style desktop— driven by a WindowManager that owns every rect, clamp and z-order: draggable windows, 8-handle resizing, a Start menu, a taskbar with a utilities tray, tabs inside a single window, and a Help window kept out of the visible registry. I also treated visibility to AI engines as measurable engineering: JSON-LD structured data plus `llms.txt` and `llms-full.txt`, which took an automated GEO audit from 58 to 83/100.',

    impact:
      'Arquitectura que prioriza el impacto de negocio sobre el código fuente. Casos de estudio con NDA sin exponer información confidencial. i18n nativo sin librerías externas. Design system propio que diferencia visualmente de portfolios genéricos. Agregar un caso de estudio = 1 objeto TypeScript. El escritorio XP se construyó con TDD estricto contra un driver Playwright versionado —100/100 verificaciones, RED antes que GREEN en cada unidad de trabajo—, y un segundo driver versionado compara el tema periódico píxel a píxel en 4 viewports × 2 idiomas contra líneas base versionadas: exige 0 píxeles de diferencia, así que el diseño editorial no puede desviarse mientras evoluciona el segundo tema.',
    impactEn:
      'Architecture that prioritizes business impact over source code. NDA-compliant case studies without exposing confidential information. Native i18n without external libraries. Custom design system that visually stands out from generic portfolios. Adding a case study = 1 TypeScript object. The XP desktop was built with strict TDD against a committed Playwright driver —100/100 checks, RED before GREEN on every work unit— and a second committed driver pixel-diffs the newspaper theme across 4 viewports × 2 locales against committed baselines: it demands 0 differing pixels, so the editorial design cannot drift while the second theme evolves.',

    highlights: [
      { value: '100/100', label: 'verificaciones del escritorio XP', labelEn: 'XP desktop checks' },
      { value: '0 px', label: 'de diferencia tolerada', labelEn: 'of tolerated difference' },
      { value: '4 × 2', label: 'viewports × idiomas comparados', labelEn: 'viewports × languages compared' },
    ],
    stack: ['React 19', 'TypeScript', 'Vite', 'Tailwind CSS v4', 'Framer Motion', 'GitHub API', 'Playwright'],
    githubUrl: 'https://github.com/Ewin24',
    hasNDA: false,
    tags: ['frontend', 'portfolio', 'architecture', 'react', 'testing', 'tdd', 'design-system'],
  },

  // ═════════════════════════════════════════════════════════════════════════
  // PROYECTO INTERMEDIO — API Centralizada de Comunicaciones (Infobip)
  // Unifica envío de email en 4 capas, 7 controladores, 8 cuentas multi-tenant
  // ═════════════════════════════════════════════════════════════════════════
  {
    id: 'infobip-email-api',
    slug: 'api-centralizada-comunicaciones-infobip',
    featured: true,
    order: 7,

    title: 'API Centralizada de Comunicaciones por Email — Infobip como Proveedor Único',
    titleEn: 'Centralized Email Communications API — Infobip as Single Provider',

    company: 'la empresa',
    companyAnon: true,
    industry: 'Communications / SaaS B2B',

    period: '2024',
    role: 'Arquitecto Backend / Diseñador de APIs',
    roleEn: 'Backend Architect / API Designer',

    problem:
      'La empresa operaba con 5 silos independientes de envío de emails: cada sistema (ERP, CRM, portal de proveedores, sistema de originación de crédito, portal de empleados) llamaba directo al proveedor con sus propias credenciales, su propia lógica de retry, y su propio formato. Cuando un email no llegaba, el tiempo medio de diagnóstico era de 30 minutos — había que revisar logs en 5 servidores distintos, identificar cuál de los 8 buzones falló, y reconstruir la petición a mano. Los nombres de stored procedures internos (prefijo sp_ interno) filtraban contexto de negocio en logs compartidos con proveedores externos, comprometiendo la separación de responsabilidades. Cero trazabilidad cross-system: no se podía responder "¿cuántos emails se enviaron a proveedores en las últimas 24 horas?" sin escribir una query nueva cada vez.',
    problemEn:
      'The company operated with 5 independent email sending silos: each system (ERP, CRM, supplier portal, loan origination system, employee portal) called the provider directly with its own credentials, its own retry logic, and its own format. When an email did not arrive, the average diagnosis time was 30 minutes — logs had to be reviewed across 5 different servers, identify which of the 8 mailboxes failed, and reconstruct the request manually. Internal stored procedure name prefixes leaked business context into logs shared with external providers, compromising responsibility separation. Zero cross-system traceability: it was not possible to answer "how many emails were sent to suppliers in the last 24 hours?" without writing a new query each time.',

    solution:
      'Diseñé una API REST unificadora en .NET 8 con Clean Architecture estricta en 4 capas (Api / Application / Domain / Infrastructure). En la capa de Dominio definí la interfaz IEmailProvider con un único método EnviarCorreoConAdjuntosAsync, abstracta sobre cualquier proveedor. En la capa de Application implementé el EmailService que orquesta: validación, plantillas por contexto, persistencia de la transacción con GUID propio antes de llamar al proveedor, y reintento exponencial. En Infrastructure implementé el adaptador InfobipProvider con HttpClient tipado y Polly para circuit breaker. Las 8 cuentas multi-tenant se configuran en appsettings.json con nombres genéricos por contexto de negocio (no por sistema origen), permitiendo ruteo por contexto sin hardcodear. Cada transacción de email se persiste con un GUID como identidad propia — el nuestro, no el del proveedor — trazable desde el log de aplicación hasta la respuesta HTTP. Serilog con 3 pipelines (consola + archivo rotativo + tabla de auditoría en BD) con sanitización de adjuntos, PII y credenciales. Implementé el patrón de plantilla-por-contexto: cada tipo de email (notificación a proveedor, recordatorio a cliente, alerta interna) tiene su template con tokens tipados en lugar de string interpolation, eliminando errores de placeholder.',
    solutionEn:
      'Designed a unifying REST API in .NET 8 with strict Clean Architecture in 4 layers (Api / Application / Domain / Infrastructure). In the Domain layer I defined the IEmailProvider interface with a single EnviarCorreoConAdjuntosAsync method, abstract over any provider. In the Application layer I implemented the EmailService that orchestrates: validation, per-context templates, transaction persistence with its own GUID before calling the provider, and exponential retry. In Infrastructure I implemented the InfobipProvider adapter with typed HttpClient and Polly for circuit breaker. The 8 multi-tenant accounts are configured in appsettings.json with generic names per business context (not per source system), enabling context-based routing without hardcoding. Each email transaction is persisted with a GUID as its own identity — ours, not the provider\'s — traceable from the application log to the HTTP response. Serilog with 3 pipelines (console + rotating file + audit table in DB) with sanitization of attachments, PII, and credentials. Implemented the per-context template pattern: each email type (supplier notification, customer reminder, internal alert) has its template with typed tokens instead of string interpolation, eliminating placeholder errors.',

    impact:
      'Tiempo medio de diagnóstico de email no entregado: de 30 minutos a 5 segundos (búsqueda por GUID en la tabla de auditoría). Cero credenciales hardcodeadas: las 8 cuentas viven en BD con encriptación, rotables sin redeploy. Cambio de proveedor de email: de "reescribir 5 integraciones" a "implementar un nuevo IEmailProvider" — medido en horas, no semanas. Cero emails huérfanos: cada transacción tiene estado persistido antes de llamar al proveedor, no se pierde traceability si el request falla a mitad de camino. Logs de proveedor compartidos sin filtrar contexto de negocio: nombres de sp_ internos ofuscados, prefijos de negocio en mensajes de log removidos. 7 controladores REST (uno por canal de consumo: admin, suppliers, employees, batch, webhooks, monitoring, admin-tools) consumiendo el mismo servicio de aplicación — cero duplicación de lógica entre canales.',
    impactEn:
      'Average diagnosis time for undelivered email: from 30 minutes to 5 seconds (GUID search in the audit table). Zero hardcoded credentials: the 8 accounts live in the DB with encryption, rotatable without redeploy. Email provider change: from "rewrite 5 integrations" to "implement a new IEmailProvider" — measured in hours, not weeks. Zero orphan emails: every transaction has persisted state before calling the provider, no traceability loss if the request fails mid-way. Shared provider logs without leaking business context: internal sp_ names obfuscated, business prefixes in log messages removed. 7 REST controllers (one per consumption channel: admin, suppliers, employees, batch, webhooks, monitoring, admin-tools) consuming the same application service — zero logic duplication between channels.',

    highlights: [
      { value: '5 s', label: 'para diagnosticar un email (antes 30 min)', labelEn: 'to diagnose one email (was 30 min)' },
      { value: '8', label: 'cuentas sin credenciales en código', labelEn: 'accounts with no credentials in code' },
      { value: '7', label: 'canales sobre un mismo servicio', labelEn: 'channels on one service' },
    ],
    stack: ['.NET 8', 'C#', 'Clean Architecture', 'Infobip Email API', 'Dapper', 'SQL Server', 'Serilog', 'Polly', 'Azure Blob Storage', 'JWT'],
    architectureDiagram:
      '4 Capas de Clean Architecture:\n[API: 7 Controllers] → [Application: EmailService + retry + audit] → [Domain: IEmailProvider + entities] → [Infrastructure: InfobipProvider + AzureBlobStorage]\n\nFlujo de transacción:\nController → GUID generado → Persist en BD (estado: Pending) → EmailService → IEmailProvider → Infobip API → respuesta → actualizar BD (estado: Sent/Failed) → Serilog (3 pipelines)\n\nMulti-tenant: 8 cuentas en BD indexadas por contexto de negocio (no por sistema origen). Ruteo automático sin hardcodear.',
    hasNDA: true,
    tags: ['api', 'architecture', 'clean-architecture', 'dotnet', 'communications', 'integration', 'multi-tenant', 'audit'],
  },

  // ═════════════════════════════════════════════════════════════════════════
  // PROYECTO 8 — Harmony-Music (Open Source)
  // Mantenedor independiente de app Flutter de música streaming
  // ═════════════════════════════════════════════════════════════════════════
  {
    id: 'harmony-music-oss',
    slug: 'harmony-music-flutter-open-source-maintainer',
    featured: true,
    order: 10,

    title: 'Harmony-Music — Mantenedor de App Flutter Open Source de Música Multiplataforma',
    titleEn: 'Harmony-Music — Maintainer of Cross-Platform Flutter Open Source Music App',

    company: 'Harmony-Music (Fork OSS)',
    companyAnon: false,
    industry: 'Open Source / Mobile & Desktop',

    period: '2026 – Presente',
    role: 'Mantenedor Open Source & Desarrollador Flutter',
    roleEn: 'Open Source Maintainer & Flutter Developer',

    problem:
      'El creador original marcó el repositorio como "no mantenido" en diciembre 2025, dejando una app Flutter cross-platform (Android, Windows, Linux) con dependencias abandonadas (ionicons roto con Dart 3.12), flags de migrador de Gradle sin limpiar, código que crasheaba en runtime (RangeError por indexWhere devolviendo -1), y sin herramientas de debugging. La app usaba una API no documentada (InnerTube de YouTube Music) que cambiaba sin aviso, rompiendo búsquedas y bucketing de resultados.',
    problemEn:
      'The original creator marked the repository as "unmaintained" in December 2025, leaving a cross-platform Flutter app (Android, Windows, Linux) with abandoned dependencies (ionicons broken with Dart 3.12), leftover Gradle migrator flags, code that crashed at runtime (RangeError from indexWhere returning -1), and no debugging tools. The app used an undocumented API (YouTube Music InnerTube) that changed without notice, breaking search and result bucketing.',

    solution:
      'Apliqué una metodología de triage en 4 fases: (1) Build primero — Gradle 8.14, AGP 8.11.1, Kotlin 2.2.20 con DSL moderno, removí flags del migrador, migré a Flutter built-in Kotlin. (2) Deprecaciones — 19 commits reemplazando withOpacity por withValues(alpha:), Color.value por toARGB32(), ThemeData getters por colorScheme, removí ionicons. (3) Runtime — reescribí el bucketing de búsqueda para responder al nuevo formato plano de InnerTube (24/25 resultados caían en buckets huérfanos), agregué guardas de indexWhere, mejoré el logging estructurado de HTTP. (4) Tooling — construí un ResponseRecorder que captura respuestas crudas a disco y un logger con colores ANSI para inspeccionar cambios de API offline. La arquitectura de audio usa just_audio + media_kit + audio_service + SMTC para cubrir 3 plataformas con una sola API Dart.',
    solutionEn:
      'Applied a 4-phase triage methodology: (1) Build first — Gradle 8.14, AGP 8.11.1, Kotlin 2.2.20 with modern DSL, removed migrator flags, migrated to Flutter built-in Kotlin. (2) Deprecations — 19 commits replacing withOpacity with withValues(alpha:), Color.value with toARGB32(), ThemeData getters with colorScheme, removed ionicons. (3) Runtime — rewrote search bucketing to handle the new flat InnerTube format (24/25 results fell into orphan buckets), added indexWhere guards, improved structured HTTP logging. (4) Tooling — built a ResponseRecorder that captures raw responses to disk and a logger with ANSI colors to inspect API changes offline. The audio architecture uses just_audio + media_kit + audio_service + SMTC to cover 3 platforms with a single Dart API.',

    impact:
      '~36 commits en 3 días que llevaron la app de "no compila" a "release v1.12.2" con toolchain moderno. Búsqueda funcional con nuevo formato de InnerTube (clasificación por pageType, top 10 por bucket). Build limpio con Flutter 3.44+. Audio funcional en 3 plataformas con engines separados pero API unificada. Documentación completa (setup, contributing, API surface map, Postman collection). App mantenida activamente en GitHub con releases y changelog.',
    impactEn:
      '~36 commits in 3 days that took the app from "does not compile" to "release v1.12.2" with modern toolchain. Working search with new InnerTube format (pageType classification, top 10 per bucket). Clean build with Flutter 3.44+. Working audio on 3 platforms with separate engines but unified API. Complete documentation (setup, contributing, API surface map, Postman collection). Actively maintained app on GitHub with releases and changelog.',

    highlights: [
      { value: '~36', label: 'commits en 3 días', labelEn: 'commits in 3 days' },
      { value: 'v1.12.2', label: 'publicada desde "no compila"', labelEn: 'released from "does not build"' },
      { value: '3', label: 'plataformas con audio funcional', labelEn: 'platforms with working audio' },
    ],
    stack: ['Flutter 3.44+', 'Dart', 'GetX', 'just_audio', 'media_kit', 'audio_service', 'youtube_explode_dart', 'Hive', 'Dio', 'JNI'],
    architectureDiagram: 'Capa de UI (GetX controllers) → Capa de Servicios (MusicService/InnerTube, StreamService/youtube_explode, AudioHandler/audio_service) → Storage local (Hive boxes: AppPrefs, SongsCache, SongDownloads, SongsUrlCache) → Engines de audio: just_audio (Android/ExoPlayer) + just_audio_media_kit (Windows/Linux/mpv) + SMTC (Windows media keys). Aíslates para URL fetch. Debug overlay con ResponseRecorder + structured logger.',
    githubUrl: 'https://github.com/Ewin24/Harmony-Music',
    hasNDA: false,
    tags: ['flutter', 'open-source', 'oss', 'maintenance', 'mobile', 'desktop', 'audio', 'build', 'api-resilience'],
  },

  // ═════════════════════════════════════════════════════════════════════════
  // PROYECTO 7 — STARSOL (SaaS Riesgos Financieros)
  // Plataforma B2B para el sector solidario
  // ═════════════════════════════════════════════════════════════════════════
  {
    id: 'starsol-saas',
    slug: 'starsol-saas-riesgos-financieros',
    featured: true,
    order: 6,

    title: 'STARSOL — Plataforma SaaS para Gestión Integral de Riesgos',
    titleEn: 'STARSOL — SaaS Platform for Integrated Risk Management',

    company: 'STARSOL',
    companyAnon: false,
    industry: 'Fintech / Riesgos',

    period: '2024 – Presente',
    role: 'Arquitecto de Software Cloud & Desarrollador Independiente',
    roleEn: 'Cloud Software Architect & Independent Developer',

    problem:
      'Las entidades del sector solidario (cooperativas, fondos de empleados) enfrentaban procesos manuales para la gestión de riesgos SARLAFT, SARC y SIAR, con flujos de originación de crédito y monitoreo normativo sin digitalizar. El servidor web monolítico se convertía en cuello de botella al procesar archivos financieros pesados de forma sincrónica, degradando la experiencia del usuario.',
    problemEn:
      'Entities in the solidarity sector (cooperatives, employee funds) faced manual processes for SARLAFT, SARC, and SIAR risk management, with undigitized loan origination flows and regulatory monitoring. The monolithic web server became a bottleneck when processing heavy financial files synchronously, degrading the user experience.',

    solution:
      'Diseñé y construí STARSOL desde cero como plataforma SaaS B2B en PHP con Laravel, implementando una arquitectura asíncrona con 3 background workers que procesan jobs simultáneamente, desacoplando completamente la carga de archivos del hilo principal del servidor web. Para la gestión avanzada de archivos, desarrollé una aplicación cliente en .NET MAUI con capacidad offline que se sincroniza con el backend en la nube. A nivel de infraestructura, aprovisioné entornos de alta disponibilidad en AWS con prácticas CI/CD, garantizando escalabilidad para el procesamiento de datos financieros sensibles. En la v2 construí un módulo dedicado de ingesta regulatoria ADA/SICSES cuyo CsvStructureValidator detecta marcador, separador y fila de encabezado antes de validar —cuenta la fila de encabezado, nunca una fila de datos—, y en la v3 reestructuré la interfaz en 3 módulos.',
    solutionEn:
      'Designed and built STARSOL from scratch as a B2B SaaS platform in PHP with Laravel, implementing an asynchronous architecture with 3 background workers processing jobs simultaneously, completely decoupling file uploads from the main web server thread. For advanced file management, developed a .NET MAUI client application with offline capability that syncs with the cloud backend. At the infrastructure level, provisioned high-availability environments on AWS with CI/CD practices, ensuring scalability for sensitive financial data processing. In v2 I built a dedicated ADA/SICSES regulatory ingestion module whose CsvStructureValidator detects marker, separator and header row before validating —it counts the header row, never a data row— and in v3 I restructured the interface into 3 modules.',

    impact:
      'Arquitectura asíncrona que eliminó cuellos de botella del servidor web mediante 3 workers simultáneos. Aplicación cliente .NET MAUI con sincronización offline para gestión de archivos financieros. Infraestructura cloud en AWS con alta disponibilidad y CI/CD. Plataforma SaaS B2B completa para el sector solidario cubriendo SARLAFT, SARC y SIAR. El validador de estructura acepta 12 archivos reales de cliente (7 ADA + 5 SICSES) sin errores bloqueantes; activar una rama de validación de campos que nunca se había alcanzado en producción sacó a la luz tres desajustes de formato reales —fechas de 7 dígitos que perdían el cero inicial por coerción numérica, un valor monetario decimal contra una regla `integer`, y números de crédito con un espacio incrustado en uno de los formatos—, todos normalizados antes de validar para que el mismo crédito cargado por cualquiera de los dos formatos resuelva a un único identificador. Actualización de Laravel 8 a 13 en curso, por fases: tres fases cerradas (hasta Laravel 10 y PHPUnit 10), cada una con 0 fallos nuevos frente a la línea base y 0 deprecaciones, mientras la suite crecía de 1.143 a 1.173 pruebas.',
    impactEn:
      'Asynchronous architecture eliminated web server bottlenecks through 3 simultaneous workers. .NET MAUI client application with offline sync for financial file management. AWS cloud infrastructure with high availability and CI/CD. Complete B2B SaaS platform for the solidarity sector covering SARLAFT, SARC, and SIAR. The structure validator accepts 12 real client files (7 ADA + 5 SICSES) with no blocking errors; switching on a field-validation branch that had never been reached in production surfaced three real format mismatches —7-digit dates losing their leading zero to numeric coercion, a decimal monetary value checked against an `integer` rule, and credit numbers carrying an embedded space in one of the formats— all normalized before validation so the same credit loaded through either format resolves to a single identifier. A phased Laravel 8 to 13 upgrade is in progress: three phases closed (up to Laravel 10 and PHPUnit 10), each with 0 new failures against the baseline and 0 deprecations, while the suite grew from 1,143 to 1,173 tests.',

    highlights: [
      { value: '12', label: 'archivos regulatorios reales validados', labelEn: 'real regulatory files validated' },
      { value: '3', label: 'workers en paralelo', labelEn: 'parallel workers' },
      { value: '3', label: 'regímenes de riesgo cubiertos', labelEn: 'risk regimes covered' },
    ],
    stack: ['PHP', 'Laravel', 'AWS', '.NET MAUI', 'MySQL', 'Docker', 'CI/CD'],
    hasNDA: false,
    tags: ['saas', 'fintech', 'architecture', 'cloud', 'laravel', 'regulatory', 'data-ingestion'],
  },

  // ═════════════════════════════════════════════════════════════════════════
  // PROYECTO 8 — ReaderSS (Lector RSS offline)
  // Puertos y adaptadores en el navegador + relay en el borde
  // ═════════════════════════════════════════════════════════════════════════
  {
    id: 'readerss',
    slug: 'readerss-lector-rss-offline',
    featured: true,
    order: 9,

    title: 'ReaderSS — Lector RSS con lectura offline y relay en el borde',
    titleEn: 'ReaderSS — RSS Reader with Offline Reading and an Edge Relay',

    company: 'Proyecto Personal (OSS)',
    companyAnon: false,
    industry: 'Open Source / Web',

    period: '2026',
    role: 'Arquitecto y Desarrollador Full Stack',
    roleEn: 'Architect & Full Stack Developer',

    problem:
      'Los navegadores retiraron el soporte nativo de RSS y los lectores que sobrevivieron son servicios en la nube que se quedan con tu lista de fuentes. Una página en el navegador tampoco puede pedir un feed arbitrario: CORS lo bloquea. Y nada de eso funciona sin conexión, justo cuando más se lee.',
    problemEn:
      'Browsers dropped native RSS support, and the readers that survived are cloud services that keep your feed list for you. A browser page cannot fetch an arbitrary feed either: CORS blocks it. And none of it works offline, which is exactly when reading happens.',

    solution:
      'Construí el cliente con dominio, puertos y adaptadores tras un composition root, con IndexedDB como capa de datos. El acceso a los feeds pasa por un relay en Cloudflare Workers que resuelve CORS y agrega GET condicional, límites de tamaño y de tiempo, una guarda SSRF reaplicada en cada salto de redirección y una guarda de origen documentada explícitamente como no autenticante. Los parsers de RSS 2.0, RDF, Atom y JSON Feed normalizan todo a un único modelo de entrada; la sanitización con DOMPurify vive en un único punto de estrangulamiento antes de renderizar. Incluye importación y exportación OPML, estados de leído/no leído/destacado con marcas de tiempo por campo, y un refresco que reporta el fallo real de cada feed en lugar de un único error agregado. Después sumé copias de seguridad, refresco automático, alta de un feed con solo la dirección del sitio y atajos de teclado.',
    solutionEn:
      'Built the client with a domain, ports and adapters behind a composition root, using IndexedDB as the data layer. Feed access goes through a Cloudflare Workers relay that solves CORS and adds conditional GET, size and time limits, an SSRF guard re-applied on every redirect hop, and an origin guard documented explicitly as non-authenticating. Parsers for RSS 2.0, RDF, Atom and JSON Feed normalize everything onto a single entry model; DOMPurify sanitisation lives at a single choke point before rendering. It ships OPML import and export, read/unread/starred state with per-field change timestamps, and a refresh that reports each feed\'s real failure instead of one aggregate error. Later I added backups, automatic refresh, subscribing with just a site\'s address, and keyboard shortcuts.',

    impact:
      '869 pruebas con lint y typecheck limpios, y una puerta de cobertura exigida del 70% (medición de diciembre de 2026: ~95% de sentencias). GitHub Actions ejecuta lint, typecheck y pruebas antes de desplegar a Cloudflare Workers. Repositorio público con licencia MIT.',
    impactEn:
      '869 tests with lint and typecheck clean, and an enforced 70% coverage gate (measured in December 2026: ~95% statement coverage). GitHub Actions runs lint, typecheck and tests before deploying to Cloudflare Workers. Public MIT-licensed repository.',

    highlights: [
      { value: '869', label: 'pruebas', labelEn: 'tests' },
      { value: '70%', label: 'puerta de cobertura exigida', labelEn: 'enforced coverage gate' },
      { value: '4', label: 'formatos de feed normalizados', labelEn: 'feed formats normalized' },
    ],
    stack: ['TypeScript', 'Preact', 'Vite', 'IndexedDB', 'Cloudflare Workers', 'DOMPurify', 'Vitest', 'GitHub Actions'],
    architectureDiagram: 'UI → services → ports → adapters (store IndexedDB, cliente del relay) → relay en Cloudflare Workers (CORS + GET condicional + guarda SSRF por salto) → origen del feed. Sanitización DOMPurify en un único punto de estrangulamiento antes de renderizar.',
    githubUrl: 'https://github.com/Ewin24/ReaderSS',
    demoUrl: 'https://readerss.edwintrigos.workers.dev/',
    hasNDA: false,
    tags: ['open-source', 'oss', 'typescript', 'preact', 'offline-first', 'cloudflare-workers', 'indexeddb', 'testing'],
  },

  // ═════════════════════════════════════════════════════════════════════════
  // PROYECTO 9 — DevManager (proyecto de grado → producto propio)
  // Agente de AI con aprobación humana sobre un SaaS multi-tenant
  // ═════════════════════════════════════════════════════════════════════════
  {
    id: 'devmanager-ai-saas',
    slug: 'devmanager-saas-agente-ia',
    featured: true,
    order: 2,

    title: 'DevManager — SaaS multi-tenant de proyectos y talento humano con agente de AI',
    titleEn: 'DevManager — Multi-tenant Project and HR SaaS with an AI Agent',

    company: 'Producto propio (proyecto de grado)',
    companyAnon: false,
    industry: 'SaaS / AI aplicada',

    period: 'Proyecto de grado – Presente',
    role: 'Fundador, Arquitecto y Desarrollador Full Stack',
    roleEn: 'Founder, Architect & Full Stack Developer',

    problem:
      'Los equipos pequeños gestionan proyectos, tiempos y talento humano en herramientas separadas, y los asistentes de AI que prometen ayudar actúan sin control: crean registros por su cuenta, ignoran los permisos del usuario y consumen tokens sin límite. Un agente útil en una empresa necesita respetar quién puede ver qué, no inventar datos y no ejecutar nada crítico sin que una persona lo confirme.',
    problemEn:
      'Small teams manage projects, time and HR in separate tools, and the AI assistants that promise to help act without control: they create records on their own, ignore user permissions and burn tokens without limit. A useful agent inside a company has to respect who can see what, avoid inventing data, and execute nothing critical without a person confirming it.',

    solution:
      'Empezó como mi proyecto de grado y lo seguí desarrollando como producto independiente. API en .NET 8 con Clean Architecture sobre SQL Server y frontend en React. El orquestador de AI usa tool calling filtrado por los permisos del usuario, transmite eventos tipados por SSE (meta, tool, delta, refusal, done, error) y responde una negativa sin llamar al LLM cuando todos los módulos que pide están denegados. El agente convierte un requerimiento escrito en tareas propuestas: la entrada se trata como no confiable, la salida se valida contra un esquema y nada se crea hasta que una persona confirma. La confirmación es una única transacción con cambio de estado condicional, así que aprobar dos veces no duplica nada (quien pierde la carrera recibe HTTP 409). Cada llamada a la AI descuenta de una cuota de tokens por organización, con tope diario y cupo mensual, y avisa a los administradores al cruzar un umbral. Si el proveedor del modelo limita las peticiones, el cliente pasa una sola vez a un proveedor alterno y, si ese también las limita, responde un 429 tipado en lugar de un error genérico. La sugerencia de responsables usa una regla de puntuación determinística para no enviar datos personales al modelo, y cada módulo (sprints, tiempos, dependencias) se activa por organización. Desde entonces sumé reporte de horas y burndown por sprint, carga masiva por CSV, recuperación de contraseña y control documental, con una habilidad del agente dedicada a documentos.',
    solutionEn:
      'It started as my degree project and I kept building it as an independent product. A .NET 8 API with Clean Architecture on SQL Server and a React frontend. The AI orchestrator uses tool calling filtered by the user\'s permissions, streams typed events over SSE (meta, tool, delta, refusal, done, error), and answers a refusal without calling the LLM when every module requested is denied. The agent turns a written requirement into proposed tasks: the input is treated as untrusted, the output is validated against a schema, and nothing is created until a person confirms. Confirmation is a single transaction with a conditional state change, so approving twice duplicates nothing (the loser of the race gets HTTP 409). Every AI call is charged against a per-organization token quota with a daily cap and a monthly allowance, and administrators are alerted when a threshold is crossed. When the model provider rate-limits a request, the client falls back once to an alternate provider and, if that one is limited too, answers a typed 429 instead of a generic error. Assignee suggestions use a deterministic scoring rule so no personal data reaches the model, and each module (sprints, time tracking, dependencies) is switched on per organization. Since then I added an hours report and sprint burndown, CSV bulk load, password recovery and document control, with an agent skill dedicated to documents.',

    impact:
      '1.308 pruebas de API y 215 pruebas end-to-end con Playwright (conteo de diciembre de 2026), construidas entrega a entrega en slices de menos de 400 líneas: la suite de API pasó de menos de 70 pruebas a 1.183 en poco más de cinco semanas. La verificación contra un SQL Server real encontró bloqueadores que la suite InMemory no podía ver (un bloqueo, una carrera entre dos escrituras y un hueco de rollback), y se corrigieron antes de entregar. Llevar la confirmación a una transacción condicional también cerró una carrera de doble aprobación en el flujo general de aprobaciones del agente.',
    impactEn:
      '1,308 API tests and 215 Playwright end-to-end tests (counted in December 2026), built delivery by delivery in slices under 400 lines: the API suite grew from fewer than 70 tests to 1,183 in just over five weeks. Verification against a real SQL Server found blockers the InMemory suite could not see (a lock, a race between two writes, and a rollback gap), fixed before delivery. Moving confirmation into a conditional transaction also closed a double-approval race in the agent\'s general approval flow.',

    highlights: [
      { value: '1.308', valueEn: '1,308', label: 'pruebas de API', labelEn: 'API tests' },
      { value: '215', label: 'pruebas end-to-end', labelEn: 'end-to-end tests' },
      { value: '<400', label: 'líneas por entrega', labelEn: 'lines per delivery' },
    ],
    stack: ['.NET 8', 'C#', 'Clean Architecture', 'SQL Server', 'React', 'TypeScript', 'LLM tool calling', 'SSE', 'xUnit', 'Playwright'],
    architectureDiagram: 'React → API .NET 8 (Clean Architecture) → orquestador de AI (tool calling filtrado por permisos, cuota de tokens por organización) → propuestas pendientes → confirmación humana en una transacción condicional → SQL Server. Streaming de eventos tipados por SSE hacia el chat.',
    hasNDA: false,
    tags: ['ai', 'llm', 'human-in-the-loop', 'saas', 'multi-tenant', 'dotnet', 'react', 'testing'],
  },

  // ═════════════════════════════════════════════════════════════════════════
  // PROYECTO 10 — How I build software with AI agents (own practice)
  // Authorship rule: Gentle AI, Engram and CodeGraph are other people's
  // open-source tools ("uso", "configuré"). "Escribí" only for the feature
  // documents, the skills and the browser drivers. Every figure comes from an
  // Engram note read in full or from a file in this repository.
  // ═════════════════════════════════════════════════════════════════════════
  {
    id: 'ai-agent-workflow',
    slug: 'como-construyo-software-con-agentes-de-ai',
    featured: true,
    order: 3,

    title: 'Cómo construyo software con agentes de AI y qué se les escapó',
    titleEn: 'How I build software with AI agents and what they missed',

    company: 'Práctica propia',
    companyAnon: false,
    industry: 'Desarrollo con agentes de AI',

    period: '2026 – Presente',
    role: 'Arquitecto y Desarrollador',
    roleEn: 'Architect & Developer',

    problem:
      'Un agente de AI escribe código rápido y también afirma cosas que nadie comprobó. En ReaderSS, mi lector RSS, encontré 11 casos en que un comentario, el nombre de una prueba o una casilla marcada decían algo que el código no hacía. Uno de esos comentarios hablaba de "seis resultados" cuando eran ocho, y la sesión que coordinaba el trabajo lo leyó, lo creyó y lo copió en sus propias instrucciones sin contar. Además, cada conversación con un agente empieza sin recordar la anterior, y yo trabajo en varios proyectos desde dos computadores. Necesitaba una forma de trabajar que dejara por escrito qué pedí, qué archivos podía tocar cada agente y qué comprobación respalda cada resultado.',
    problemEn:
      'An AI agent writes code fast and also states things nobody checked. On ReaderSS, my RSS reader, I found 11 cases where a comment, a test name or a ticked checkbox said something the code did not do. One of those comments spoke of "six outcomes" when there were eight, and the session coordinating the work read it, believed it and copied it into its own instructions without counting. On top of that, every conversation with an agent starts with no memory of the previous one, and I work on several projects from two computers. I needed a way of working that left in writing what I asked for, which files each agent could touch and which check backs each result.',

    solution:
      'Trabajo con una sesión principal que coordina y con agentes auxiliares que reciben una tarea acotada y la lista exacta de archivos que pueden editar. Esas reglas de coordinación y la revisión por cuatro lentes independientes (riesgo, resiliencia, legibilidad y confiabilidad) vienen de Gentle AI, un proyecto de código abierto que instalé y configuré. Para la memoria entre sesiones uso Engram, y para consultar la estructura del código uso CodeGraph. Las dos son herramientas abiertas hechas por otras personas. Lo que escribí yo es lo que cada proyecto necesita encima de eso. Siguiendo esas reglas, cada funcionalidad grande tiene un documento con mis frases citadas tal cual, la lista de tareas y una bitácora con la evidencia de cada resultado. Este portfolio tiene 11 de esos documentos. Escribí nueve habilidades, que son instrucciones que el agente carga cuando la tarea lo pide: cinco viven en este repositorio (una de ellas protege los datos confidenciales de clientes antes de publicar) y cuatro en otros proyectos. Y este portfolio tiene 17 drivers de Playwright, construidos con esos mismos agentes, que abren el sitio en un navegador real y comprueban lo que se ve. Cuando rehíce la sección de casos de estudio de este sitio, el driver nuevo pasaba 21 de sus 48 comprobaciones antes del cambio y las 48 después.',
    solutionEn:
      'I work with a main session that coordinates and with helper agents that each get a bounded task and the exact list of files they may edit. Those coordination rules and the review through four independent lenses (risk, resilience, readability and reliability) come from Gentle AI, an open-source project I installed and configured. For memory between sessions I use Engram, and to query the structure of the code I use CodeGraph. Both are open tools made by other people. What I wrote is what each project needs on top of that. Following those rules, every large feature has a document with my own sentences quoted as I wrote them, the task list and a log with the evidence for each result. This portfolio has 11 of those documents. I wrote nine skills, which are instructions the agent loads when the task calls for them: five live in this repository (one of them protects confidential client data before anything is published) and four in other projects. And this portfolio has 17 Playwright drivers, built with those same agents, that open the site in a real browser and check what is on screen. When I rebuilt the case studies section of this site, the new driver passed 21 of its 48 checks before the change and all 48 after it.',

    impact:
      'En ReaderSS pasé el código por 11 rondas de revisión con cuatro lentes, 44 pasadas en total. Apliqué 47 hallazgos, entre ellos 1 bloqueante y 4 críticos. Ninguna de las 44 pasadas vio los dos defectos que dejaban la aplicación sin poder usarse, y yo los encontré a los pocos minutos de abrirla en el navegador. El comando de desarrollo no arrancaba el servicio que trae los feeds, así que todos fallaban con un mensaje que culpaba al feed. Y un cuarto elemento en una rejilla de tres columnas dejaba el panel de lectura fuera de la pantalla. La suite tenía 423 pruebas. No podía ver el segundo defecto porque el entorno de pruebas no calcula la disposición de la página, ni el primero porque los datos de prueba omitían una cabecera que el servicio real siempre envía. De ahí adopté una regla: entregarle pronto a una persona algo que pueda abrir. La memoria también falló. Al sincronizarla entre mis dos computadores, cada importación le cambiaba el número a las notas y la exportación nunca borraba los archivos viejos. Una carpeta que debía tener 473 notas tenía 1.369 archivos, cerca de 900 de sobra. Encontré la causa comparando dos copias de una nota: solo cambiaba la línea del número. De los 11 casos de afirmaciones falsas salió otra regla que sigo usando: no escribo una cifra que no conté.',
    impactEn:
      'On ReaderSS I put the code through 11 review rounds with four lenses, 44 passes in total. I applied 47 findings, among them 1 blocker and 4 critical ones. None of the 44 passes saw the two defects that left the application unusable, and I found both within minutes of opening it in the browser. The development command did not start the service that fetches the feeds, so every feed failed with a message that blamed the feed. And a fourth element in a three-column grid pushed the reading pane off the screen. The suite had 423 tests. It could not see the second defect because the test environment does not compute page layout, and it could not see the first because the test data left out a header the real service always sends. From that I adopted a rule: give a person something they can open early. Memory failed too. When I synced it between my two computers, every import changed the number of each note and the export never deleted the old files. A folder that should have held 473 notes held 1,369 files, about 900 too many. I found the cause by comparing two copies of one note: only the line with the number differed. The 11 cases of false claims gave me another rule I still use: I do not write a figure I did not count.',

    highlights: [
      { value: '44', label: 'pasadas de revisión en ReaderSS', labelEn: 'review passes on ReaderSS' },
      { value: '11', label: 'afirmaciones falsas catalogadas', labelEn: 'false claims catalogued' },
      { value: '17', label: 'drivers de navegador', labelEn: 'browser drivers' },
    ],
    stack: ['Claude Code', 'Gentle AI', 'Engram', 'CodeGraph', 'Playwright'],
    architectureDiagram: 'Sesión principal que coordina → agentes auxiliares con una tarea acotada y sus archivos declarados → pruebas y drivers de navegador → revisión por cuatro lentes → documento de la funcionalidad con la evidencia de cada resultado.',
    hasNDA: false,
    tags: ['ai', 'agents', 'workflow', 'review', 'testing', 'playwright', 'memory'],
  },

  // ═════════════════════════════════════════════════════════════════════════
  // PROYECTO 11 — Visibility to AI engines for this portfolio
  // Figures from the audit of 2026-06-19 and from build/seo.ts, index.html
  // and public/llms*.txt in this repository.
  // ═════════════════════════════════════════════════════════════════════════
  {
    id: 'portfolio-ai-visibility',
    slug: 'visibilidad-ante-motores-de-ai-portfolio',
    featured: true,
    order: 13,

    title: 'Hice que los asistentes de AI puedan leer este portfolio',
    titleEn: 'I made this portfolio readable by AI assistants',

    company: 'Proyecto Personal',
    companyAnon: false,
    industry: 'Desarrollo Web',

    period: '2026',
    role: 'Desarrollador Frontend',
    roleEn: 'Frontend Developer',

    problem:
      'Este portfolio es una aplicación de una sola página: el servidor entrega un HTML casi vacío y el contenido aparece cuando el navegador ejecuta JavaScript. Un programa que lee la página sin ejecutar JavaScript no encontraba casos de estudio ni artículos. Una auditoría automatizada de visibilidad ante motores de AI le dio 58 puntos sobre 100. El contenido se podía citar bien (94 de 100). La parte técnica sacó 66 porque no había `llms.txt`, mapa del sitio ni URL canónica. Los datos estructurados sacaron 0 porque no existía ninguno. La presencia en otros sitios sacó 48.',
    problemEn:
      'This portfolio is a single-page application: the server sends an almost empty HTML file and the content appears once the browser runs JavaScript. A program that reads the page without running JavaScript found no case studies and no articles. An automated audit of visibility to AI engines gave it 58 points out of 100. The content was easy to cite (94 out of 100). The technical side scored 66 because there was no `llms.txt`, no sitemap and no canonical URL. Structured data scored 0 because none existed. Presence on other sites scored 48.',

    solution:
      'Hice cuatro cosas. Primero, escribí un plugin de Vite que al compilar importa los mismos archivos de contenido que usa la aplicación y deja los casos de estudio, los artículos y la experiencia escritos en el HTML. Ese archivo pasó de 10,6 kB a 68,3 kB. React reemplaza ese contenido al cargar, así que una persona no lo ve repetido. Segundo, el mismo plugin genera datos estructurados JSON-LD de Schema.org: la persona, el sitio, un artículo por cada entrada del blog, una obra por cada caso de estudio, preguntas frecuentes y listas. Tercero, publiqué `llms.txt` y `llms-full.txt`, dos archivos de texto que le resumen el sitio a un modelo, junto con `robots.txt`, la URL canónica y el mapa del sitio. Cuarto, más adelante le di a cada artículo una página estática para compartir, porque las rutas del sitio van después de un `#` y un servidor nunca ve esa parte de la dirección.',
    solutionEn:
      'I did four things. First, I wrote a Vite plugin that, at build time, imports the same content files the application uses and leaves the case studies, the articles and the work experience written in the HTML. That file went from 10.6 kB to 68.3 kB. React replaces that content on load, so a person does not see it twice. Second, the same plugin generates Schema.org structured data as JSON-LD: the person, the site, one article per blog post, one work per case study, frequent questions and lists. Third, I published `llms.txt` and `llms-full.txt`, two text files that summarize the site for a model, along with `robots.txt`, the canonical URL and the sitemap. Fourth, later on I gave every article a static page for sharing, because the routes of the site come after a `#` and a server never sees that part of the address.',

    impact:
      'La misma auditoría subió de 58 a 83 sobre 100 el mismo día, con los 14 problemas que había encontrado resueltos. La parte técnica pasó de 66 a 92. Los datos estructurados pasaron de 0 a 99, con 26 tipos de Schema.org. La facilidad para citar el contenido ya estaba en 94 y se quedó igual. La presencia en otros sitios siguió en 48, porque depende de trabajo fuera del código, como perfiles y publicaciones en otras plataformas. Según la auditoría, renderizar en el servidor sumaría 7 puntos a la parte técnica y dejaría el total en 86. Hoy el mapa del sitio, el feed RSS y las páginas para compartir salen de los mismos archivos de contenido, así que publicar un artículo los actualiza sin tocar nada más.',
    impactEn:
      'The same audit went from 58 to 83 out of 100 on the same day, with the 14 problems it had found resolved. The technical side went from 66 to 92. Structured data went from 0 to 99, with 26 Schema.org types. How easy the content is to cite was already at 94 and stayed there. Presence on other sites stayed at 48, because it depends on work outside the code, such as profiles and posts on other platforms. According to the audit, rendering on the server would add 7 points to the technical side and take the total to 86. Today the sitemap, the RSS feed and the share pages come from the same content files, so publishing an article updates them with nothing else to touch.',

    highlights: [
      { value: '58 → 83', label: 'en la auditoría, sobre 100', labelEn: 'on the audit, out of 100' },
      { value: '0 → 99', label: 'en datos estructurados', labelEn: 'on structured data' },
      { value: '66 → 92', label: 'en la parte técnica', labelEn: 'on the technical side' },
    ],
    stack: ['Vite', 'TypeScript', 'JSON-LD', 'Schema.org', 'llms.txt', 'RSS'],
    hasNDA: false,
    tags: ['ai', 'geo', 'structured-data', 'json-ld', 'llms-txt', 'vite', 'seo'],
  },

  // ═════════════════════════════════════════════════════════════════════════
  // PROYECTO 12 — RifaNolo (organizador de rifas sin servidor)
  // Facts from the repository's README and its test run of 2026-12-29.
  // ═════════════════════════════════════════════════════════════════════════
  {
    id: 'rifanolo',
    slug: 'rifanolo-organizador-de-rifas',
    featured: true,
    order: 15,

    title: 'RifaNolo — La página que nació de una rifa para pagar un comparendo',
    titleEn: 'RifaNolo — The page that started with a raffle to pay a traffic ticket',

    company: 'Proyecto Personal',
    companyAnon: false,
    industry: 'Web',

    period: '2026',
    role: 'Diseño y desarrollo',
    roleEn: 'Design and development',

    problem:
      'A un amigo le pusieron un comparendo de tránsito y decidió hacer una rifa para pagarlo. Llevarla entre un cuaderno y un chat de WhatsApp se volvió un desorden rápido: quién apartó el 27, quién ya pagó, cuántos números quedan.',
    problemEn:
      'A friend got a traffic ticket and decided to run a raffle to pay it. Keeping track of it between a notebook and a WhatsApp chat got messy fast: who reserved number 27, who has paid, how many numbers are left.',

    solution:
      'Hice una página donde tocas un número y anotas quién lo tiene, su teléfono y si ya pagó. Desde cada participante se abre WhatsApp con el mensaje de cobro o de confirmación ya escrito, y la página genera las imágenes del recibo, del tablero, de la promoción y del ganador. No hay cuentas ni servidor: todo se guarda en el navegador y, después de la primera visita, funciona sin internet. Como los datos viven en un solo equipo, la página avisa cuando hay ventas sin respaldo reciente y permite llevarlas a otro con un archivo. También carga y exporta la lista en Excel, por si la rifa ya iba empezada.',
    solutionEn:
      'I made a page where you tap a number and write down who has it, their phone and whether they have paid. Each participant opens WhatsApp with the payment reminder or confirmation already written, and the page generates the images for the receipt, the board, the promotion and the winner. There are no accounts and no server: everything is kept in the browser and, after the first visit, it works offline. Since the data lives on a single device, the page warns when there are sales without a recent backup and lets you move them to another device with a file. It also imports and exports the list in Excel, in case the raffle was already under way.',

    impact:
      'Está publicada y sirve para cualquier rifa, sin máximo de números y con varias rifas a la vez. Es HTML, CSS y JavaScript sin paso de compilación, y 19 pruebas cubren la lógica: validación, Excel y respaldo. El código es público.',
    impactEn:
      'It is live and works for any raffle, with no limit on numbers and several raffles at once. It is HTML, CSS and JavaScript with no build step, and 19 tests cover the logic: validation, Excel and backups. The code is public.',

    highlights: [
      { value: '19', label: 'pruebas de la lógica', labelEn: 'tests on the logic' },
      { value: '4', label: 'imágenes que genera para compartir', labelEn: 'kinds of image it generates to share' },
      { value: '0', label: 'cuentas y servidores', labelEn: 'accounts and servers' },
    ],
    stack: ['JavaScript', 'HTML', 'CSS', 'Service Worker', 'SheetJS', 'Cloudflare Workers'],
    githubUrl: 'https://github.com/Ewin24/RifaNolo',
    demoUrl: 'https://rifanolo.edwintrigos.workers.dev/',
    hasNDA: false,
    tags: ['javascript', 'offline-first', 'pwa', 'cloudflare-workers'],
  },

  // ═════════════════════════════════════════════════════════════════════════
  // PROYECTO 13 — EdraWIN 3D (práctica de dibujo con modelos 3D)
  // Facts from the repository's README and its test run of 2026-12-29.
  // ═════════════════════════════════════════════════════════════════════════
  {
    id: 'edrawin-3d',
    slug: 'edrawin-3d-practica-de-dibujo',
    featured: true,
    order: 8,

    title: 'EdraWIN 3D — Modelos en 3D para practicar dibujo en papel',
    titleEn: 'EdraWIN 3D — 3D models for practicing drawing on paper',

    company: 'Proyecto Personal (OSS)',
    companyAnon: false,
    industry: 'Open Source / Web 3D',

    period: '2026',
    role: 'Diseño y desarrollo',
    roleEn: 'Design and development',

    problem:
      'Dibujo en mis ratos libres y quería practicar cabezas, manos y figuras desde cualquier ángulo y con la luz que yo eligiera. Una foto deja fijos el ángulo y la luz, y tampoco dice por dónde empezar.',
    problemEn:
      'I draw in my spare time and wanted to practice heads, hands and figures from any angle and under the light I chose. A photo fixes both the angle and the light, and it does not tell you where to start either.',

    solution:
      'Hice una aplicación que arma el modelo en 3D y te lleva paso a paso hasta el papel. Hay cabezas, figuras humanas, manos, animales, terrenos y mundos generados, y cada tema tiene sus propias etapas: una cabeza va de la esfera del cráneo a los ejes, los planos, el contorno y los valores. Cada paso trae tareas cortas, el error habitual y una cuadrícula con las proporciones de tu hoja. También puedes poner tu propia imagen y la convierte en 8 pasos, analizada en el navegador, sin subirla. Los modelos salen de una semilla y unos parámetros, así que la misma semilla da siempre la misma escena, y los cálculos pesados corren en Web Workers.',
    solutionEn:
      'I made an app that builds the model in 3D and takes you step by step to the paper. There are heads, human figures, hands, animals, terrain and generated worlds, and each subject has its own stages: a head goes from the skull ball to axes, planes, contour and values. Every step has short tasks, the usual mistake and a grid with the proportions of your sheet. You can also use your own image and it becomes 8 steps, analysed in the browser and never uploaded. Models come from a seed and a few parameters, so the same seed always gives the same scene, and the heavy computation runs in Web Workers.',

    impact:
      'Está publicada, se instala como aplicación, funciona sin internet y no pide cuenta. La interfaz está en 2 idiomas, español e inglés. La cubren 193 pruebas unitarias, y el código es abierto con licencia MIT.',
    impactEn:
      'It is live, installs as an app, works offline and asks for no account. The interface comes in 2 languages, Spanish and English. It is covered by 193 unit tests, and the code is open source under the MIT license.',

    highlights: [
      { value: '8', label: 'pasos para dibujar tu propia imagen', labelEn: 'steps to draw your own image' },
      { value: '193', label: 'pruebas unitarias', labelEn: 'unit tests' },
      { value: '2', label: 'idiomas', labelEn: 'languages' },
    ],
    stack: ['TypeScript', 'React', 'Three.js', 'Zustand', 'Web Workers', 'Vite', 'Vitest', 'Playwright', 'Cloudflare Workers'],
    githubUrl: 'https://github.com/Ewin24/EdraWIN-3D',
    demoUrl: 'https://edrawin-3d.edwintrigos.workers.dev/',
    hasNDA: false,
    tags: ['open-source', 'threejs', '3d', 'react', 'typescript', 'offline-first', 'pwa', 'cloudflare-workers'],
  },
]

/**
 * One outcome sentence per case, keyed by `id`: what a reader takes away
 * without opening the case. Each is composed only of facts already stated in
 * that case's `impact` or `solution` — a summary of the text, never a second
 * source (same rule as `highlights`). Kept beside the data rather than as a
 * `CaseStudy` field so the shared type stays untouched.
 */
export const caseOutcomes: Record<string, { es: string; en: string }> = {
  'fabricas-credit-los': {
    es: 'La API pasó de 8 archivos de prueba a 3.009 pruebas automatizadas en verde en ~10 semanas, y sobre el mismo motor de flujo entregué un segundo canal de venta con 0 regresiones en el canal presencial.',
    en: 'The API went from 8 test files to 3,009 passing automated tests in ~10 weeks, and on the same workflow engine I shipped a second sales channel with 0 regressions in the in-store channel.',
  },
  'devmanager-ai-saas': {
    es: 'La suite de API pasó de menos de 70 pruebas a 1.183 en poco más de cinco semanas, y nada de lo que propone el agente se crea hasta que una persona confirma.',
    en: 'The API suite grew from fewer than 70 tests to 1,183 in just over five weeks, and nothing the agent proposes is created until a person confirms.',
  },
  'datacredito-api': {
    es: 'Las consultas pasaron de 3+ segundos a menos de un segundo, y cada una queda registrada con la respuesta real del proveedor.',
    en: 'Queries went from 3+ seconds to under a second, and every one is logged with the provider\'s real response.',
  },
  'sovi-identity-verification': {
    es: 'La identidad se valida en tiempo real sin intervención humana en el flujo estándar, y cuando el bot agota sus intentos sin respuesta el caso escala a soporte humano.',
    en: 'Identity is validated in real time without human intervention in the standard flow, and when the bot exhausts its attempts with no answer the case escalates to human support.',
  },
  'starsol-saas': {
    es: 'Tres workers simultáneos eliminaron los cuellos de botella del servidor web, y el validador de estructura acepta 12 archivos reales de cliente sin errores bloqueantes.',
    en: 'Three simultaneous workers eliminated the web server bottlenecks, and the structure validator accepts 12 real client files with no blocking errors.',
  },
  'infobip-email-api': {
    es: 'El tiempo medio de diagnóstico de un email no entregado pasó de 30 minutos a 5 segundos, con una búsqueda por GUID en la tabla de auditoría.',
    en: 'Average diagnosis time for an undelivered email went from 30 minutes to 5 seconds, with a GUID search in the audit table.',
  },
  'readerss': {
    es: 'Tiene 869 pruebas con lint y typecheck limpios y una puerta de cobertura exigida del 70%, y GitHub Actions ejecuta lint, typecheck y pruebas antes de desplegar.',
    en: 'It has 869 tests with lint and typecheck clean and an enforced 70% coverage gate, and GitHub Actions runs lint, typecheck and tests before deploying.',
  },
  'harmony-music-oss': {
    es: '~36 commits en 3 días llevaron la app de "no compila" a "release v1.12.2", con audio funcional en 3 plataformas.',
    en: '~36 commits in 3 days took the app from "does not compile" to "release v1.12.2", with working audio on 3 platforms.',
  },
  'nominas-franquicias': {
    es: 'Sumé 3 nuevos tipos de nómina y 21 plantillas Crystal Reports con 0 breaks en las nóminas legacy.',
    en: 'I added 3 new payroll types and 21 Crystal Reports templates with zero breaks in legacy payroll types.',
  },
  'apiquac-admin-ui': {
    es: 'Diseñé la separación del módulo Admin en monitoreo y configuración: agregar una capacidad nueva solo requiere crear un tab en el macro-módulo correspondiente.',
    en: 'I designed the split of the Admin module into monitoring and configuration: adding a new capability only requires creating a tab in the corresponding macro-module.',
  },
  'portfolio-hybrid': {
    es: 'El escritorio XP se construyó con TDD estricto y 100/100 verificaciones, y un segundo driver exige 0 píxeles de diferencia en el tema periódico.',
    en: 'The XP desktop was built with strict TDD and 100/100 checks, and a second driver demands 0 differing pixels in the newspaper theme.',
  },
  'ai-agent-workflow': {
    es: 'En ReaderSS, 44 pasadas de revisión con AI aplicaron 47 hallazgos y no vieron los dos defectos que encontré a los pocos minutos de abrir la aplicación, y en este portfolio 17 drivers comprueban el sitio en un navegador real.',
    en: 'On ReaderSS, 44 AI review passes applied 47 findings and did not see the two defects I found within minutes of opening the application, and on this portfolio 17 drivers check the site in a real browser.',
  },
  'portfolio-ai-visibility': {
    es: 'Una auditoría automatizada de visibilidad ante motores de AI pasó de 58 a 83 sobre 100 el mismo día, con los datos estructurados de 0 a 99 y la parte técnica de 66 a 92.',
    en: 'An automated audit of visibility to AI engines went from 58 to 83 out of 100 on the same day, with structured data from 0 to 99 and the technical side from 66 to 92.',
  },
  'edrawin-3d': {
    es: 'La hice para practicar dibujo: arma cabezas, manos, figuras y animales en 3D y te guía paso a paso para pasarlos al papel. También convierte tu propia imagen en pasos, sin subirla a ningún lado.',
    en: 'I made it to practice drawing: it builds heads, hands, figures and animals in 3D and guides you step by step to get them onto paper. It also turns your own image into steps, without uploading it anywhere.',
  },
  'rifanolo': {
    es: 'Un amigo hizo una rifa para pagar un comparendo y el cuaderno no daba abasto, así que hice esta página: anota números y pagos, genera las imágenes para compartir y funciona sin internet.',
    en: 'A friend ran a raffle to pay a traffic ticket and the notebook could not keep up, so I made this page: it tracks numbers and payments, generates the images to share and works offline.',
  },
}

/** Solo proyectos destacados, ordenados por prioridad */
export const featuredCaseStudies = [...caseStudies].sort(
  (a, b) => a.order - b.order
)
  .filter((p) => p.featured)
  .sort((a, b) => a.order - b.order)
