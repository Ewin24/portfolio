import type { BlogPost } from '../../../types'

export const domainExceptionProblemdetailsPipeline: Omit<BlogPost, 'readingTime'> = {
  id: 'domain-exception-problemdetails-pipeline',
  slug: 'error-handling-middleware-pipeline',
  title: 'Todo el error handling de mi API se reduce a dos archivos: así eliminé los try-catch de mis controladores',
  titleEn: 'My entire API error handling lives in two files: how I eliminated try-catch from my controllers',
  date: '2026-07-15',
  tags: ['arquitectura', '.NET', 'ASP.NET Core', 'patrones', 'C#'],
  category: 'arquitectura',
  featured: true,
  excerpt:
    'Cada controller tenía su propio try-catch, cada error devolvía un formato distinto, y los mensajes mezclaban detalles técnicos con reglas de negocio. Unificarlo todo en dos archivos — DomainExceptions.cs + ExceptionHandlingMiddleware — cambió la forma en que pensamos los errores.',
  excerptEn:
    'Every controller had its own try-catch, each error returned a different format, and messages mixed technical details with business rules. Unifying it all in two files — DomainExceptions.cs + ExceptionHandlingMiddleware — changed how we think about errors.',
  content: `**El problema: error handling en cada esquina**

Cuando heredé el código del ERP empresarial, cada controller manejaba errores a su manera. Algunos tenían try-catch que devolvían 200 con un flag "success: false". Otros lanzaban excepciones genéricas Exception que terminaban en 500. Y algunos directamente no manejaban nada — si el service fallaba, el usuario veía una página amarilla de error de ASP.NET. No había consistencia. Cada tres meses aparecía un bug donde un endpoint devolvía "Error: Object reference not set to an instance of an object" al cliente, filtrando detalles internos de infraestructura.

El problema raíz era que los errores de negocio (cliente no encontrado, crédito insuficiente) y los errores técnicos (timeout de base de datos, serialización JSON) se trataban exactamente igual: como excepciones sin tipo en el catch del controller.

**El approach equivocado**

Intentamos estandarizar con un helper estático \`ErrorResponseHelper\` que todos los controllers llamarían. El helper crecía sin control: cada nuevo caso de error agregaba un método más. Pronto teníamos treinta métodos estáticos, algunos con lógica de negocio hardcodeada, otros con traducciones de mensajes mezcladas con HTTP status codes. Era un cajón de sastre con dependencias de infrastructure y dominio al mismo tiempo.

**La solución: excepciones tipadas + middleware**

Reduje todo el error handling a dos archivos. El primero es DomainExceptions.cs, que contiene TODAS las excepciones de negocio como clases selladas tipadas:

\`\`\`csharp
public abstract class DomainException : Exception
{
    protected DomainException(string message) : base(message) { }
}

public sealed class CredencialesInvalidasException()
    : DomainException("Credenciales inválidas") { }

public sealed class NotFoundException(string message)
    : DomainException(message) { }

public sealed class ValidacionNegocioException(string message)
    : DomainException(message) { }

public sealed class IpNoAutorizadaException()
    : DomainException("IP no autorizada") { }
\`\`\`

El segundo archivo es ExceptionHandlingMiddleware, el único lugar donde las excepciones de dominio se convierten en respuestas HTTP:

\`\`\`csharp
public class ExceptionHandlingMiddleware
{
    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (DomainException ex)
        {
            context.Response.StatusCode = ex switch
            {
                CredencialesInvalidasException => 401,
                IpNoAutorizadaException => 403,
                NotFoundException => 404,
                ValidacionNegocioException => 400,
                _ => 500
            };

            await context.Response.WriteAsJsonAsync(new ProblemDetails
            {
                Title = ex.GetType().Name.Replace("Exception", ""),
                Status = context.Response.StatusCode,
                Detail = _env.IsDevelopment() ? ex.Message : null
            });
        }
    }
}
\`\`\`

El patrón es simple: los servicios lanzan excepciones tipadas de dominio. El middleware las atrapa y las transforma a RFC 7807 ProblemDetails. Los controllers no tienen ni un solo try-catch:

\`\`\`csharp
[HttpPost("login")]
public async Task<ActionResult<LoginResponse>> Login(LoginRequest request)
{
    var usuario = await _authService.ValidarLoginAsync(request.User, request.Password);
    var token = await _authService.GenerarTokenAsync(usuario);
    return Ok(token);
}
\`\`\`

Flujo completo:

\`\`\`
AuthService.ValidarLoginAsync()
    throws CredencialesInvalidasException
        ↓
ExceptionHandlingMiddleware catches
        ↓
Switch expression → 401 + ProblemDetails
        ↓
Cliente recibe: {"title":"CredencialesInvalidas","status":401}
\`\`\`

**El impacto**

El cambio fue inmediato: cero try-catch en todos los controllers del ERP. Cualquier desarrollador nuevo entiende el error handling en cinco minutos abriendo dos archivos. Cuando el negocio pidió un nuevo tipo de error (ej: "cuenta bloqueada"), agregamos una clase de tres líneas en DomainExceptions.cs y su mapeo en el middleware — cero controllers modificados. En producción, los errores de dominio devuelven un título genérico sin detalles técnicos, pero en desarrollo el mensaje completo ayuda al debugging. El formato ProblemDetails (RFC 7807) es un estándar, no inventamos nada.

**Lecciones aprendidas**

El error handling no es responsabilidad de los controllers. Es un concern transversal que pertenece al middleware. Cada vez que veo un try-catch en un controller, sé que hay una abstracción faltante. Las excepciones de dominio tipadas son la mejor documentación viva de "qué puede salir mal" en el sistema: abres DomainExceptions.cs y ves todos los casos de error de negocio en una pantalla. El patrón middleware + excepciones tipadas es tan simple que cuesta creer que funcionó tan bien. Pero funcionó porque respeta la separación de capas: dominio define qué puede fallar, infraestructura decide cómo se expresa HTTP.`,
  contentEn: `**The problem: error handling everywhere**

When I inherited the ERP codebase, every controller handled errors differently. Some had try-catch blocks returning 200 with a "success: false" flag. Others threw generic Exception that ended up as 500. And some handled nothing at all — if the service failed, the user saw ASP.NET's yellow error page. There was no consistency. Every few months a bug surfaced where an endpoint returned "Error: Object reference not set to an instance of an object" to the client, leaking internal infrastructure details.

The root problem was that business errors (client not found, insufficient credit) and technical errors (database timeout, JSON serialization) were treated identically: as untyped exceptions in the controller's catch block.

**The wrong approach**

We tried standardizing with a static ErrorResponseHelper that all controllers would call. The helper grew uncontrollably: each new error case added another method. Soon we had thirty static methods, some with hardcoded business logic, others with message translations mixed with HTTP status codes. It was a catch-all with infrastructure and domain dependencies at the same time.

**The solution: typed exceptions + middleware**

I reduced all error handling to two files. The first is DomainExceptions.cs, containing ALL business exceptions as typed sealed classes:

\`\`\`csharp
public abstract class DomainException : Exception
{
    protected DomainException(string message) : base(message) { }
}

public sealed class CredencialesInvalidasException()
    : DomainException("Invalid credentials") { }

public sealed class NotFoundException(string message)
    : DomainException(message) { }

public sealed class ValidacionNegocioException(string message)
    : DomainException(message) { }

public sealed class IpNoAutorizadaException()
    : DomainException("Unauthorized IP") { }
\`\`\`

The second file is ExceptionHandlingMiddleware, the only place where domain exceptions become HTTP responses:

\`\`\`csharp
public class ExceptionHandlingMiddleware
{
    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (DomainException ex)
        {
            context.Response.StatusCode = ex switch
            {
                CredencialesInvalidasException => 401,
                IpNoAutorizadaException => 403,
                NotFoundException => 404,
                ValidacionNegocioException => 400,
                _ => 500
            };

            await context.Response.WriteAsJsonAsync(new ProblemDetails
            {
                Title = ex.GetType().Name.Replace("Exception", ""),
                Status = context.Response.StatusCode,
                Detail = _env.IsDevelopment() ? ex.Message : null
            });
        }
    }
}
\`\`\`

The pattern is simple: services throw typed domain exceptions. The middleware catches them and transforms them into RFC 7807 ProblemDetails. Controllers have zero try-catch blocks:

\`\`\`csharp
[HttpPost("login")]
public async Task<ActionResult<LoginResponse>> Login(LoginRequest request)
{
    var usuario = await _authService.ValidarLoginAsync(request.User, request.Password);
    var token = await _authService.GenerarTokenAsync(usuario);
    return Ok(token);
}
\`\`\`

Complete flow:

\`\`\`
AuthService.ValidarLoginAsync()
    throws CredencialesInvalidasException
        ↓
ExceptionHandlingMiddleware catches
        ↓
Switch expression → 401 + ProblemDetails
        ↓
Client receives: {"title":"CredencialesInvalidas","status":401}
\`\`\`

**The impact**

The change was immediate: zero try-catch across all ERP controllers. Any new developer understands error handling in five minutes by opening two files. When the business requested a new error type ("account locked"), we added a three-line class in DomainExceptions.cs and its mapping in the middleware — zero controllers modified. In production, domain errors return a generic title without technical details, but in development the full message aids debugging. The ProblemDetails format (RFC 7807) is a standard — we didn't invent anything.

**Lessons learned**

Error handling is not a controller responsibility. It's a cross-cutting concern that belongs in middleware. Every time I see a try-catch in a controller, I know there's a missing abstraction. Typed domain exceptions are the best living documentation of "what can go wrong" in the system: open DomainExceptions.cs and see every business error case on one screen. The middleware-plus-typed-exceptions pattern is so simple it's hard to believe it worked this well. But it worked because it respects layer separation: domain defines what can fail, infrastructure decides how it's expressed over HTTP.`,
  relatedIds: ['dual-frontend-clean-architecture-dotnet-10'],
}
