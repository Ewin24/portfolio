import type { BlogPost } from '../../../types'

export const dualFrontendCleanArchitectureDotnet10: Omit<BlogPost, 'readingTime'> = {
  id: 'dual-frontend-clean-architecture-dotnet-10',
  slug: 'dual-frontend-clean-architecture-dotnet-10',
  title: 'Diseñé un ERP donde la capa de presentación (Blazor) y la REST API son intercambiables gracias a Clean Architecture',
  titleEn: 'I Designed an ERP Where the Presentation Layer (Blazor) and REST API Are Interchangeable Thanks to Clean Architecture',
  date: '2026-07-01',
  tags: ['.NET', 'clean architecture', 'Blazor', 'ASP.NET Core', 'C#'],
  category: 'arquitectura',
  featured: true,
  excerpt:
    'Cómo logré que Blazor y la API compartieran exactamente la misma lógica de negocio en un ERP de producción mediante inyección de dependencias en Clean Architecture, eliminando duplicación y acelerando el desarrollo de características.',
  excerptEn:
    'How I made Blazor and the API share identical business logic in a production ERP through dependency injection in Clean Architecture, eliminating duplication and accelerating feature development.',
  content: `**El problema: dos frontends para el mismo ERP**

En la empresa necesitábamos un ERP que atendiera dos tipos de consumidores: sistemas externos mediante REST API para integraciones con bancos y logística, y usuarios internos mediante una interfaz web rica con MudBlazor. La tentación inicial fue hacer que Blazor llamara a la API para reutilizar lógica, pero eso generaba sobrecarga de red innecesaria para operaciones internas y duplicación de manejo de autenticación (cookies vs JWT). Más crítico aún: cualquier cambio en reglas de negocio requería actualizar tanto la API como el cliente Blazor, con riesgo de inconsistencias y doble testing.

**El approach equivocado**

Primero intentamos que las páginas Blazor fueran meros consumidores de la API. Cada acción del usuario implicaba una ronda HTTP adicional, incluso para operaciones triviales como validar un campo. Luego probamos crear servicios separados por frontend: uno para API y otro para Blazor. Esto resultó en mantenimiento dual: cada nueva regla de negocio (como cálculo de impuestos regionales) debía implementarse dos veces. La autenticación también se duplicó: validación de cookies en Blazor y validación de tokens en API, con riesgo de desincronización en políticas de expiración.

**La solución: Application Services compartidos**

Aplicamos Clean Architecture con seis proyectos .NET 10: Domain (entidades), Contracts (DTOs compartidos), Application (casos de uso), Infrastructure (Dapper, repositorios), API (controladores REST) y un frontend web con Blazor Server. La clave: tanto la API como Blazor inyectan los mismos Application Services directamente desde un contenedor DI compartido. No hay llamadas HTTP entre capas de presentación — ambas acceden a la lógica de negocio mediante inyección directa.

\`\`\`
+----------------+     +---------------------+     +------------------+
|  Web Frontend  |     |   Application        |     |   Domain Model   |
| (Blazor Server)|<----|   Services (shared)  |<----|   (Domain)       |
+----------------+     +---------------------+     +------------------+
         ^                        ^
         |                        |
+----------------+     +---------------------+
|  REST API      |     |   Infrastructure    |
| (Controllers)  |<----|   (Infrastructure)  |
+----------------+     +---------------------+
\`\`\`

La interfaz del servicio de aplicación es simple:

\`\`\`csharp
public interface IOrdenService
{
    Task<OrdenDto> CrearOrdenAsync(CrearOrdenCommand comando);
    Task<IEnumerable<OrdenDto>> ObtenerOrdenesPendientesAsync();
    Task<bool> AprobarOrdenAsync(int ordenId, string usuario);
}
\`\`\`

El registro DI es idéntico para ambos entry points:

\`\`\`csharp
builder.Services.AddScoped<IOrdenService, OrdenService>();
builder.Services.AddScoped<IOrdenRepository, OrdenRepository>();
\`\`\`

En Blazor se inyecta con \`@inject\`:

\`\`\`csharp
@inject IOrdenService OrdenService

@code {
    protected override async Task OnInitializedAsync()
    {
        Ordenes = await OrdenService.ObtenerOrdenesPendientesAsync();
    }
}
\`\`\`

Y en el controller de la API, exactamente el mismo patrón:

\`\`\`csharp
[ApiController]
[Route("api/[controller]")]
public class OrdenController : ControllerBase
{
    private readonly IOrdenService _ordenService;

    public OrdenController(IOrdenService ordenService)
        => _ordenService = ordenService;

    [HttpPost]
    public async Task<ActionResult<OrdenDto>> Crear(
        [FromBody] CrearOrdenCommand comando)
    {
        var orden = await _ordenService.CrearOrdenAsync(comando);
        return CreatedAtAction(nameof(Obtener), new { id = orden.Id }, orden);
    }
}
\`\`\`

**El impacto**

Al compartir Application Services entre Blazor y API, logramos cero duplicación de lógica de negocio. Cada nueva regla se implementa una sola vez y está disponible inmediatamente en ambos frontends. Los DTOs definidos en Contracts se reutilizan sin transformación en Blazor pages y en respuestas de API. El tiempo para implementar una característica que afecta ambos frontends se redujo aproximadamente un sesenta por ciento comparado con el enfoque de doble implementación. Las pruebas unitarias de Application Services validan el comportamiento para ambas capas de presentación simultáneamente.

**Lecciones aprendidas**

El verdadero valor de Clean Architecture no reside principalmente en la testabilidad (aunque es un beneficio importante), sino en su capacidad para hacer que la lógica de negocio sea verdaderamente compartible entre múltiples consumidores. Cuando diseñamos pensando en múltiples puntos de entrada (web, API, workers) desde el inicio, evitamos el costo oculto de la duplicación que surge cuando se añaden nuevos canales después. La clave técnica fue reconocer que la capa de aplicación no debe conocer nada sobre el mecanismo de entrega (HTTP, SignalR, cola) sino enfocarse exclusivamente en orquestar reglas de dominio. Esta separación permitió que Blazor operara con latencia interna mínima mientras la API mantenía su contrato externo estable, todo usando exactamente el mismo código de negocio.`,
  contentEn: `**The problem: two frontends for the same ERP**

At the company we needed an ERP serving two consumer types: external systems via REST API for bank and logistics integrations, and internal users via a rich MudBlazor web interface. The initial temptation was making Blazor call the API to reuse logic, but this introduced unnecessary network overhead for internal operations and duplicated authentication handling (cookies vs JWT). More critically: any business rule change required updates in both API and Blazor clients, risking inconsistencies and double testing.

**The wrong approach**

First we tried making Blazor pages mere API consumers. Each user action triggered an extra HTTP roundtrip, even for trivial operations like field validation. Then we attempted creating frontend-specific services: one for the API, another for Blazor. This resulted in dual maintenance: every new business rule had to be implemented twice. Authentication also duplicated: cookie validation in Blazor versus token validation in the API, risking desynchronization in expiration policies.

**The solution: shared Application Services**

We applied Clean Architecture with six .NET 10 projects: Domain (entities), Contracts (shared DTOs), Application (use cases), Infrastructure (Dapper, repositories), API (REST controllers), and a web frontend with Blazor Server. The key: both API and Blazor inject the same Application Services directly from a shared DI container. No HTTP calls between presentation layers — both access business logic via direct injection.

\`\`\`
+----------------+     +---------------------+     +------------------+
|  Web Frontend  |     |   Application        |     |   Domain Model   |
| (Blazor Server)|<----|   Services (shared)  |<----|   (Domain)       |
+----------------+     +---------------------+     +------------------+
         ^                        ^
         |                        |
+----------------+     +---------------------+
|  REST API      |     |   Infrastructure    |
| (Controllers)  |<----|   (Infrastructure)  |
+----------------+     +---------------------+
\`\`\`

The application service interface is simple:

\`\`\`csharp
public interface IOrdenService
{
    Task<OrdenDto> CrearOrdenAsync(CrearOrdenCommand comando);
    Task<IEnumerable<OrdenDto>> ObtenerOrdenesPendientesAsync();
    Task<bool> AprobarOrdenAsync(int ordenId, string usuario);
}
\`\`\`

The DI registration is identical for both entry points:

\`\`\`csharp
builder.Services.AddScoped<IOrdenService, OrdenService>();
builder.Services.AddScoped<IOrdenRepository, OrdenRepository>();
\`\`\`

In Blazor it's injected with \`@inject\`:

\`\`\`csharp
@inject IOrdenService OrdenService

@code {
    protected override async Task OnInitializedAsync()
    {
        Ordenes = await OrdenService.ObtenerOrdenesPendientesAsync();
    }
}
\`\`\`

And in the API controller, the exact same pattern:

\`\`\`csharp
[ApiController]
[Route("api/[controller]")]
public class OrdenController : ControllerBase
{
    private readonly IOrdenService _ordenService;

    public OrdenController(IOrdenService ordenService)
        => _ordenService = ordenService;

    [HttpPost]
    public async Task<ActionResult<OrdenDto>> Crear(
        [FromBody] CrearOrdenCommand comando)
    {
        var orden = await _ordenService.CrearOrdenAsync(comando);
        return CreatedAtAction(nameof(Obtener), new { id = orden.Id }, orden);
    }
}
\`\`\`

**The impact**

By sharing Application Services between Blazor and API, we achieved zero duplication of business logic. Each new rule is implemented once and immediately available in both frontends. Contracts-defined DTOs are reused without transformation in Blazor pages and API responses. Feature implementation time affecting both frontends dropped approximately sixty percent compared to dual implementation. Application Services unit tests validate behavior for both presentation layers simultaneously.

**Lessons learned**

Clean Architecture's true value isn't primarily testability (though it's an important benefit) but its ability to make business logic genuinely shareable across multiple consumers. When designing for multiple entry points (web, API, workers) from the outset, we avoid the hidden cost of duplication that arises when adding channels later. The technical key was recognizing that the application layer must know nothing about the delivery mechanism (HTTP, SignalR, queue) and focus solely on orchestrating domain rules. This separation allowed Blazor to operate with minimal internal latency while the API maintained its external contract stable, using identical business logic.`,
  relatedIds: ['clean-architecture-los'],
}
