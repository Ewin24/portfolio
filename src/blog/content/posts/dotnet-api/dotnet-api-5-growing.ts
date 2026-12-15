import type { BlogPost } from '../../../types'

export const dotnetApi5Growing: Omit<BlogPost, 'readingTime'> = {
  id: 'dotnet-api-5-growing',
  slug: 'guia-dotnet-api-5-crecer',
  title: 'API en .NET, parte 5: crecer con trabajo en segundo plano, límites y cuotas',
  titleEn: '.NET API, Part 5: Growing With Background Work, Rate Limits and Quotas',
  date: '2026-12-04',
  tags: ['.NET', 'C#', 'ASP.NET Core', 'BackgroundService', 'rate limiting', 'cuotas'],
  category: 'arquitectura',
  featured: false,
  series: 'Building .NET APIs',
  seriesOrder: 5,
  excerpt:
    'Última parte de la guía. Lo que agrego cuando la API empieza a tener uso: una cola en memoria y un worker para sacar el trabajo lento de la petición, trabajos de reloj detrás de un interruptor, límites por minuto con un 429 que tiene la misma forma que cualquier otro error y cuotas mensuales por cliente. Cada cosa es una clase más sobre las cuatro capas. Y una nota honesta sobre el versionado: por qué todavía no lo necesito y qué hago en su lugar.',
  excerptEn:
    'Last part of the guide. What I add once the API starts getting real use: an in-memory queue and a worker to move slow work out of the request, clock-driven jobs behind a switch, per-minute limits with a 429 shaped like every other error, and monthly quotas per customer. Each one is one more class on top of the four layers. Plus an honest note on versioning: why I do not need it yet and what I do instead.',
  content: `Al terminar esta parte tu API hace tres cosas que al principio no necesitaba: responde rápido aunque el trabajo sea lento, ejecuta tareas que nadie pide por HTTP y le dice que no, con un error que el cliente entiende, a quien la usa de más. Ninguna de las tres cambia la estructura: cada una es una clase y unas líneas de registro sobre las cuatro capas.

Es la quinta y última parte. En la [parte 4](#blog/article/guia-dotnet-api-4-pruebas) dejamos pruebas que pasan por el pipeline HTTP; aquí las uso para fijar cada pieza nueva.

Un aviso: en una parte sobre crecer se espera el versionado de rutas. Ninguna de las dos APIs de las que salen estas prácticas versiona sus rutas, así que más abajo cuento qué hago en su lugar y dónde sí lo hice.

**El problema: todo ocurre dentro de la petición**

Una API recién hecha trata todas las peticiones igual: llega, se hace todo el trabajo, se responde. Confirmar un pedido termina viéndose así:

\`\`\`csharp
[HttpPost("{id:int}/confirm")]
public async Task<IActionResult> Confirm(int id, CancellationToken ct)
{
    var order = await _orders.ConfirmAsync(id, ct);
    await _pdf.RenderAsync(order, ct);             // slow
    await _email.SendConfirmationAsync(order, ct); // slow, and it can fail
    return Ok(order);
}
\`\`\`

Tiene tres problemas. El cliente espera por algo que no necesita para seguir: el pedido ya quedó confirmado en la primera línea del método. Si el correo falla, la petición devuelve un error aunque el pedido sí se confirmó, y el usuario lo intenta otra vez. Y nada impide que alguien llame cien veces por minuto al endpoint más caro que tienes.

Lo que se suele hacer es subir el timeout, envolver el correo en un try/catch vacío o lanzar un Task.Run sin esperarlo. Las tres opciones esconden el problema, y la tercera sigue corriendo con dependencias que el contenedor ya liberó.

**Paso 1: una cola en memoria para lo que puede esperar**

La decisión es separar lo que el cliente necesita para seguir de lo que puede ocurrir un momento después. Lo segundo va a una cola dentro del mismo proceso. La cola es una clase pequeña de la capa de aplicación que envuelve un Channel<T> acotado:

\`\`\`csharp
public sealed class OrderEmailQueue(ILogger<OrderEmailQueue> logger)
{
    public const int Capacity = 500;

    private readonly Channel<int> _orders = Channel.CreateBounded<int>(
        new BoundedChannelOptions(Capacity) { FullMode = BoundedChannelFullMode.Wait, SingleReader = true });

    public void Enqueue(int orderId)
    {
        if (!_orders.Writer.TryWrite(orderId))
            logger.LogWarning("Order email queue is full: {OrderId} was not queued", orderId);
    }

    public IAsyncEnumerable<int> ReadAllAsync(CancellationToken ct) => _orders.Reader.ReadAllAsync(ct);
}
\`\`\`

Hay tres decisiones en esas líneas. La capacidad es fija, porque una cola sin límite convierte una ráfaga en un problema de memoria. Enqueue nunca bloquea: usa TryWrite, que no espera. Y el modo es Wait y no DropWrite por una razón que no es obvia: con DropWrite, TryWrite responde true aunque haya descartado el elemento; con Wait devuelve false cuando la cola está llena, y eso me deja escribir el aviso en el log. En el [artículo sobre trabajo en segundo plano sin broker](#blog/article/trabajo-en-segundo-plano-channel-sin-broker) usé DropWrite y cerré diciendo que la próxima vez registraría la saturación. Esta es esa próxima vez.

El controlador queda corto: confirma el pedido, llama a Enqueue y responde. Del otro lado hay un BackgroundService que lee la cola:

\`\`\`csharp
protected override async Task ExecuteAsync(CancellationToken stop)
{
    await foreach (var orderId in queue.ReadAllAsync(stop))
    {
        try
        {
            await using var scope = scopes.CreateAsyncScope();
            var mailer = scope.ServiceProvider.GetRequiredService<IOrderMailer>();
            await mailer.SendConfirmationAsync(orderId, stop);
        }
        catch (OperationCanceledException) when (stop.IsCancellationRequested) { return; }
        catch (Exception ex) { logger.LogError("Order email failed: {ErrorType}", ex.GetType().Name); }
    }
}
\`\`\`

Aquí importan tres cosas. El worker es singleton y lo que usa tiene alcance, así que crea un alcance por elemento en lugar de recibir esas dependencias en el constructor; el artículo anterior lo explica con detalle y no lo repito. Cada elemento tiene su propio try/catch, porque una excepción sin controlar detiene el servicio y con él la cola. Y el log guarda solo el tipo de la excepción: los errores de envío de correo pueden traer la dirección del destinatario en el mensaje, y no quiero datos personales en los logs.

Lo que acepto con esta cola es que vive en memoria. Si el proceso se reinicia, lo que estaba en ella se pierde. Por eso solo encolo trabajo que se puede volver a pedir: el pedido ya está confirmado en la base de datos y lo que se pierde es el aviso. Si perder el elemento dejara los datos a medias, esta no sería la herramienta.

Dos pruebas fijan ese comportamiento: una llena la cola por encima de su capacidad y comprueba que Enqueue no bloquea; la otra hace fallar un envío y comprueba que el worker sigue con el siguiente.

**Paso 2: el trabajo que nadie pide**

El segundo tipo de trabajo no nace de una petición: nace del reloj. Avisar de los pedidos que llevan demasiado tiempo en borrador, por ejemplo. Para eso no uso una librería de tareas programadas; uso otro BackgroundService con un bucle:

\`\`\`csharp
protected override async Task ExecuteAsync(CancellationToken stop)
{
    while (!stop.IsCancellationRequested)
    {
        try { await NotifyStaleDraftsAsync(stop); await Task.Delay(TimeSpan.FromHours(24), stop); }
        catch (OperationCanceledException) { break; }
        catch (Exception ex)
        {
            logger.LogError(ex, "Stale draft notice failed");
            await Task.Delay(TimeSpan.FromMinutes(5), stop);
        }
    }
}
\`\`\`

Si la pasada falla, el servicio registra el error y lo intenta de nuevo a los cinco minutos en lugar de esperar un día entero. Dentro, la pasada recorre los clientes y abre un alcance por cada uno, de modo que el fallo de uno no detiene a los demás.

La regla que hace seguro este bucle no está en el bucle: el aviso se deduplica. Antes de crear una notificación compruebo si ya existe, así que reiniciar el servicio, que vuelve a ejecutar la pasada al arrancar, no repite avisos.

El registro separa los dos tipos de worker:

\`\`\`csharp
services.AddSingleton<OrderEmailQueue>();
// Outside the switch: the endpoint only queues, so without this worker no email goes out
services.AddHostedService<OrderEmailWorker>();

if (configuration.GetValue("Jobs:Enabled", true))
{
    services.AddHostedService<StaleDraftNotifier>();
    services.AddHostedService<DailySalesSnapshot>();
}
\`\`\`

Los trabajos de reloj están detrás de un interruptor de configuración, encendido por defecto, que permite levantar la API sin ellos. El worker de la cola queda fuera a propósito: el endpoint solo encola, así que sin ese worker nadie recibiría el correo. Hay una prueba que comprueba justo eso: con el interruptor apagado, el worker de la cola sigue registrado.

**Paso 3: un límite por minuto y un 429 con forma**

ASP.NET Core trae un limitador de peticiones y no hace falta ningún paquete. Lo configuro en un solo lugar, con dos funciones que deciden a quién se le cuenta:

\`\`\`csharp
services.AddRateLimiter(limiter =>
{
    static string ClientIp(HttpContext http) => http.Connection.RemoteIpAddress?.ToString() ?? "unknown";
    static string UserOrClientIp(HttpContext http) => http.User.FindFirstValue(ClaimTypes.NameIdentifier) ?? ClientIp(http);
    static RateLimitPartition<string> FixedPerMinute(string key, int limit) => RateLimitPartition.GetFixedWindowLimiter(
        key, _ => new FixedWindowRateLimiterOptions { PermitLimit = limit, Window = TimeSpan.FromMinutes(1) });

    limiter.AddPolicy(OrdersController.ExportPolicy, http => FixedPerMinute(UserOrClientIp(http), OrdersController.ExportPerMinute));
    limiter.AddPolicy(CustomersController.SignUpPolicy, http => FixedPerMinute(ClientIp(http), CustomersController.SignUpPerMinute));
    limiter.OnRejected = RateLimitResponses.WriteAsync;
});
\`\`\`

La decisión está en la clave de partición. Un endpoint anónimo, como el registro, se cuenta por IP, porque no hay nadie más a quien contarle. Uno autenticado se cuenta por usuario y solo cae a la IP si no hay usuario: así dos personas en la misma oficina no se gastan el límite entre ellas. Para que eso funcione, UseRateLimiter va después de la autenticación y la autorización en el pipeline; antes, el usuario todavía no existe.

El nombre de la política y su límite son constantes del controlador que la usa, y el endpoint se marca con el atributo EnableRateLimiting y esa constante. Quien lee el controlador ve el límite sin ir a buscar otro archivo.
Por defecto el limitador rechaza con un 503 sin cuerpo, y el cliente no puede distinguir eso de una caída. Así que el rechazo escribe el mismo objeto de error que el resto de la API, el que centralizamos en la [parte 2](#blog/article/guia-dotnet-api-2-menos-codigo):

\`\`\`csharp
public static async ValueTask WriteAsync(OnRejectedContext context, CancellationToken ct)
{
    var http = context.HttpContext;
    http.Response.StatusCode = StatusCodes.Status429TooManyRequests;
    http.Response.Headers.RetryAfter = "60";
    await http.Response.WriteAsJsonAsync(new ApiError
    {
        Code = "TOO_MANY_REQUESTS",
        Message = "Too many requests. Try again in a minute.",
        TraceId = http.TraceIdentifier
    }, ct);
}
\`\`\`

Código 429, cabecera Retry-After con los segundos de la ventana y un código de error estable que el frontend puede leer sin interpretar el texto. La prueba monta un pipeline mínimo con solo el limitador, envía el número permitido de peticiones y comprueba que la siguiente es un 429 con su cabecera y su mensaje, y que otra IP sigue pasando.

Un límite de este diseño que conviene conocer: el limitador cuenta en memoria, por proceso. Con una instancia es exacto; con varias, cada una lleva su propia cuenta.

**Paso 4: una cuota, que es otra cosa**

Un límite por minuto protege al servidor. Una cuota mide lo que cada cliente tiene contratado, y por eso vive en la capa de aplicación y no en el pipeline: es una regla de negocio. En el ejemplo, cada cliente puede generar un número de exportaciones al mes.

\`\`\`csharp
public class QuotaExceededException(string message, string code) : AppException(message, 429, code);

public sealed class ExportQuota(IExportLog log, IOptions<ExportOptions> options)
{
    public async Task CheckAsync(int customerId, DateTime nowUtc)
    {
        var monthStart = new DateTime(nowUtc.Year, nowUtc.Month, 1, 0, 0, 0, DateTimeKind.Utc);
        var quota = await log.OwnQuotaAsync(customerId) ?? options.Value.DefaultMonthlyExports;
        if (await log.CountSinceAsync(customerId, monthStart) >= quota)
            throw new QuotaExceededException("Monthly export quota spent. It renews on the 1st.", "EXPORT_QUOTA_EXCEEDED");
        if (await log.CountSinceAsync(customerId, nowUtc.Date) >= options.Value.DailyExportCap)
            throw new QuotaExceededException("Daily export limit reached. Try again tomorrow.", "EXPORT_DAILY_CAP");
    }
}
\`\`\`

Cuatro decisiones:

- La cuota propia del cliente es una columna que admite nulo, y nulo significa "usa el valor por defecto de la configuración". Agregar cuotas no obligó a tocar a ningún cliente existente, y devolver a alguien al valor por defecto es escribir nulo.
- El consumo se suma del registro de uso que ya existe. No hay un contador aparte que se pueda desincronizar ni un proceso que lo reinicie el día 1: el mes nuevo empieza solo, porque la suma arranca en otra fecha.
- La comprobación va antes del trabajo caro, no después. Quien se quedó sin cuota no gasta nada.
- Además de la cuota mensual hay un tope diario. La cuota es lo que el cliente paga; el tope es contra el abuso, para que nadie queme el mes en una tarde.

La excepción lleva el código HTTP y un código de error propio, y hereda de la excepción base de la aplicación. No hay ningún catch en el controlador: el manejador central de errores la convierte en la respuesta, igual que un 404 o una validación. Un límite nuevo es un mensaje y un código más.

Un añadido pequeño completa la cuota. Después de registrar un consumo, un notificador avisa a los administradores del cliente cuando el uso llega al 80 % y al 100 %: manda solo el umbral más alto alcanzado, una vez por mes y umbral, y si falla lo registra sin tumbar la operación que lo disparó.

Queda el límite ajeno: un proveedor externo que también responde 429. Bajo los reintentos automáticos del SDK a uno, porque reintentar contra un proveedor que ya está limitando multiplica el consumo. Y envuelvo a su cliente en un decorador que prueba una sola vez con una alternativa y, si también falla, lanza una excepción tipada con 429 en lugar de dejar salir un 500 genérico.

**Y el versionado**

No hay paso de versionado porque el código no lo respalda: ninguna de las dos APIs tiene rutas con versión, y hasta ahora ningún cliente necesitó dos contratos a la vez. Lo que sí hacen, y es lo que recomiendo mientras se pueda, es crecer solo por adición. Todo lo de esta parte entró así: endpoints nuevos, una columna nueva que admite nulo con su valor por defecto, un código de error nuevo dentro del mismo objeto de error. Y cuando una clave de configuración cambió de nombre, la anterior siguió funcionando como respaldo, así que ningún despliegue existente tuvo que tocar su configuración.

El día que un cambio no quepa por adición, porque hay que quitar un campo o cambiarle el significado, hace falta versionar. Eso lo hice en otra API, con rutas duales para que las URL existentes siguieran respondiendo, y está contado en [Versioné 24 controladores de una API en producción sin cambiar ni una sola URL existente](#blog/article/versionado-api-transparente-sin-romper-clientes). Encaja sobre esta estructura sin tocar las capas de abajo: son atributos en los controladores.

**Lo que no hago**

- No traigo un broker ni una librería de trabajos para esto. La tabla de cuándo sí hacen falta está en el artículo de la cola sin broker; mientras el trabajo se pueda volver a pedir y haya una sola instancia consumiendo, la cola en memoria alcanza.
- No pongo la cuota en un middleware. Necesita saber quién es el cliente y qué operación está pagando, y eso lo sabe el servicio de aplicación.
- No guardo un contador de consumo. Sumar del registro es una consulta; mantener un contador correcto son varias escrituras y un reinicio mensual.

**Lo que queda en pie**

- Una cola acotada que nunca bloquea la petición y avisa cuando se llena.
- Un worker con un alcance por elemento que sobrevive a un fallo.
- Trabajos de reloj deduplicados, detrás de un interruptor.
- Límites por minuto por IP o por usuario, con un 429 que tiene la misma forma que cualquier otro error.
- Cuotas mensuales por cliente con valor por defecto, tope diario y avisos al 80 % y al 100 %.
- Una prueba por cada una de esas reglas.

Con esto se cierra la serie. La [parte 1](#blog/article/guia-dotnet-api-1-estructura) puso cuatro capas y decidió qué va en cada una. La [parte 2](#blog/article/guia-dotnet-api-2-menos-codigo) llevó errores, validación y respuestas a un solo lugar, y por eso aquí un 429 nuevo fue una excepción y no un bloque repetido en cada controlador. La [parte 3](#blog/article/guia-dotnet-api-3-datos) resolvió los datos con Dapper, transacciones y consultas. La [parte 4](#blog/article/guia-dotnet-api-4-pruebas) dejó pruebas que pasan por el pipeline HTTP. Y esta agregó una cola, un worker, un limitador y una cuota sin mover nada de lo anterior.

Hay menos código porque cada cosa tiene un solo lugar, y la API puede crecer porque lo nuevo se suma sin reescribir. Para ver las mismas capas con una interfaz encima, la serie de Blazor empieza en [su parte 1](#blog/article/guia-blazor-1-estructura).`,
  contentEn: `By the end of this part your API does three things it did not need at first: it answers fast even when the work is slow, it runs tasks nobody asks for over HTTP, and it says no, with an error the client can understand, to whoever uses it too much. None of the three changes the structure: each is a class and a few lines of registration on top of the four layers.

This is the fifth and last part. In [part 4](#blog/article/guia-dotnet-api-4-pruebas) we ended up with tests that go through the HTTP pipeline; here I use them to pin down each new piece.

One note: a part about growing is expected to cover route versioning. Neither of the two APIs these practices come from versions its routes, so further down I explain what I do instead and where I did version an API.

**The problem: everything happens inside the request**

A freshly built API treats every request the same way: it comes in, all the work gets done, the response goes out. Confirming an order ends up looking like this:

\`\`\`csharp
[HttpPost("{id:int}/confirm")]
public async Task<IActionResult> Confirm(int id, CancellationToken ct)
{
    var order = await _orders.ConfirmAsync(id, ct);
    await _pdf.RenderAsync(order, ct);             // slow
    await _email.SendConfirmationAsync(order, ct); // slow, and it can fail
    return Ok(order);
}
\`\`\`

It has three problems. The client waits for something it does not need in order to move on: the order was already confirmed on the first line of the method. If the email fails, the request returns an error even though the order did get confirmed, and the user tries again. And nothing stops someone from calling your most expensive endpoint a hundred times a minute.

The usual responses are to raise the timeout, wrap the email in an empty try/catch, or fire a Task.Run without awaiting it. All three hide the problem, and the third keeps running with dependencies the container has already disposed.

**Step 1: an in-memory queue for what can wait**

The decision is to separate what the client needs in order to move on from what can happen a moment later. The second kind goes into a queue inside the same process. The queue is a small class in the application layer that wraps a bounded Channel<T>:

\`\`\`csharp
public sealed class OrderEmailQueue(ILogger<OrderEmailQueue> logger)
{
    public const int Capacity = 500;

    private readonly Channel<int> _orders = Channel.CreateBounded<int>(
        new BoundedChannelOptions(Capacity) { FullMode = BoundedChannelFullMode.Wait, SingleReader = true });

    public void Enqueue(int orderId)
    {
        if (!_orders.Writer.TryWrite(orderId))
            logger.LogWarning("Order email queue is full: {OrderId} was not queued", orderId);
    }

    public IAsyncEnumerable<int> ReadAllAsync(CancellationToken ct) => _orders.Reader.ReadAllAsync(ct);
}
\`\`\`

There are three decisions in those lines. The capacity is fixed, because an unbounded queue turns a burst into a memory problem. Enqueue never blocks: it uses TryWrite, which does not wait. And the mode is Wait rather than DropWrite for a reason that is not obvious: with DropWrite, TryWrite answers true even when it dropped the item; with Wait it returns false when the queue is full, and that lets me write the warning to the log. In the [post on background work without a broker](#blog/article/trabajo-en-segundo-plano-channel-sin-broker) I used DropWrite and closed by saying that next time I would log saturation. This is that next time.

The controller gets short: it confirms the order, calls Enqueue and responds. On the other side there is a BackgroundService reading the queue:

\`\`\`csharp
protected override async Task ExecuteAsync(CancellationToken stop)
{
    await foreach (var orderId in queue.ReadAllAsync(stop))
    {
        try
        {
            await using var scope = scopes.CreateAsyncScope();
            var mailer = scope.ServiceProvider.GetRequiredService<IOrderMailer>();
            await mailer.SendConfirmationAsync(orderId, stop);
        }
        catch (OperationCanceledException) when (stop.IsCancellationRequested) { return; }
        catch (Exception ex) { logger.LogError("Order email failed: {ErrorType}", ex.GetType().Name); }
    }
}
\`\`\`

Three things matter here. The worker is a singleton and what it uses is scoped, so it creates one scope per item instead of taking those dependencies through its constructor; the earlier post explains that in detail and I will not repeat it. Each item has its own try/catch, because an unhandled exception stops the service and the queue with it. And the log keeps only the exception type: mail-sending errors can carry the recipient's address in their message, and I do not want personal data in the logs.

What I accept with this queue is that it lives in memory. If the process restarts, whatever was in it is gone. That is why I only enqueue work that can be asked for again: the order is already confirmed in the database and what gets lost is the notice. If losing the item left the data half done, this would not be the right tool.

Two tests pin that behavior: one fills the queue past its capacity and checks that Enqueue does not block; the other makes one send fail and checks that the worker carries on with the next.

**Step 2: the work nobody asks for**

The second kind of work does not start from a request: it starts from the clock. Flagging orders that have sat in draft for too long, for example. I do not use a scheduling library for that; I use another BackgroundService with a loop:

\`\`\`csharp
protected override async Task ExecuteAsync(CancellationToken stop)
{
    while (!stop.IsCancellationRequested)
    {
        try { await NotifyStaleDraftsAsync(stop); await Task.Delay(TimeSpan.FromHours(24), stop); }
        catch (OperationCanceledException) { break; }
        catch (Exception ex)
        {
            logger.LogError(ex, "Stale draft notice failed");
            await Task.Delay(TimeSpan.FromMinutes(5), stop);
        }
    }
}
\`\`\`

If a run fails, the service logs the error and tries again five minutes later instead of waiting a whole day. Inside, the run walks through the customers and opens one scope for each, so a failure for one does not stop the rest.

The rule that makes this loop safe is not in the loop: the notice is deduplicated. Before creating a notification I check whether it already exists, so restarting the service, which runs the pass again on startup, does not repeat notices.

The registration keeps the two kinds of worker apart:

\`\`\`csharp
services.AddSingleton<OrderEmailQueue>();
// Outside the switch: the endpoint only queues, so without this worker no email goes out
services.AddHostedService<OrderEmailWorker>();

if (configuration.GetValue("Jobs:Enabled", true))
{
    services.AddHostedService<StaleDraftNotifier>();
    services.AddHostedService<DailySalesSnapshot>();
}
\`\`\`

The clock-driven jobs sit behind a configuration switch, on by default, that lets the API start without them. The queue worker stays outside on purpose: the endpoint only enqueues, so without that worker nobody would get the email. There is a test for exactly that: with the switch off, the queue worker is still registered.

**Step 3: a per-minute limit and a 429 with a shape**

ASP.NET Core ships a rate limiter and no package is needed. I configure it in one place, with two functions that decide who gets counted:

\`\`\`csharp
services.AddRateLimiter(limiter =>
{
    static string ClientIp(HttpContext http) => http.Connection.RemoteIpAddress?.ToString() ?? "unknown";
    static string UserOrClientIp(HttpContext http) => http.User.FindFirstValue(ClaimTypes.NameIdentifier) ?? ClientIp(http);
    static RateLimitPartition<string> FixedPerMinute(string key, int limit) => RateLimitPartition.GetFixedWindowLimiter(
        key, _ => new FixedWindowRateLimiterOptions { PermitLimit = limit, Window = TimeSpan.FromMinutes(1) });

    limiter.AddPolicy(OrdersController.ExportPolicy, http => FixedPerMinute(UserOrClientIp(http), OrdersController.ExportPerMinute));
    limiter.AddPolicy(CustomersController.SignUpPolicy, http => FixedPerMinute(ClientIp(http), CustomersController.SignUpPerMinute));
    limiter.OnRejected = RateLimitResponses.WriteAsync;
});
\`\`\`

The decision is the partition key. An anonymous endpoint, such as sign-up, is counted per IP, because there is nobody else to count against. An authenticated one is counted per user and only falls back to the IP when there is no user: that way two people in the same office do not eat into each other's limit. For that to work, UseRateLimiter goes after authentication and authorization in the pipeline; before them, the user does not exist yet.

The policy name and its limit are constants on the controller that uses it, and the endpoint is marked with the EnableRateLimiting attribute and that constant. Whoever reads the controller sees the limit without opening another file.
By default the limiter rejects with a 503 and no body, and the client cannot tell that apart from an outage. So the rejection writes the same error object as the rest of the API, the one we centralized in [part 2](#blog/article/guia-dotnet-api-2-menos-codigo):

\`\`\`csharp
public static async ValueTask WriteAsync(OnRejectedContext context, CancellationToken ct)
{
    var http = context.HttpContext;
    http.Response.StatusCode = StatusCodes.Status429TooManyRequests;
    http.Response.Headers.RetryAfter = "60";
    await http.Response.WriteAsJsonAsync(new ApiError
    {
        Code = "TOO_MANY_REQUESTS",
        Message = "Too many requests. Try again in a minute.",
        TraceId = http.TraceIdentifier
    }, ct);
}
\`\`\`

Status 429, a Retry-After header with the window in seconds, and a stable error code the frontend can read without parsing the text. The test builds a minimal pipeline with only the limiter, sends the allowed number of requests, and checks that the next one is a 429 with its header and message, and that a different IP still gets through.

One ceiling of this design worth knowing: the limiter counts in memory, per process. With one instance it is exact; with several, each keeps its own count.

**Step 4: a quota, which is a different thing**

A per-minute limit protects the server. A quota measures what each customer has signed up for, and that is why it lives in the application layer and not in the pipeline: it is a business rule. In the example, each customer can generate a number of exports per month.

\`\`\`csharp
public class QuotaExceededException(string message, string code) : AppException(message, 429, code);

public sealed class ExportQuota(IExportLog log, IOptions<ExportOptions> options)
{
    public async Task CheckAsync(int customerId, DateTime nowUtc)
    {
        var monthStart = new DateTime(nowUtc.Year, nowUtc.Month, 1, 0, 0, 0, DateTimeKind.Utc);
        var quota = await log.OwnQuotaAsync(customerId) ?? options.Value.DefaultMonthlyExports;
        if (await log.CountSinceAsync(customerId, monthStart) >= quota)
            throw new QuotaExceededException("Monthly export quota spent. It renews on the 1st.", "EXPORT_QUOTA_EXCEEDED");
        if (await log.CountSinceAsync(customerId, nowUtc.Date) >= options.Value.DailyExportCap)
            throw new QuotaExceededException("Daily export limit reached. Try again tomorrow.", "EXPORT_DAILY_CAP");
    }
}
\`\`\`

Four decisions:

- The customer's own quota is a nullable column, and null means "use the default from configuration". Adding quotas did not require touching any existing customer, and putting someone back on the default is writing null.
- Usage is summed from the usage log that already exists. There is no separate counter that can drift and no process that resets it on the 1st: the new month starts by itself, because the sum begins at a different date.
- The check runs before the expensive work, not after. Someone who is out of quota spends nothing.
- On top of the monthly quota there is a daily cap. The quota is what the customer pays for; the cap is against abuse, so nobody burns the month in one afternoon.

The exception carries the HTTP status and its own error code, and inherits from the application's base exception. There is no catch in the controller: the central error handler turns it into the response, the same as a 404 or a validation error. A new limit is one more message and one more code.

One small addition rounds out the quota. After usage is recorded, a notifier alerts the customer's administrators when usage reaches 80% and 100%: it sends only the highest threshold reached, once per month and threshold, and if it fails it logs the error without bringing down the operation that triggered it.

That leaves someone else's limit: an external provider that also answers 429. I lower the SDK's automatic retries to one, because retrying against a provider that is already throttling multiplies usage. And I wrap its client in a decorator that tries exactly once with an alternative and, if that fails too, throws a typed exception with status 429 instead of letting a generic 500 out.

**And versioning**

There is no versioning step because the code does not back one: neither API has versioned routes, and so far no client has needed two contracts at once. What they do, and what I recommend for as long as it holds, is grow by addition only. Everything in this part went in that way: new endpoints, a new nullable column with its default, a new error code inside the same error object. And when a configuration key was renamed, the old one kept working as a fallback, so no existing deployment had to touch its settings.

The day a change does not fit as an addition, because a field has to go or change meaning, you need versions. I did that in a different API, with dual routes so existing URLs kept answering, and it is written up in [I versioned 24 production API controllers without changing a single existing URL](#blog/article/versionado-api-transparente-sin-romper-clientes). It fits on this structure without touching the layers below: it is attributes on the controllers.

**What I do not do**

- I do not bring in a broker or a job library for this. The table of when they are needed is in the post on the queue without a broker; as long as the work can be asked for again and a single instance is consuming, the in-memory queue is enough.
- I do not put the quota in a middleware. It needs to know who the customer is and which operation is being paid for, and the application service is the one that knows.
- I do not store a usage counter. Summing from the log is one query; keeping a counter correct is several writes and a monthly reset.

**What is now in place**

- A bounded queue that never blocks the request and says so when it fills up.
- A worker with one scope per item that survives a failure.
- Deduplicated clock-driven jobs behind a switch.
- Per-minute limits per IP or per user, with a 429 shaped like every other error.
- Monthly quotas per customer with a default, a daily cap, and alerts at 80% and 100%.
- One test for each of those rules.

That closes the series. [Part 1](#blog/article/guia-dotnet-api-1-estructura) set up four layers and decided what goes in each. [Part 2](#blog/article/guia-dotnet-api-2-menos-codigo) moved errors, validation and responses into one place, which is why a new 429 here was an exception and not a block repeated in every controller. [Part 3](#blog/article/guia-dotnet-api-3-datos) handled data with Dapper, transactions and queries. [Part 4](#blog/article/guia-dotnet-api-4-pruebas) left tests that go through the HTTP pipeline. And this one added a queue, a worker, a limiter and a quota without moving anything from before.

There is less code because each thing has one place, and the API can grow because new things are added without rewriting. To see the same layers with a UI on top, the Blazor series starts at [its part 1](#blog/article/guia-blazor-1-estructura).`,
  relatedIds: [
    'channel-background-worker-without-broker',
    'api-versioning-transparent-contract-evolution',
    'dotnet-api-4-tests',
  ],
}
