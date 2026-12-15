import type { BlogPost } from '../../../types'

export const crossSystemOrchestrationWithoutCoupling: Omit<BlogPost, 'readingTime'> = {
  id: 'cross-system-orchestration-without-coupling',
  slug: 'orquestacion-cross-system-sin-acoplamiento',
  title: 'Una orden de trabajo recorre 3 sistemas sin que ninguno se acople al otro: el orquestador es un método, no un microservicio',
  titleEn: 'A work order travels through 3 systems without any coupling to each other: the orchestrator is a method, not a microservice',
  date: '2026-09-01',
  tags: ['arquitectura', '.NET', 'patrones', 'orquestación', 'integraciones'],
  category: 'arquitectura',
  featured: true,
  excerpt:
    'Cuando una orden de producción necesita notificar por email, guardar PDFs en la nube y actualizar el estado en otro sistema, la tentación es crear un orquestador. Pero a veces el orquestador correcto es un método de 30 líneas.',
  excerptEn:
    'When a production order needs to notify by email, save PDFs to the cloud, and update status in another system, the temptation is to build an orchestrator service. But sometimes the right orchestrator is a 30-line method.',
  content: `**El problema: una orden que no vive en un solo sistema**

En el flujo de producción, una orden de trabajo sigue este ciclo: el ERP empresarial la gestiona, el sistema de gestión notifica al proveedor via email con PDFs adjuntos, Azure Blob Storage guarda la documentación, y el sistema central marca la orden como enviada. Son tres sistemas diferentes, cada uno con su propia base de datos, su propio equipo, su propio ciclo de deploy. El desafío: coordinar todo esto sin crear un monstruo distribuido.

El síntoma más visible era que cuando un proveedor llamaba diciendo "no recibí la orden", nadie podía responder rápido. ¿Falló el email? ¿El PDF no se generó? ¿El sistema de almacenamiento devolvió error? Empezaba una ronda de revisiones en tres sistemas diferentes.

**El approach equivocado**

La primera idea fue construir un servicio orquestador dedicado, un nuevo proyecto con su propio deploy, su propia base de datos, su propio pipeline CI/CD. Un microservicio para "orquestar órdenes". Esto implicaba: (1) agregar latencia de red entre el orquestador y cada sistema, (2) duplicar lógica de negocio porque el orquestador necesitaba saber demasiado sobre cada sistema, (3) un nuevo punto de fallo en la cadena.

**La solución: orquestación en un service method**

En lugar de un nuevo servicio, implementé la orquestación dentro del Application Service existente. El método \`NotificarDespachoOrdenTrabajo\` encadena tres operaciones secuenciales usando interfaces desacopladas:

\`\`\`csharp
public async Task<ResultadoNotificacion> NotificarDespachoOrdenTrabajoAsync(
    NotificarDespachoRequest request)
{
    // 1. Enviar email con PDFs via Infobip
    var emailResult = await _emailService.EnviarCorreoConAdjuntosAsync(
        request.ToEmail, request.Subject, request.HtmlContent,
        request.Adjuntos);

    if (!emailResult.Exitoso) return Fallo(emailResult.Error);

    // 2. Subir PDFs a Azure Blob Storage
    foreach (var adjunto in request.Adjuntos)
    {
        adjunto.Contenido.Position = 0; // resetear stream
        await _azureStorage.GuardarAsync(
            $"ordenes/{request.OrdenId}/{adjunto.Nombre}",
            adjunto.Contenido);
    }

    // 3. Marcar orden como enviada en el ERP empresarial
    var codigoEstado = await _erpEmpresarialService.MarcarEnvioFormatoAsync(
        request.OrdenId);

    return Exito(codigoEstado);
}
\`\`\`

Cada integración se define como una interfaz independiente:

\`\`\`csharp
public interface IEmailService
{
    Task<EmailResult> EnviarCorreoConAdjuntosAsync(
        string to, string subject, string html,
        List<AttachmentDto> attachments);
}

public interface IAzureStorageService
{
    Task GuardarAsync(string blobName, Stream content);
}

public interface ISistemaCentralService
{
    Task<int> MarcarEnvioFormatoAsync(int ordenId);
}
\`\`\`

Los responsables del envío se cargan dinámicamente desde la API del ERP empresarial, en lugar de estar hardcodeados:

\`\`\`csharp
var responsables = await _erpEmpresarialApi.ObtenerResponsablesProcesoAsync(
    request.ProcesoId);
\`\`\`

Flujo completo:

\`\`\`
UI Submit → [Sistema de Gestión]
                ↓
         [Infobip Email] → notificar proveedor con PDFs
                ↓
         [Azure Blob] → almacenar documentos
                ↓
         [ERP empresarial] → MarcarEnvioFormato
\`\`\`

**El impacto**

Cero servicios nuevos que deployar. Cero archivos temporales en disco (los streams de PDF se resetean con Position = 0 en vez de guardarse). Trazabilidad completa porque cada paso se loguea con el mismo TransactionId del email. Si el paso 3 falla, el paso 2 puede revertirse. Los interfaces permiten mockear cada integración en tests unitarios. El método completo tiene menos de cuarenta líneas.

**Lecciones aprendidas**

Orquestación no requiere un microservicio dedicado ni una cola de mensajes. Un Application Service bien diseñado puede encadenar operaciones cross-system sin acoplar los sistemas entre sí. La clave está en los límites de interfaz, no en los límites físicos de servicio. Cada sistema expone una interfaz, el service method las orquesta. Los PDFs en memoria sin archivos temporales son un detalle que parece menor pero elimina toda una categoría de bugs (archivos huérfanos, permisos, limpieza). Y cargar dinámicamente los responsables desde la API en lugar de hardcodearlos significa que el negocio puede cambiar quién recibe cada notificación sin tocar una línea de código.`,
  contentEn: `**The problem: an order that lives in no single system**

In the production workflow, a work order follows this cycle: the central ERP manages it, the management system notifies the supplier via email with attached PDFs, Azure Blob Storage stores the documentation, and the central system marks the order as sent. Three different systems, each with its own database, its own team, its own deployment cycle. The challenge: coordinate all this without creating a distributed monster.

The most visible symptom was that when a supplier called saying "I didn't receive the order," no one could answer quickly. Did the email fail? Was the PDF not generated? Did the storage system return an error? A round of cross-system investigation would begin.

**The wrong approach**

The first idea was building a dedicated orchestrator service: a new project with its own deploy, its own database, its own CI/CD pipeline. A microservice to "orchestrate orders." This meant: (1) adding network latency between the orchestrator and each system, (2) duplicating business logic because the orchestrator needed to know too much about each system, (3) a new point of failure in the chain.

**The solution: orchestration in a service method**

Instead of a new service, I implemented orchestration inside the existing Application Service. The \`NotificarDespachoOrdenTrabajo\` method chains three sequential operations using decoupled interfaces:

\`\`\`csharp
public async Task<ResultadoNotificacion> NotificarDespachoOrdenTrabajoAsync(
    NotificarDespachoRequest request)
{
    // 1. Send email with PDFs via Infobip
    var emailResult = await _emailService.EnviarCorreoConAdjuntosAsync(
        request.ToEmail, request.Subject, request.HtmlContent,
        request.Adjuntos);

    if (!emailResult.Exitoso) return Fallo(emailResult.Error);

    // 2. Upload PDFs to Azure Blob Storage
    foreach (var adjunto in request.Adjuntos)
    {
        adjunto.Contenido.Position = 0; // reset stream position
        await _azureStorage.GuardarAsync(
            $"ordenes/{request.OrdenId}/{adjunto.Nombre}",
            adjunto.Contenido);
    }

    // 3. Mark order as sent in the central ERP
    var codigoEstado = await _erpEmpresarialService.MarcarEnvioFormatoAsync(
        request.OrdenId);

    return Exito(codigoEstado);
}
\`\`\`

Each integration is defined as its own interface:

\`\`\`csharp
public interface IEmailService
{
    Task<EmailResult> EnviarCorreoConAdjuntosAsync(
        string to, string subject, string html,
        List<AttachmentDto> attachments);
}

public interface IAzureStorageService
{
    Task GuardarAsync(string blobName, Stream content);
}

public interface ISistemaCentralService
{
    Task<int> MarcarEnvioFormatoAsync(int ordenId);
}
\`\`\`

The notification responsables are loaded dynamically from the central ERP API, rather than being hardcoded:

\`\`\`csharp
var responsables = await _erpEmpresarialApi.ObtenerResponsablesProcesoAsync(
    request.ProcesoId);
\`\`\`

Complete flow:

\`\`\`
UI Submit → [Sistema de Gestión]
                ↓
         [Infobip Email] → notify supplier with PDFs
                ↓
         [Azure Blob] → store documents
                ↓
         [Central ERP] → MarcarEnvioFormato
\`\`\`

**The impact**

Zero new services to deploy. Zero temporary files on disk (PDF streams are reset with Position = 0 instead of being saved). Full traceability because each step is logged with the same TransactionId from the email. If step 3 fails, step 2 can be rolled back. Interfaces allow mocking each integration for unit tests. The complete method is under forty lines.

**Lessons learned**

Orchestration doesn't require a dedicated microservice or a message queue. A well-designed Application Service method can chain cross-system operations without coupling the systems to each other. The key is interface boundaries, not physical service boundaries. Each system exposes an interface, the service method orchestrates them. PDFs in memory without temp files is a detail that seems minor but eliminates an entire category of bugs (orphan files, permissions, cleanup). And loading responsables dynamically from the API instead of hardcoding them means the business can change who receives each notification without touching a single line of code.`,
  relatedIds: ['comunicaciones-api-centralizada'],
}
