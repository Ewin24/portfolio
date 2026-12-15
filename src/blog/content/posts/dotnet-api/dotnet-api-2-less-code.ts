import type { BlogPost } from '../../../types'

export const dotnetApi2LessCode: Omit<BlogPost, 'readingTime'> = {
  id: 'dotnet-api-2-less-code',
  slug: 'guia-dotnet-api-2-menos-codigo',
  title: 'API en .NET, parte 2: menos código con errores, validación y respuestas en un solo lugar',
  titleEn: '.NET API, Part 2: Less Code With Errors, Validation and Responses in One Place',
  date: '2026-12-04',
  tags: ['.NET', 'C#', 'ASP.NET Core', 'middleware', 'validación', 'manejo de errores'],
  category: 'arquitectura',
  featured: false,
  series: 'Building .NET APIs',
  seriesOrder: 2,
  excerpt:
    'Segunda parte de la guía de APIs en .NET. Saco de los controladores todo lo que se repite: excepciones tipadas que ya saben qué respuesta HTTP son, un middleware como único lugar que escribe errores, la validación del framework redirigida a ese mismo camino y una sola forma de respuesta. Al final, cada acción se queda en una o dos líneas.',
  excerptEn:
    'Part two of the .NET API guide. I take everything that repeats out of the controllers: typed exceptions that already know which HTTP response they are, one middleware as the only place that writes errors, framework validation redirected down that same path, and a single response shape. At the end, each action is one or two lines long.',
  content: `Al terminar esta parte, cada acción de controlador de la API de pedidos se quedará en una o dos líneas de cuerpo, y todos los errores de la API, sean de validación, de negocio o inesperados, saldrán con el mismo JSON desde un único archivo. En la [parte 1](#blog/article/guia-dotnet-api-1-estructura) quedó la solución en cuatro capas y un primer corte vertical: OrdersController llama a OrderService, que llama a IOrderRepository. Aquí no agrego ninguna funcionalidad. Quito código.

Ya conté en [otro artículo](#blog/article/error-handling-middleware-pipeline) la historia de cómo llegué a este esquema en un ERP. Esta parte es el cómo: los pasos en el orden en que se construyen y la decisión que hay en cada uno.

**El código que se repite**

Así se ve la acción de crear un pedido cuando cada controlador resuelve sus errores por su cuenta:

\`\`\`csharp
public async Task<IActionResult> Create(CreateOrderRequest request)
{
    if (!ModelState.IsValid) return BadRequest(ModelState);
    try
    {
        var order = await orders.CreateAsync(request);
        if (order == null) return NotFound("Customer not found");
        return Ok(order);
    }
    catch (InvalidOperationException ex)
    {
        return BadRequest(new { error = ex.Message });
    }
    catch (Exception ex) { return StatusCode(500, ex.Message); }
}
\`\`\`

De todo eso, una línea hace el trabajo. El resto es plomería, y además plomería distinta en cada rama: esa acción puede responder con cuatro cuerpos diferentes. El diccionario de ModelState cuando falla la validación, una cadena suelta en el 404, un objeto con una propiedad error en el 400 y el mensaje crudo de la excepción en el 500, que es justo el que no debería salir nunca del servidor. Quien consume la API tiene que saber leer cada forma, y volver a averiguarlo en el siguiente endpoint, porque el siguiente controlador lo hará a su manera.

El costo crece con la API. Cada acción nueva copia el bloque, y cada copia es una oportunidad de olvidar un catch o de cambiarle el nombre a una propiedad. Lo que busco es que eso no se pueda hacer mal porque no quede nada que escribir.

**Paso 1: excepciones que ya saben qué respuesta son**

La primera decisión es que un error de negocio sea un tipo, no una cadena dentro de una excepción genérica. Defino una clase base en Orders.Application y cada caso es una subclase:

\`\`\`csharp
public abstract class AppException(
    string message, int status, string code,
    Dictionary<string, string[]>? fields = null) : Exception(message)
{
    public int Status { get; } = status;
    public string Code { get; } = code;
    public Dictionary<string, string[]>? Fields { get; init; } = fields;
}

public sealed class EntityNotFoundException(string entity, object key)
    : AppException($"{entity} '{key}' was not found", 404, "NOT_FOUND");

public sealed class RuleViolationException(string message, string? field = null)
    : AppException(message, 400, "VALIDATION_ERROR",
        field is null ? null : new() { [field] = [message] });
\`\`\`

La base lleva tres datos: el código de estado HTTP, un código de error estable que el cliente puede comparar sin leer el mensaje, y un diccionario opcional de errores por campo. Con eso, cada excepción nueva es una clase de dos líneas. La de conflicto que uso más abajo, StateConflictException, es igual a la de "no encontrado" con 409 y CONFLICT.

Hay otra forma de hacerlo y también la uso: que la excepción no sepa nada de HTTP y que el mapeo viva en una expresión switch dentro del middleware, tipo por tipo. Así está en un ERP donde las excepciones viven en el dominio. Deja el dominio limpio de números HTTP, pero cada error nuevo toca dos archivos, la clase y el switch, y si se olvida el segundo el error sale como 500. Con el estado dentro de la propia excepción, agregar un error es agregar una clase, y el middleware no se vuelve a abrir. Para una API que va a crecer en casos de error prefiero esta. El precio es un entero con significado HTTP dentro de la capa de aplicación: es un número, no una dependencia de ASP.NET.

El parámetro field importa más de lo que parece. Cuando la regla habla de un campo del cuerpo de la petición, la excepción lo dice, con el nombre tal como viaja en el JSON. El frontend recibe el mensaje ya colgado del campo y puede pintarlo debajo del input sin adivinar a cuál pertenece.

**Paso 2: el servicio lanza, no devuelve señales**

Con los tipos definidos, el servicio deja de devolver null o false para avisar que algo salió mal. Lanza:

\`\`\`csharp
public async Task<OrderDto> ConfirmAsync(int id, CancellationToken ct)
{
    var order = await _orders.GetAsync(id, ct)
        ?? throw new EntityNotFoundException("Order", id);

    if (order.Status != OrderStatus.Draft)
        throw new StateConflictException("Only a draft order can be confirmed");
    if (order.Lines.Count == 0)
        throw new RuleViolationException("An order needs at least one line", "lines");

    order.Status = OrderStatus.Confirmed;
    await _orders.SaveAsync(order, ct);
    return OrderDto.From(order);
}
\`\`\`

Tres reglas, tres respuestas ya decididas: 404, 409 y 400 con el campo marcado. El tipo de retorno es OrderDto, no OrderDto?, y eso es lo que acorta el controlador: si el método devuelve, hay un pedido. Quien llama no tiene que preguntar.

También deja el servicio utilizable fuera de HTTP. La serie de Blazor monta sus componentes sobre esta misma capa de aplicación, sin un controlador de por medio. Un servicio que devolviera resultados HTTP no serviría ahí; uno que lanza excepciones tipadas sí.

**Paso 3: una sola forma de respuesta**

Antes de escribir el middleware decido qué va a escribir. Son dos tipos en Orders.Contracts, uno para cuando sale bien y otro para cuando no:

\`\`\`csharp
public sealed record ApiResult<T>(T? Data, string Message = "OK")
{
    public bool Success => true;
}

public sealed record ApiError(
    string Code, string Message, Dictionary<string, string[]>? Fields = null)
{
    public bool Success => false;
    public string? TraceId { get; init; }
}
\`\`\`

Las dos formas comparten la propiedad success, así que el cliente decide con una sola condición qué rama leer. traceId es el identificador de la petición: cuando alguien reporta un error, es el valor con el que se encuentra esa petición en los logs.

El estándar para errores HTTP es ProblemDetails, y es una opción igual de válida: en el ERP respondo con él y los datos van sin envoltura. En mi propio producto uso un sobre como este, con la misma propiedad success en el éxito y en el error. Lo que no es opcional es elegir una y que sea la única.

**Paso 4: el único lugar que convierte una excepción en HTTP**

Ahora sí, el middleware. Es un try alrededor de todo lo que viene después de él:

\`\`\`csharp
public async Task InvokeAsync(HttpContext context)
{
    try { await next(context); }
    catch (Exception ex)
    {
        var error = ex is AppException app
            ? new ApiError(app.Code, app.Message, app.Fields)
            : new ApiError("INTERNAL_ERROR", "An internal error occurred");
        var status = (ex as AppException)?.Status ?? 500;
        if (status == 500) logger.LogError(ex, "Unhandled exception");
        else logger.LogWarning("{Code}: {Message}", error.Code, error.Message);
        context.Response.StatusCode = status;
        await context.Response.WriteAsJsonAsync(error with { TraceId = context.TraceIdentifier });
    }
}
\`\`\`

Hay cuatro decisiones en esas líneas. La primera: un solo catch de Exception, no uno por tipo. Si es una AppException, ella trae su estado, su código y sus campos; el middleware solo copia. La segunda: todo lo demás es un 500 con un mensaje fijo. El mensaje real de una excepción inesperada puede traer nombres de tablas o rutas del servidor, y se queda en el log. La tercera: no todo se registra igual. Un error de negocio es alguien intentando algo que la regla no permite, y va como advertencia. Un 500 es un defecto del código y va como error, con la excepción completa. Si los dos se registran al mismo nivel, el fallo real queda enterrado entre validaciones. La cuarta: el traceId se agrega aquí, una vez, para todas las respuestas de error.

Se registra con app.UseMiddleware<ErrorMiddleware>() y va primero en el pipeline, antes de autenticación y controladores. Lo que se registre antes que él queda fuera del try.

**Paso 5: la validación entra por la misma puerta**

Queda un camino de error que no pasa por el middleware. Con [ApiController], cuando el cuerpo no cumple las anotaciones del request ([Required], [MaxLength] y las demás), ASP.NET responde por su cuenta con un 400 en su propio formato, y la acción ni se ejecuta. Es cómodo, pero es un segundo contrato de error. En vez de imitar el mío escribiéndolo a mano en ese punto, cambio la fábrica de esa respuesta para que lance:

\`\`\`csharp
public static IMvcBuilder AddUniformValidationErrors(this IMvcBuilder mvc) =>
    mvc.ConfigureApiBehaviorOptions(api =>
        api.InvalidModelStateResponseFactory = context =>
        {
            var fields = context.ModelState
                .Where(entry => entry.Value!.Errors.Count > 0)
                .ToDictionary(
                    entry => JsonNamingPolicy.CamelCase.ConvertName(entry.Key),
                    entry => entry.Value!.Errors.Select(e => e.ErrorMessage).ToArray());

            // thrown, not written: the middleware is the only place that serializes an error
            throw new RuleViolationException("Check the marked fields") { Fields = fields };
        });
\`\`\`

La fábrica debería devolver un resultado y nunca lo hace: lanza la misma excepción que lanzaría el servicio, y el middleware la serializa como cualquier otra. Se encadena una vez a AddControllers() y no se vuelve a tocar. El recorrido completo queda así:

\`\`\`
POST /api/orders
  ├─ body fails annotations ──> factory throws RuleViolationException ─┐
  ├─ OrderService rule fails ─> throws an AppException subclass ───────┤
  ├─ anything unexpected ─────> any other Exception ───────────────────┤
  │                                                                    v
  │                             ErrorMiddleware ─> status + ApiError
  └─ no exception ────────────> controller ─> ApiResult<OrderDto>
\`\`\`

Para el cliente, el error de validación del framework y el de una regla de negocio son la misma cosa:

\`\`\`json
{
  "code": "VALIDATION_ERROR",
  "message": "Check the marked fields",
  "fields": {
    "customerId": ["This field is required"],
    "lines": ["An order needs at least one line"]
  },
  "success": false,
  "traceId": "0HN7C2V5KQ3LD:00000001"
}
\`\`\`

Hay dos detalles que resuelvo en esa misma extensión. Las claves de ModelState vienen con el nombre de la propiedad en C#, y el cliente envió camelCase; las convierto para que el campo del error se llame igual que el campo que mandó. En propiedades anidadas hay que convertir cada segmento de la ruta, no solo el primero; en mi API eso es una expresión regular pequeña. Y los mensajes por defecto de las anotaciones los reemplazo en bloque por los míos, en el idioma de la interfaz, para no repetir ErrorMessage en cada atributo de cada request.

Con esto la validación queda en dos sitios y cada uno tiene su regla. Lo que se puede saber mirando solo el cuerpo (obligatorio, longitud, rango) va como anotación en el request. Lo que necesita datos o estado (que el pedido esté en borrador, que el cliente exista) va en el servicio como excepción. Ninguna de las dos APIs en las que se basa esta guía usa una librería de validación: con estos dos niveles alcanza.

**Paso 6: lo que queda en el controlador**

Después de todo lo anterior, el controlador es esto:

\`\`\`csharp
[ApiController]
[Route("api/orders")]
public sealed class OrdersController(OrderService orders) : ControllerBase
{
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id, CancellationToken ct) =>
        Ok(new ApiResult<OrderDto>(await orders.GetAsync(id, ct)));

    [HttpPost]
    public async Task<IActionResult> Create(CreateOrderRequest request, CancellationToken ct)
    {
        var order = await orders.CreateAsync(request, ct);
        return CreatedAtAction(nameof(GetById), new { id = order.Id }, new ApiResult<OrderDto>(order));
    }
}
\`\`\`

No hay try, no hay revisión de ModelState, no hay comparación con null. Cada acción hace las dos únicas cosas que le tocan: pasar la entrada al servicio y elegir el código de éxito. La acción de crear tenía tres ramas de error y ahora no tiene ninguna, así que ya no puede responder con una forma equivocada: no escribe ningún error.

Esto es lo que hace fácil crecer. El siguiente endpoint se escribe igual que estos, y quien lo escriba no tiene que acordarse de nada. Un caso de error nuevo es una clase de dos líneas y una línea throw en el servicio; ni el middleware ni los controladores se enteran.

**Lo que no hago**

No atrapo excepciones de negocio en el controlador para devolver un NotFound() o un BadRequest() vacío. En mi propia API todavía quedan acciones que lo hacen. Funcionan, pero tiran el mensaje y el código de error que el servicio ya había preparado, y responden con un cuerpo que no es el del contrato. Es justo el patrón que estos pasos existen para borrar.

No devuelvo null ni false desde el servicio para que el controlador lo traduzca a 404. Es el mismo problema con otra cara: la decisión de qué respuesta corresponde queda repartida entre dos capas, y el segundo consumidor del servicio tiene que repetirla.

No mando al cliente el mensaje de una excepción inesperada, ni siquiera "solo mientras depuro". Para eso está el traceId.

No respondo 200 con success en false. El código HTTP dice si salió bien; el cuerpo dice por qué no. Un proxy o un monitor que solo mire el estado tiene que poder confiar en él.

Y no prohíbo el catch en la capa de API, pero el que dejo hace una sola cosa: convertir una excepción del framework en una de las mías para que siga el mismo camino. Por ejemplo, la que salta al leer un cuerpo más grande que el límite se vuelve una RuleViolationException con su campo. Si un catch en un controlador solo traduce a un código HTTP, sobra.

**Lo que ya está en su sitio**

- Una clase base de excepción con estado HTTP, código de error y errores por campo; cada caso nuevo es una clase de dos líneas.
- Servicios que lanzan y devuelven tipos no nulos.
- Dos formas de respuesta para toda la API, una de éxito y una de error.
- Un middleware, primero en el pipeline, como único punto que serializa errores y decide qué se registra y a qué nivel.
- La validación del framework redirigida a ese mismo camino, con los campos nombrados como en el JSON.
- Controladores sin try, sin ModelState y sin comparaciones con null.

En la [parte 3](#blog/article/guia-dotnet-api-3-datos) le toca al otro extremo del corte vertical: el repositorio, con Dapper, transacciones y consultas.`,
  contentEn: `By the end of this part, every controller action in the orders API will have a body of one or two lines, and every error the API returns, whether it comes from validation, a business rule or something unexpected, will leave with the same JSON from a single file. [Part 1](#blog/article/guia-dotnet-api-1-estructura) left us with the four-layer solution and a first vertical slice: OrdersController calls OrderService, which calls IOrderRepository. I am not adding a feature here. I am removing code.

I already told the story of how I arrived at this setup in an ERP in [another article](#blog/article/error-handling-middleware-pipeline). This part is the how: the steps in the order you build them, and the decision inside each one.

**The code that repeats**

This is what the create-order action looks like when every controller sorts out its own errors:

\`\`\`csharp
public async Task<IActionResult> Create(CreateOrderRequest request)
{
    if (!ModelState.IsValid) return BadRequest(ModelState);
    try
    {
        var order = await orders.CreateAsync(request);
        if (order == null) return NotFound("Customer not found");
        return Ok(order);
    }
    catch (InvalidOperationException ex)
    {
        return BadRequest(new { error = ex.Message });
    }
    catch (Exception ex) { return StatusCode(500, ex.Message); }
}
\`\`\`

One line of that does the work. The rest is plumbing, and different plumbing on every branch: that action can answer with four different bodies. The ModelState dictionary when validation fails, a bare string on the 404, an object with an error property on the 400, and the raw exception message on the 500, which is exactly the one that should never leave the server. Whoever consumes the API has to know how to read each shape, and find out again on the next endpoint, because the next controller will do it its own way.

The cost grows with the API. Every new action copies the block, and every copy is a chance to forget a catch or rename a property. What I am after is making that impossible to get wrong because there is nothing left to write.

**Step 1: exceptions that already know which response they are**

The first decision is that a business error is a type, not a string inside a generic exception. I define a base class in Orders.Application and each case is a subclass:

\`\`\`csharp
public abstract class AppException(
    string message, int status, string code,
    Dictionary<string, string[]>? fields = null) : Exception(message)
{
    public int Status { get; } = status;
    public string Code { get; } = code;
    public Dictionary<string, string[]>? Fields { get; init; } = fields;
}

public sealed class EntityNotFoundException(string entity, object key)
    : AppException($"{entity} '{key}' was not found", 404, "NOT_FOUND");

public sealed class RuleViolationException(string message, string? field = null)
    : AppException(message, 400, "VALIDATION_ERROR",
        field is null ? null : new() { [field] = [message] });
\`\`\`

The base carries three things: the HTTP status code, a stable error code the client can compare without reading the message, and an optional dictionary of errors per field. With that in place, each new exception is a two-line class. The conflict one I use further down, StateConflictException, is the same as the not-found one with 409 and CONFLICT.

There is another way to do this, and I use it too: the exception knows nothing about HTTP, and the mapping lives in a switch expression inside the middleware, type by type. That is how it works in an ERP where the exceptions live in the domain. It keeps the domain free of HTTP numbers, but every new error touches two files, the class and the switch, and if you forget the second one the error goes out as a 500. With the status inside the exception itself, adding an error means adding a class, and the middleware never gets opened again. For an API whose list of error cases is going to grow, I prefer this one. The price is an integer with HTTP meaning inside the application layer: it is a number, not a dependency on ASP.NET.

The field parameter matters more than it looks. When the rule is about one field of the request body, the exception says so, using the name as it travels in the JSON. The frontend receives the message already attached to the field and can render it under the input without guessing which one it belongs to.

**Step 2: the service throws instead of returning signals**

With the types defined, the service stops returning null or false to say something went wrong. It throws:

\`\`\`csharp
public async Task<OrderDto> ConfirmAsync(int id, CancellationToken ct)
{
    var order = await _orders.GetAsync(id, ct)
        ?? throw new EntityNotFoundException("Order", id);

    if (order.Status != OrderStatus.Draft)
        throw new StateConflictException("Only a draft order can be confirmed");
    if (order.Lines.Count == 0)
        throw new RuleViolationException("An order needs at least one line", "lines");

    order.Status = OrderStatus.Confirmed;
    await _orders.SaveAsync(order, ct);
    return OrderDto.From(order);
}
\`\`\`

Three rules, three responses already decided: 404, 409, and 400 with the field marked. The return type is OrderDto, not OrderDto?, and that is what shortens the controller: if the method returns, there is an order. The caller does not have to ask.

It also keeps the service usable outside HTTP. The Blazor series builds its components on this same application layer, with no controller in between. A service that returned HTTP results would be useless there; one that throws typed exceptions is not.

**Step 3: one response shape**

Before writing the middleware I decide what it is going to write. Two types in Orders.Contracts, one for when things go well and one for when they do not:

\`\`\`csharp
public sealed record ApiResult<T>(T? Data, string Message = "OK")
{
    public bool Success => true;
}

public sealed record ApiError(
    string Code, string Message, Dictionary<string, string[]>? Fields = null)
{
    public bool Success => false;
    public string? TraceId { get; init; }
}
\`\`\`

Both shapes share the success property, so the client picks which branch to read with a single condition. traceId is the request identifier: when someone reports an error, it is the value that finds that request in the logs.

The standard for HTTP errors is ProblemDetails, and it is just as valid a choice: in the ERP I answer with it and the data goes out unwrapped. In my own product I use an envelope like this one, with the same success property on success and on error. What is not optional is picking one and making it the only one.

**Step 4: the only place that turns an exception into HTTP**

Now the middleware. It is a try around everything that comes after it:

\`\`\`csharp
public async Task InvokeAsync(HttpContext context)
{
    try { await next(context); }
    catch (Exception ex)
    {
        var error = ex is AppException app
            ? new ApiError(app.Code, app.Message, app.Fields)
            : new ApiError("INTERNAL_ERROR", "An internal error occurred");
        var status = (ex as AppException)?.Status ?? 500;
        if (status == 500) logger.LogError(ex, "Unhandled exception");
        else logger.LogWarning("{Code}: {Message}", error.Code, error.Message);
        context.Response.StatusCode = status;
        await context.Response.WriteAsJsonAsync(error with { TraceId = context.TraceIdentifier });
    }
}
\`\`\`

There are four decisions in those lines. First: a single catch for Exception, not one per type. If it is an AppException, it brings its own status, code and fields; the middleware only copies them. Second: everything else is a 500 with a fixed message. The real message of an unexpected exception can carry table names or server paths, and it stays in the log. Third: not everything is logged the same way. A business error is someone trying something the rule does not allow, and it goes in as a warning. A 500 is a defect in the code and goes in as an error, with the full exception. If both are logged at the same level, the real failure ends up buried under validation noise. Fourth: the traceId is added here, once, for every error response.

It is registered with app.UseMiddleware<ErrorMiddleware>() and goes first in the pipeline, ahead of authentication and controllers. Whatever is registered before it sits outside the try.

**Step 5: validation comes in through the same door**

One error path still bypasses the middleware. With [ApiController], when the body does not satisfy the annotations on the request ([Required], [MaxLength] and the rest), ASP.NET answers on its own with a 400 in its own format, and the action never runs. That is convenient, but it is a second error contract. Instead of imitating mine by hand at that point, I change the factory for that response so that it throws:

\`\`\`csharp
public static IMvcBuilder AddUniformValidationErrors(this IMvcBuilder mvc) =>
    mvc.ConfigureApiBehaviorOptions(api =>
        api.InvalidModelStateResponseFactory = context =>
        {
            var fields = context.ModelState
                .Where(entry => entry.Value!.Errors.Count > 0)
                .ToDictionary(
                    entry => JsonNamingPolicy.CamelCase.ConvertName(entry.Key),
                    entry => entry.Value!.Errors.Select(e => e.ErrorMessage).ToArray());

            // thrown, not written: the middleware is the only place that serializes an error
            throw new RuleViolationException("Check the marked fields") { Fields = fields };
        });
\`\`\`

The factory is supposed to return a result and never does: it throws the same exception the service would throw, and the middleware serializes it like any other. You chain it once onto AddControllers() and never touch it again. The whole route looks like this:

\`\`\`
POST /api/orders
  ├─ body fails annotations ──> factory throws RuleViolationException ─┐
  ├─ OrderService rule fails ─> throws an AppException subclass ───────┤
  ├─ anything unexpected ─────> any other Exception ───────────────────┤
  │                                                                    v
  │                             ErrorMiddleware ─> status + ApiError
  └─ no exception ────────────> controller ─> ApiResult<OrderDto>
\`\`\`

To the client, a validation error from the framework and one from a business rule are the same thing:

\`\`\`json
{
  "code": "VALIDATION_ERROR",
  "message": "Check the marked fields",
  "fields": {
    "customerId": ["This field is required"],
    "lines": ["An order needs at least one line"]
  },
  "success": false,
  "traceId": "0HN7C2V5KQ3LD:00000001"
}
\`\`\`

I settle two details in that same extension. ModelState keys come with the C# property name, and the client sent camelCase; I convert them so the field in the error has the same name as the field that was sent. For nested properties every segment of the path has to be converted, not just the first; in my API that is a small regular expression. And I replace the default messages of the annotations in bulk with my own, in the language of the UI, so I do not repeat ErrorMessage on every attribute of every request.

That leaves validation in two places, each with its own rule. What you can tell by looking at the body alone (required, length, range) goes on the request as an annotation. What needs data or state (the order being a draft, the customer existing) goes in the service as an exception. Neither of the two APIs this guide draws on uses a validation library: these two levels are enough.

**Step 6: what is left in the controller**

After all of the above, the controller is this:

\`\`\`csharp
[ApiController]
[Route("api/orders")]
public sealed class OrdersController(OrderService orders) : ControllerBase
{
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id, CancellationToken ct) =>
        Ok(new ApiResult<OrderDto>(await orders.GetAsync(id, ct)));

    [HttpPost]
    public async Task<IActionResult> Create(CreateOrderRequest request, CancellationToken ct)
    {
        var order = await orders.CreateAsync(request, ct);
        return CreatedAtAction(nameof(GetById), new { id = order.Id }, new ApiResult<OrderDto>(order));
    }
}
\`\`\`

No try, no ModelState check, no comparison with null. Each action does the only two things that belong to it: hand the input to the service and choose the success code. The create action had three error branches and now has none, so it can no longer answer with the wrong shape: it does not write any error at all.

This is what makes growing easy. The next endpoint is written just like these, and whoever writes it has nothing to remember. A new error case is a two-line class and one throw in the service; neither the middleware nor the controllers find out.

**What I do not do**

I do not catch business exceptions in the controller to return an empty NotFound() or BadRequest(). My own API still has actions that do. They work, but they throw away the message and the error code the service had already prepared, and they answer with a body that is not the contract's. It is exactly the pattern these steps exist to delete.

I do not return null or false from the service so the controller can translate it into a 404. It is the same problem from the other side: the decision about which response applies ends up split across two layers, and the second consumer of the service has to make it again.

I do not send the client the message of an unexpected exception, not even "just while I debug". That is what the traceId is for.

I do not answer 200 with success set to false. The HTTP status says whether it worked; the body says why it did not. A proxy or a monitor that only looks at the status has to be able to trust it.

And I do not ban catch from the API layer, but the one I keep does a single thing: turn a framework exception into one of mine so it follows the same path. The one raised when reading a body larger than the limit, for example, becomes a RuleViolationException with its field. If a catch in a controller only translates to an HTTP status, it should not be there.

**What is now in place**

- A base exception class with HTTP status, error code and per-field errors; each new case is a two-line class.
- Services that throw and return non-nullable types.
- Two response shapes for the whole API, one for success and one for error.
- One middleware, first in the pipeline, as the only point that serializes errors and decides what gets logged and at which level.
- Framework validation redirected down that same path, with fields named as they are in the JSON.
- Controllers with no try, no ModelState and no null checks.

[Part 3](#blog/article/guia-dotnet-api-3-datos) takes the other end of the vertical slice: the repository, with Dapper, transactions and queries.`,
  relatedIds: ['dotnet-api-1-structure', 'dotnet-api-3-data', 'domain-exception-problemdetails-pipeline'],
}
