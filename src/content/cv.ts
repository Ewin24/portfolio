/**
 * Texts written for the downloadable CV (scripts/cv.mjs). The site explains how
 * the work was done; the CV says what the business got from it, in the words a
 * recruiter uses. Titles, periods and stacks still come from the site's content.
 *
 * Name external providers by role, and state a figure only if the site has it.
 */
interface L {
  es: string
  en: string
}

export const cvSummary: L = {
  es: 'Líder técnico con experiencia en crédito y servicios financieros. Convierto procesos manuales y sistemas antiguos en plataformas que atienden solas, deciden con un mismo criterio y cuestan menos de operar. Hoy dirijo el desarrollo del área de crédito de una fintech colombiana, desde la solicitud del cliente hasta la decisión.',
  en: 'Tech lead with experience in credit and financial services. I turn manual processes and aging systems into platforms that serve customers on their own, decide by a single set of criteria, and cost less to run. I currently lead development of the credit area at a Colombian fintech, from the customer application to the decision.',
}

/** By role id in experience.ts. Every role needs an entry. */
export const cvRoles: Record<string, { company?: L; stack?: string[]; achievements: L[] }> = {
  'baguer-software': {
    achievements: [
      {
        es: 'Dirijo el desarrollo de toda el área de crédito: solicitud, cálculo de cupos, riesgo, validación de identidad y consulta a burós',
        en: 'Lead development of the entire credit area: applications, credit limits, risk, identity verification, and credit-bureau checks',
      },
      {
        es: 'Centralicé en un solo punto las decisiones de crédito que dependen de distintos proveedores, con un mismo criterio para todos los canales y menores costos de operación',
        en: 'Centralized credit decisions that depend on several providers, applying the same criteria across every channel and lowering operating costs',
      },
      {
        es: 'Puse en marcha canales desatendidos: el cliente solicita su crédito por la web y valida su identidad con un bot de voz, sin intervención humana en el flujo normal',
        en: 'Launched unattended channels: customers apply for credit online and verify their identity with a voice bot, with no human involvement in the standard flow',
      },
      {
        es: 'Modernicé integraciones antiguas basadas en XML hacia APIs, lo que redujo el gasto en servidores físicos',
        en: 'Modernized legacy XML-based integrations into APIs, which reduced spending on physical servers',
      },
      {
        es: 'Reduje de 3 segundos a 400 ms la consulta a burós de crédito, un paso clave para responderle al cliente',
        en: 'Cut credit-bureau queries from 3 seconds to 400 ms, a key step in giving customers an answer',
      },
      {
        es: 'Lideré el reemplazo de la aplicación móvil, que había quedado sin soporte, y recuperé su disponibilidad en App Store',
        en: 'Led the replacement of a mobile app built on a discontinued platform and restored its availability on the App Store',
      },
    ],
  },
  starsol: {
    achievements: [
      {
        es: 'Diseñé, construí y puse en la nube una plataforma para que las entidades del sector solidario gestionen sus riesgos y cumplan con la regulación',
        en: 'Designed, built, and took to the cloud a platform that helps solidarity-sector institutions manage risk and meet regulation',
      },
      {
        es: 'Digitalicé la originación de crédito y los reportes normativos, que ahora validan los archivos del cliente antes de procesarlos',
        en: 'Digitized loan origination and regulatory reporting, which now checks client files before processing them',
      },
      {
        es: 'Corregí el cálculo regulatorio nocturno, que agotaba su límite de 7 horas, eliminando decenas de miles de consultas innecesarias',
        en: 'Fixed the nightly regulatory calculation, which kept hitting its 7-hour limit, by removing tens of thousands of unnecessary queries',
      },
    ],
  },
  'harmony-music-maintainer': {
    stack: ['Flutter', 'Dart', 'Kotlin', 'Gradle'],
    achievements: [
      {
        es: 'Retomé una aplicación de música abandonada por su creador, que ya no compilaba, y la llevé de nuevo a una versión publicada para Android, Windows y Linux',
        en: 'Took over a music app abandoned by its creator that no longer compiled, and brought it back to a published release for Android, Windows, and Linux',
      },
    ],
  },
  'cliente-franquicias': {
    company: { es: 'Cadena de franquicias de ropa', en: 'Clothing franchise chain' },
    achievements: [
      {
        es: 'Automaticé contratos, cartas y terminaciones para 3 nuevos tipos de nómina, con 21 plantillas de documentos',
        en: 'Automated contracts, letters, and terminations for 3 new payroll types, with 21 document templates',
      },
      {
        es: 'Amplié el sistema existente sin interrumpir los más de 45 tipos de nómina que ya operaban',
        en: 'Extended the existing system without disrupting the 45+ payroll types already running',
      },
    ],
  },
  campuslands: {
    achievements: [
      {
        es: 'Desarrollé en equipo, con Scrum, una solución completa para la operación de un modelo logístico',
        en: 'Built a complete solution for running a logistics operation, working in a Scrum team',
      },
    ],
  },
  'espejos-glam': {
    achievements: [
      {
        es: 'Llevé la plataforma web comercial de principio a fin: levantamiento de necesidades, diseño, desarrollo y puesta en producción',
        en: 'Delivered the commercial web platform end to end: requirements, design, development, and launch',
      },
    ],
  },
}

/** By case study id, in the order the CV lists them. */
export const cvProjects: { id: string; title?: L; text: L }[] = [
  {
    id: 'fabricas-credit-los',
    text: {
      es: 'Plataforma construida desde cero que lleva cada solicitud de crédito hasta la decisión, en tienda o por la web, con historial completo de cada paso. La respaldan más de 3.000 pruebas automatizadas.',
      en: 'Platform built from scratch that takes each credit application through to a decision, in store or online, with a full history of every step. Backed by more than 3,000 automated tests.',
    },
  },
  {
    id: 'infobip-email-api',
    title: { es: 'Plataforma centralizada de correos', en: 'Centralized email platform' },
    text: {
      es: 'Reúne en un solo servicio los envíos que hacían 5 sistemas por separado. Saber por qué no llegó un correo pasó de 30 minutos a 5 segundos.',
      en: 'Brings the email sent separately by 5 systems into a single service. Finding out why an email did not arrive went from 30 minutes to 5 seconds.',
    },
  },
  {
    id: 'devmanager-ai-saas',
    title: { es: 'DevManager: gestión de proyectos y talento humano con AI', en: 'DevManager: project and HR management with AI' },
    text: {
      es: 'Producto propio que reúne proyectos, tiempos y talento humano. Su asistente de AI convierte un requerimiento en tareas propuestas, y nada se crea hasta que una persona lo aprueba.',
      en: 'My own product, bringing projects, time, and HR together. Its AI assistant turns a requirement into proposed tasks, and nothing is created until a person approves it.',
    },
  },
]
