import type { BlogPost } from '../../../types'

export const apiVersioningTransparentContractEvolution: Omit<BlogPost, 'readingTime'> = {
  id: 'api-versioning-transparent-contract-evolution',
  slug: 'versionado-api-transparente-sin-romper-clientes',
  title: 'Versioné 24 controladores de una API en producción sin cambiar ni una sola URL existente',
  titleEn: 'I versioned 24 production API controllers without changing a single existing URL',
  date: '2026-08-15',
  tags: ['API', 'arquitectura', '.NET', 'ASP.NET Core', 'patrones'],
  category: 'arquitectura',
  featured: true,
  excerpt:
    'Cuando 24 controladores están en producción y los clientes no pueden actualizarse todos al mismo tiempo, romper URLs no es una opción. Así implementé versionado transparente con rutas duales sin que ningún consumidor legacy se enterara.',
  excerptEn:
    'When 24 controllers are in production and clients can\'t all update simultaneously, breaking URLs is not an option. Here\'s how I implemented transparent versioning with dual routes without any legacy consumer noticing.',
  content: `**El problema: evolucionar sin romper**

Nuestra API interna tenía 24 controladores en producción cuando llegó la necesidad de agregar funcionalidades nuevas: filtros avanzados, campos calculados, nuevos endpoints. Pero los consumidores eran heterogéneos: apps móviles que actualizaban cada dos semanas, apps web que actualizaban mensualmente, e integraciones legacy que no podían actualizarse por restricciones del cliente. Un flag day no era viable romper veinticuatro endpoints simultáneamente habría sido un desastre de soporte.

**El approach equivocado**

Consideramos tres opciones: (1) un flag day donde todos los clientes actualizaran al mismo tiempo — inviable por la diversidad de ciclos de release. (2) congelar la API para siempre — el negocio necesitaba nuevas features. (3) HATEOAS como mecanismo completo de descubrimiento — sobreingeniería que agregaba complejidad innecesaria para equipos frontend acostumbrados a contratos explícitos.

**La solución: Asp.Versioning.Mvc con rutas duales**

Usé Asp.Versioning.Mvc con versionado por segmento de URL. La clave fue mantener las rutas legacy funcionando mientras se agregaban las nuevas rutas versionadas:

\`\`\`csharp
// Program.cs
builder.Services.AddApiVersioning(options =>
{
    options.AssumeDefaultVersionWhenUnspecified = true;
    options.DefaultApiVersion = new ApiVersion(1, 0);
    options.ReportApiVersions = true;
    options.ApiVersionReader = new UrlSegmentApiVersionReader();
});
\`\`\`

Cada controlador existente recibió dos atributos de ruta — la legacy y la versionada:

\`\`\`csharp
[ApiVersion("1.0")]
[Route("api/v{version}/[controller]")]
[Route("api/[controller]")]
public class ClienteController : ControllerBase
{
    // El código no cambia — solo los atributos
}
\`\`\`

Aprovechamos que MyBaseController cubría 5 controladores. Un solo atributo \`[ApiVersion("1.0")]\` en la base cubrió 5 endpoints a la vez:

\`\`\`csharp
[ApiVersion("1.0")]
public class MyBaseController : ControllerBase
{
    // Lógica compartida para 5 controladores
}
\`\`\`

El outlier de autenticación usaba una ruta no estándar (\`[Route("[controller]")]\` sin \`api/\`). Lo manejamos explícitamente:

\`\`\`csharp
[ApiVersion("1.0")]
[Route("[controller]")]
[Route("api/v{version}/[controller]")]
public class AutenticacionController : ControllerBase { }
\`\`\`

Arquitectura de rutas:

\`\`\`
Clientes legacy:  GET /api/Cliente/{nit}     → V1 (sin cambios)
Clientes nuevos:  GET /api/v2/Cliente/{nit}   → V2 (nuevas features)
                  GET /api/v1/Cliente/{nit}   → V1 (mismo que legacy)
\`\`\`

**El impacto**

Cero cambios en clientes existentes. Las apps legacy siguen llamando exactamente a los mismos endpoints y reciben las mismas respuestas. Los clientes nuevos usan rutas versionadas para acceder a funcionalidades adicionales. Swagger muestra documentos separados por versión. Cuando necesitamos agregar un controller V2, lo creamos en \`Controllers/V2/\` con \`[ApiVersion("2.0")]\` y funciona. En total fueron veintisiete tareas implementadas y verificadas. Desde el deployment, cero incidentes atribuibles al versionado.

**Lecciones aprendidas**

El versionado de API exitoso no se trata de crear nuevas URLs, sino de dar tiempo a los consumidores para migrar. Un contrato transparente evoluciona respetando tanto la necesidad del producto de avanzar como la estabilidad que requieren los clientes. Identificar puntos de leverage como un base controller reduce drásticamente el trabajo mecánico. Y encontrar outliers temprano (como el controlador de autenticación con ruta no estándar) evita sorpresas en producción.`,
  contentEn: `**The problem: evolve without breaking**

Our internal API had 24 controllers in production when we needed to add new functionality: advanced filters, calculated fields, new endpoints. But our consumers were heterogeneous: mobile apps updating every two weeks, web apps updating monthly, and legacy integrations that couldn't be updated due to client restrictions. A flag day wasn't viable — breaking twenty-four endpoints simultaneously would have been a support disaster.

**The wrong approach**

We considered three options: (1) a flag day forcing all clients to update simultaneously — unworkable given diverse release cycles. (2) freezing the API forever — the business needed new features. (3) HATEOAS as a full discovery mechanism — overengineering that added unnecessary complexity for frontend teams accustomed to explicit contracts.

**The solution: Asp.Versioning.Mvc with dual routes**

I used Asp.Versioning.Mvc with URL-segment versioning. The key was keeping legacy routes working while adding new versioned routes:

\`\`\`csharp
// Program.cs
builder.Services.AddApiVersioning(options =>
{
    options.AssumeDefaultVersionWhenUnspecified = true;
    options.DefaultApiVersion = new ApiVersion(1, 0);
    options.ReportApiVersions = true;
    options.ApiVersionReader = new UrlSegmentApiVersionReader();
});
\`\`\`

Each existing controller received two route attributes — the legacy and the versioned one:

\`\`\`csharp
[ApiVersion("1.0")]
[Route("api/v{version}/[controller]")]
[Route("api/[controller]")]
public class ClienteController : ControllerBase
{
    // Code doesn't change — only the attributes
}
\`\`\`

We leveraged MyBaseController covering 5 controllers. A single \`[ApiVersion("1.0")]\` attribute on the base covered 5 endpoints at once:

\`\`\`csharp
[ApiVersion("1.0")]
public class MyBaseController : ControllerBase
{
    // Shared logic for 5 controllers
}
\`\`\`

The authentication outlier used a non-standard route (\`[Route("[controller]")]\` without \`api/\`). We handled it explicitly:

\`\`\`csharp
[ApiVersion("1.0")]
[Route("[controller]")]
[Route("api/v{version}/[controller]")]
public class AutenticacionController : ControllerBase { }
\`\`\`

Route architecture:

\`\`\`
Legacy clients:  GET /api/Cliente/{nit}     → V1 (unchanged)
New clients:     GET /api/v2/Cliente/{nit}   → V2 (new features)
                 GET /api/v1/Cliente/{nit}   → V1 (same as legacy)
\`\`\`

**The impact**

Zero changes to existing clients. Legacy apps continue calling exactly the same endpoints and receiving the same responses. New clients use versioned routes for additional functionality. Swagger shows separate documents per version. When we needed to add a V2 controller, we created it in \`Controllers/V2/\` with \`[ApiVersion("2.0")]\` and it worked. Twenty-seven tasks were implemented and verified. Since deployment, zero incidents attributable to versioning.

**Lessons learned**

Successful API versioning isn't about creating new URLs — it's about giving consumers time to migrate. A transparent contract evolves respecting both the product's need to advance and the stability clients require. Identifying leverage points like a base controller drastically reduces mechanical work. And finding outliers early (like the authentication controller with a non-standard route) prevents production surprises.`,
  relatedIds: ['dual-frontend-clean-architecture-dotnet-10'],
}
