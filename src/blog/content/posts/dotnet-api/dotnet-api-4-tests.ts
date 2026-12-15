import type { BlogPost } from '../../../types'

export const dotnetApi4Tests: Omit<BlogPost, 'readingTime'> = {
  id: 'dotnet-api-4-tests',
  slug: 'guia-dotnet-api-4-pruebas',
  title: 'API en .NET, parte 4: pruebas que sí detectan fallos',
  titleEn: '.NET API, Part 4: Tests That Actually Catch Failures',
  date: '2026-12-04',
  tags: ['.NET', 'C#', 'ASP.NET Core', 'testing', 'xUnit'],
  category: 'arquitectura',
  featured: false,
  series: 'Building .NET APIs',
  seriesOrder: 4,
  excerpt:
    'Cuarta parte de la guía para construir APIs en .NET. Un solo proyecto de pruebas, un arnés que se escribe una vez, repositorios reales en lugar de dobles, pruebas de diez líneas que afirman la respuesta y lo que quedó guardado, un servidor HTTP solo para lo que hace el framework y una auditoría que revisa la autorización de todos los endpoints a la vez. También digo qué no prueba nada de esto.',
  excerptEn:
    'Part four of the guide to building .NET APIs. One test project, a harness written once, real repositories instead of doubles, ten-line tests that assert the response and what was saved, an HTTP server only for what the framework does, and an audit that checks the authorization of every endpoint at once. I also say what none of this proves.',
  content: `Al terminar esta parte vas a tener un proyecto de pruebas para la API de pedidos en el que una prueba nueva ocupa unas diez líneas, corre contra los repositorios de verdad y falla cuando el sistema se rompe. Es la cuarta parte de la guía: en la [parte 3](#blog/article/guia-dotnet-api-3-datos) la capa de datos quedó detrás de interfaces de repositorio, y aquí se ve para qué sirve esa frontera cuando toca probar.

Antes de empezar, una aclaración sobre el origen de lo que cuento. Las prácticas de esta parte salen de la suite de un producto mío. Un conteo estático de sus atributos da 740 [Fact] y 133 [Theory] con 496 filas de [InlineData], en 83 archivos de pruebas, y ninguno marcado para saltarse. Es un conteo sobre el código, no un reporte de ejecución. La capa de datos de ese producto usa EF Core y no Dapper, y eso cambia una pieza concreta del arnés que señalo cuando llegue.

**El problema: una prueba que pasa con el sistema roto**

Esta es la prueba que más se escribe para un servicio:

\`\`\`csharp
[Fact]
public async Task Confirm_UpdatesTheOrder()
{
    var orders = new Mock<IOrderRepository>();
    orders.Setup(r => r.GetAsync(It.IsAny<int>(), It.IsAny<int>()))
        .ReturnsAsync(new Order { Status = OrderStatus.Draft });
    var service = new OrderService(orders.Object, Mock.Of<IProductRepository>());

    await service.ConfirmAsync(1, 2);

    orders.Verify(r => r.UpdateAsync(It.IsAny<Order>()), Times.Once);
}
\`\`\`

Está en verde y casi no mide nada. El repositorio es un doble que devuelve un pedido para cualquier par de identificadores, así que la prueba no se entera si la consulta real olvida filtrar por cliente. La verificación acepta cualquier pedido, así que tampoco se entera si el servicio lo guarda con el estado equivocado. La consulta, la ruta, el atributo de autorización, la validación del cuerpo y la traducción del error a un código HTTP ni siquiera se ejecutan. Lo único que afirma es que el servicio llamó a un método.

El costo llega después. Cada prueba de este tipo repite la misma preparación de dobles, de modo que cambiar la firma de un repositorio obliga a tocar muchas pruebas que no detectaban nada. Por qué eso pesa más ahora lo escribí en [Ahora que la AI escribe código rápido, lo que te frena es cuánto puedes confiar en tus pruebas](#blog/article/con-ai-el-cuello-de-botella-son-tus-pruebas).

**Paso 1: un solo proyecto y una pregunta para elegir el tipo de prueba**

Orders.Tests es un único proyecto que referencia Orders.Application, Orders.Infrastructure y Orders.Api. No separo unitarias e integración en proyectos distintos, porque la prueba más común de esta guía usa el controlador, el servicio y el repositorio reales a la vez. Además del SDK de pruebas, los paquetes son tres: xUnit, Moq y el proveedor en memoria de EF Core.

Los archivos se nombran por comportamiento. Cuando un módulo crece, sus pruebas no se acumulan en un OrderServiceTests enorme: se parten en OrderConfirmTests, OrderCancelTests y los que hagan falta. Casi todas las clases abren con un comentario corto que dice qué prueban y, cuando aplica, qué no pueden probar.

Para decidir cómo se escribe una prueba hago una sola pregunta: dónde vive el comportamiento que quiero proteger.

| Dónde vive | Cómo lo pruebo |
|---|---|
| En un cálculo puro del dominio | Prueba unitaria simple: sin base de datos, sin clase base, datos armados a mano |
| En una regla que pasa por el servicio y los datos | Controlador, servicio y repositorios reales sobre una base de datos en memoria |
| En algo que hace el framework alrededor de mi código | Una petición HTTP contra un servidor real |

En la suite de la que saco esto, 63 de los 83 archivos heredan del arnés compartido del paso 2, 14 no tocan base de datos ni servidor, y solo 2 levantan un servidor HTTP. El paso 5 explica por qué el tercer grupo es tan pequeño.

**Paso 2: el arnés se escribe una vez y la base de datos es nueva en cada prueba**

Toda la preparación vive en una clase base abstracta:

\`\`\`csharp
public abstract class OrdersTestBase : IAsyncDisposable
{
    protected readonly OrdersDbContext Context = new(
        new DbContextOptionsBuilder<OrdersDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString()).Options);
    protected const int CustomerA = 1;
    protected const int CustomerB = 2;

    protected IOrderRepository Orders => new OrderRepository(Context);
    protected OrderService Service(IOrderRepository? orders = null) =>
        new(orders ?? Orders, new ProductRepository(Context));

    public async ValueTask DisposeAsync() => await Context.DisposeAsync();
}
\`\`\`

La primera es que lo que se reutiliza es el código, no la instancia. xUnit crea un objeto nuevo de la clase por cada prueba, así que cada una recibe una base de datos con nombre propio y vacía. No uso fixtures compartidos entre pruebas. Ninguna prueba ve lo que dejó otra.

La segunda es que los repositorios son los de verdad. El servicio se arma con las mismas clases que usa la API, y el doble es un parámetro opcional: una prueba que necesita forzar un camino que el repositorio real no puede producir, como un fallo a mitad de un guardado, pasa su doble y deja todo lo demás real. Los dobles fijos quedan para lo que sale del proceso: el disco, el proveedor de correo, el modelo de AI.

La tercera es que siempre existen dos clientes. Con CustomerA y CustomerB ya creados, comprobar que un cliente no ve los pedidos de otro cuesta una línea, así que se comprueba en cada módulo.

Y aquí va la aclaración que prometí. El arnés que muestro es el de EF Core porque es el que tengo escrito y en uso. Con repositorios Dapper como los de la parte 3 ese proveedor en memoria no existe, y no voy a proponer aquí un sustituto que no he usado. Lo que se traslada tal cual es la regla: la prueba pasa por el repositorio real detrás de su interfaz, y el doble se reserva para lo que no es tuyo.

**Paso 3: sembrar y llamar, una línea cada uno**

La clase base también tiene los ayudantes que hacen cortas las pruebas:

\`\`\`csharp
protected async Task<int> SeedOrderAsync(int customer, OrderStatus status = OrderStatus.Draft)
{
    var order = new Order { CustomerId = customer, Status = status };
    Context.Orders.Add(order);
    await Context.SaveChangesAsync();
    Context.ChangeTracker.Clear();
    return order.Id;
}

protected OrdersController Api(int customer) => new(Service())
{
    ControllerContext = new() { HttpContext = new DefaultHttpContext { User = Principal(customer) } }
};
protected static T Ok<T>(ActionResult<ApiResult<T>> result) =>
    ((ApiResult<T>)Assert.IsType<OkObjectResult>(result.Result).Value!).Data!;
\`\`\`

SeedOrderAsync escribe directo en la tabla, sin pasar por el servicio. Así puedo dejar un pedido en cualquier estado sin que la preparación dependa del código que estoy probando. La llamada a ChangeTracker.Clear importa: sin ella, una lectura posterior devolvería el objeto que ya está en memoria y no lo que quedó guardado.

Api construye el controlador real con un usuario que lleva los mismos claims que le daría el token; Principal es el método de dos líneas que arma ese usuario. Ok abre el sobre de respuesta de la [parte 2](#blog/article/guia-dotnet-api-2-menos-codigo) y falla si el resultado no fue un 200.

Cuando un módulo necesita más preparación, su clase base hereda de esta y agrega solo lo que le es propio.

**Paso 4: una prueba en tres movimientos**

Con eso, una prueba es sembrar, llamar y afirmar:

\`\`\`csharp
public class OrderConfirmTests : OrdersTestBase
{
    [Fact]
    public async Task Confirm_MovesADraftToConfirmed_AndSavesIt()
    {
        var order = await SeedOrderAsync(CustomerA);

        var dto = Ok(await Api(CustomerA).Confirm(order));

        Assert.Equal("Confirmed", dto.Status);
        Assert.Equal(OrderStatus.Confirmed, (await Context.Orders.AsNoTracking().SingleAsync()).Status);
    }
}
\`\`\`

Hay dos afirmaciones y ninguna sobra. La primera mira lo que recibe quien llama. La segunda lee la fila sin rastreo y mira lo que quedó guardado. Una prueba que solo afirma la respuesta pasa aunque el servicio nunca haya guardado, y esa es justo la clase de fallo que busco detectar.

Las reglas con varios casos van en una teoría, con una fila por caso:

\`\`\`csharp
[Theory]
[InlineData(OrderStatus.Confirmed)]
[InlineData(OrderStatus.Shipped)]
[InlineData(OrderStatus.Cancelled)]
public async Task OnlyADraft_CanBeConfirmed(OrderStatus status)
{
    var order = await SeedOrderAsync(CustomerA, status);

    var error = await Assert.ThrowsAsync<StateConflictException>(() => Api(CustomerA).Confirm(order));

    Assert.Equal("Only a draft order can be confirmed", error.Message);
    Assert.Equal(status, (await Context.Orders.AsNoTracking().SingleAsync()).Status);
}
\`\`\`

El camino de error se afirma con el mismo cuidado: el tipo de la excepción, el mensaje exacto que verá el usuario y que el pedido no cambió. El aislamiento entre clientes sigue el mismo molde, llamando con Api(CustomerB) sobre un pedido de CustomerA y esperando el error de no encontrado.

Fíjate en que la prueba espera una excepción y no un 409. Al llamar al controlador directamente no hay middleware que la traduzca. Esa traducción se prueba una sola vez, en el paso siguiente.

**Paso 5: por HTTP solo lo que hace el framework**

Llamar al controlador como un método se salta todo lo que ASP.NET Core hace antes y después de la acción: el enrutamiento, la lectura del cuerpo, los atributos de validación y el middleware de errores. Eso también es comportamiento de mi API, y la [parte 2](#blog/article/guia-dotnet-api-2-menos-codigo) lo centralizó en un solo lugar. Como vive en un solo lugar, lo pruebo en un solo lugar, con un servidor de verdad:

\`\`\`csharp
private static async Task<(HttpStatusCode Status, JsonElement Body)> PostAsync(string path, string json)
{
    var builder = WebApplication.CreateBuilder();
    builder.WebHost.UseUrls("http://127.0.0.1:0");
    builder.Services.AddControllers()
        .AddApplicationPart(typeof(ErrorProbeController).Assembly).AddUniformValidationErrors();
    await using var app = builder.Build();
    app.UseMiddleware<ErrorMiddleware>();
    app.MapControllers();
    await app.StartAsync();
    using var client = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };

    var response = await client.PostAsync(path, new StringContent(json, Encoding.UTF8, "application/json"));
    return (response.StatusCode, JsonSerializer.Deserialize<JsonElement>(await response.Content.ReadAsStringAsync()));
}
\`\`\`

El puerto 0 le pide al sistema uno libre, de modo que varias pruebas pueden correr a la vez. El servidor registra solo las piezas que se están probando, con los mismos métodos de extensión que usa el arranque real. Y los endpoints los pone un controlador de sonda que vive en el proyecto de pruebas:

\`\`\`csharp
[ApiController, Route("error-probe")]
public class ErrorProbeController : ControllerBase
{
    [HttpPost] public IActionResult Create([FromBody] CreateOrderRequest request) => Ok();
    [HttpPost("conflict")] public IActionResult Taken() => throw new StateConflictException("Taken");
}

[Theory]
[InlineData("/error-probe", HttpStatusCode.BadRequest, "validation")]
[InlineData("/error-probe/conflict", HttpStatusCode.Conflict, "conflict")]
public async Task AnError_AnswersTheSameContract(string path, HttpStatusCode expected, string code)
{
    var (status, body) = await PostAsync(path, "{}");
    Assert.Equal((expected, code), (status, body.GetProperty("code").GetString()));
}
\`\`\`

La sonda existe para que el contrato de errores no dependa de ningún endpoint de negocio. Con el contrato probado una vez, las pruebas del paso 4 pueden afirmar la excepción y confiar en la traducción.

La regla para sumar una prueba a este grupo es estrecha: va por HTTP cuando el fallo solo puede ocurrir en el framework. El otro caso que tengo es un límite de tamaño de archivo, porque quien lee el formulario es el enlazador de modelos, y una llamada directa al controlador se lo salta. Ese servidor registra además un esquema de autenticación de prueba que entrega un usuario fijo, para pasar por el middleware de autorización sin emitir tokens.

Este paso tiene un límite que conviene decir. El servidor de la prueba se arma a mano. Demuestra que las piezas funcionan cuando están conectadas, no que el arranque real las conecte.

**Paso 6: la autorización se audita en todos los endpoints a la vez**

Probar endpoint por endpoint que cada uno pide permiso no escala, y además el día que alguien agrega un controlador nuevo nadie escribe esa prueba. Prefiero una sola prueba que recorre el ensamblado:

\`\`\`csharp
[Fact]
public void EveryEndpoint_DeclaresWhoMayCallIt()
{
    var open = typeof(OrdersController).Assembly.GetTypes()
        .Where(t => typeof(ControllerBase).IsAssignableFrom(t) && !t.IsAbstract)
        .SelectMany(t => t.GetMethods(BindingFlags.Public | BindingFlags.Instance | BindingFlags.DeclaredOnly))
        .Where(m => m.IsDefined(typeof(HttpMethodAttribute)))
        .Where(m => !Guarded(m) && !Guarded(m.DeclaringType!))
        .Select(m => $"{m.DeclaringType!.Name}.{m.Name}");

    Assert.Equal(["AuthController.Login"], open);

    static bool Guarded(MemberInfo member) => member.IsDefined(typeof(AuthorizeAttribute));
}
\`\`\`

Esta prueba cubre endpoints que todavía no existen. Un controlador nuevo sin atributo la pone en rojo con su nombre en el mensaje. La lista de excepciones es explícita: abrir un endpoint a propósito exige cambiar la prueba.

La lógica de la decisión, es decir qué rol puede qué, la pruebo aparte: ejecuto el filtro de autorización real con el servicio de permisos real sobre roles sembrados, y afirmo si el resultado es un rechazo.

La auditoría por reflexión tiene su propio límite: comprueba que el atributo está declarado, no que el middleware lo evalúe. Para eso hace falta un servidor y una mutación deliberada, y lo conté completo en [El atributo de autorización que ninguna prueba unitaria puede ver](#blog/article/atributo-autorizacion-invisible-prueba-unitaria).

**Lo que la base de datos en memoria no puede probar**

El proveedor en memoria no ejecuta transacciones, no aplica índices únicos y no corre actualizaciones condicionales como el motor. Cuando una operación depende de una transacción, la prueba de esta suite dobla únicamente la pieza que abre la transacción, afirma que el trabajo corrió dentro de ella una sola vez, y el comentario de la clase dice que aquí solo se prueba la frontera. Que la reversión ocurra de verdad lo verifico contra un SQL Server real, fuera de esta suite. Con EF Core agrego una prueba que lee el modelo relacional y fija que cada índice único existe con su filtro, porque en memoria nadie lo haría cumplir. El caso que me enseñó esto está en [Las pruebas InMemory mienten sobre las transacciones](#blog/article/pruebas-inmemory-mienten-sobre-transacciones).

**Lo que no hago**

No doblo la persistencia para probar una regla. Es el atajo que produce la prueba del principio. Un doble que responde a cualquier argumento cumple cualquier afirmación. Hay una variante más fina de esa trampa, la de verificar que algo nunca se llamó sobre un doble que no conoce ese método, y está en [Pruebas de caracterización antes de refactorizar](#blog/article/pruebas-caracterizacion-antes-de-refactorizar).

No pruebo cada endpoint por HTTP. Repetiría en cientos de pruebas lo que el framework hace igual para todos, y cada una pagaría el arranque de un servidor.

No dejo pruebas marcadas para saltarse. Una prueba que no corre deja en verde algo que nadie midió.

**Lo que queda en pie**

- Un proyecto Orders.Tests con xUnit, Moq y una base de datos en memoria, y archivos nombrados por comportamiento.
- Una clase base que entrega base de datos nueva, repositorios reales, dos clientes y ayudantes para sembrar y llamar.
- Pruebas de unas diez líneas que afirman la respuesta y lo guardado, con una fila por cada caso de una regla.
- Un servidor HTTP mínimo y un controlador de sonda para el contrato de validación y errores.
- Una auditoría que falla cuando aparece un endpoint sin autorización declarada.
- Una nota en cada clase sobre lo que esa prueba no puede demostrar.

La [parte 5](#blog/article/guia-dotnet-api-5-crecer) cierra la guía con lo que cambia cuando la API crece: versionado, trabajo en segundo plano y cuotas.`,
  contentEn: `By the end of this part you will have a test project for the orders API where a new test takes about ten lines, runs against the real repositories, and fails when the system breaks. This is part four of the guide: in [part 3](#blog/article/guia-dotnet-api-3-datos) the data layer ended up behind repository interfaces, and here you see what that boundary is good for when it is time to test.

One note first on where this comes from. The practices in this part come from the suite of a product of mine. A static count of its attributes gives 740 [Fact] and 133 [Theory] with 496 [InlineData] rows, across 83 test files, and none marked to be skipped. That is a count over the code, not a run report. The data layer of that product uses EF Core, not Dapper, and that changes one specific piece of the harness, which I point out when we get there.

**The problem: a test that passes while the system is broken**

This is the test people write most often for a service:

\`\`\`csharp
[Fact]
public async Task Confirm_UpdatesTheOrder()
{
    var orders = new Mock<IOrderRepository>();
    orders.Setup(r => r.GetAsync(It.IsAny<int>(), It.IsAny<int>()))
        .ReturnsAsync(new Order { Status = OrderStatus.Draft });
    var service = new OrderService(orders.Object, Mock.Of<IProductRepository>());

    await service.ConfirmAsync(1, 2);

    orders.Verify(r => r.UpdateAsync(It.IsAny<Order>()), Times.Once);
}
\`\`\`

It is green and it measures almost nothing. The repository is a double that returns an order for any pair of identifiers, so the test never finds out if the real query forgets to filter by customer. The verification accepts any order, so it never finds out if the service saves it with the wrong status either. The query, the route, the authorization attribute, the body validation, and the translation of an error into an HTTP status do not even run. All it asserts is that the service called a method.

The cost shows up later. Every test like this repeats the same setup of doubles, so changing a repository signature means touching many tests that were not catching anything. I wrote about why this weighs more now in [Now That AI Writes Code Fast, What Slows You Down Is How Much You Can Trust Your Tests](#blog/article/con-ai-el-cuello-de-botella-son-tus-pruebas).

**Step 1: one project, and one question to pick the kind of test**

Orders.Tests is a single project that references Orders.Application, Orders.Infrastructure, and Orders.Api. I do not split unit and integration tests into separate projects, because the most common test in this guide uses the real controller, service, and repository together. Besides the test SDK there are three packages: xUnit, Moq, and the EF Core in-memory provider.

Files are named after behavior. When a module grows, its tests do not pile up in one huge OrderServiceTests: they split into OrderConfirmTests, OrderCancelTests, and whatever else is needed. Almost every class opens with a short comment saying what it proves and, where it applies, what it cannot prove.

To decide how a test gets written I ask one question: where does the behavior I want to protect live?

| Where it lives | How I test it |
|---|---|
| In a pure domain calculation | A plain unit test: no database, no base class, data built by hand |
| In a rule that goes through the service and the data | Real controller, service, and repositories on an in-memory database |
| In something the framework does around my code | An HTTP request against a real server |

In the suite this comes from, 63 of the 83 files inherit from the shared harness of step 2, 14 touch neither a database nor a server, and only 2 start an HTTP server. Step 5 explains why the third group is so small.

**Step 2: the harness is written once, and the database is new for every test**

All the setup lives in one abstract base class:

\`\`\`csharp
public abstract class OrdersTestBase : IAsyncDisposable
{
    protected readonly OrdersDbContext Context = new(
        new DbContextOptionsBuilder<OrdersDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString()).Options);
    protected const int CustomerA = 1;
    protected const int CustomerB = 2;

    protected IOrderRepository Orders => new OrderRepository(Context);
    protected OrderService Service(IOrderRepository? orders = null) =>
        new(orders ?? Orders, new ProductRepository(Context));

    public async ValueTask DisposeAsync() => await Context.DisposeAsync();
}
\`\`\`

The first is that what gets reused is the code, not the instance. xUnit creates a new object of the class for every test, so each one gets an empty database with its own name. I do not use fixtures shared between tests. No test sees what another one left behind.

The second is that the repositories are the real ones. The service is built from the same classes the API uses, and the double is an optional parameter: a test that needs to force a path the real repository cannot produce, such as a failure halfway through a save, passes its double and leaves everything else real. Permanent doubles are kept for whatever leaves the process: the disk, the mail provider, the AI model.

The third is that two customers always exist. With CustomerA and CustomerB already there, checking that one customer cannot see another's orders costs one line, so it gets checked in every module.

And here is the note I promised. The harness I show is the EF Core one because it is the one I have written and in use. With Dapper repositories like the ones in part 3 that in-memory provider does not exist, and I am not going to propose a substitute here that I have not used. What carries over unchanged is the rule: the test goes through the real repository behind its interface, and doubles are kept for what is not yours.

**Step 3: seed and call, one line each**

The base class also holds the helpers that keep tests short:

\`\`\`csharp
protected async Task<int> SeedOrderAsync(int customer, OrderStatus status = OrderStatus.Draft)
{
    var order = new Order { CustomerId = customer, Status = status };
    Context.Orders.Add(order);
    await Context.SaveChangesAsync();
    Context.ChangeTracker.Clear();
    return order.Id;
}

protected OrdersController Api(int customer) => new(Service())
{
    ControllerContext = new() { HttpContext = new DefaultHttpContext { User = Principal(customer) } }
};
protected static T Ok<T>(ActionResult<ApiResult<T>> result) =>
    ((ApiResult<T>)Assert.IsType<OkObjectResult>(result.Result).Value!).Data!;
\`\`\`

SeedOrderAsync writes straight to the table without going through the service. That lets me put an order in any status without the setup depending on the code under test. The call to ChangeTracker.Clear matters: without it, a later read would return the object already in memory instead of what was saved.

Api builds the real controller with a user carrying the same claims the token would give it; Principal is the two-line method that builds that user. Ok opens the response envelope from [part 2](#blog/article/guia-dotnet-api-2-menos-codigo) and fails if the result was not a 200.

When a module needs more setup, its base class inherits from this one and adds only what is specific to it.

**Step 4: a test in three moves**

With that in place, a test is seed, call, assert:

\`\`\`csharp
public class OrderConfirmTests : OrdersTestBase
{
    [Fact]
    public async Task Confirm_MovesADraftToConfirmed_AndSavesIt()
    {
        var order = await SeedOrderAsync(CustomerA);

        var dto = Ok(await Api(CustomerA).Confirm(order));

        Assert.Equal("Confirmed", dto.Status);
        Assert.Equal(OrderStatus.Confirmed, (await Context.Orders.AsNoTracking().SingleAsync()).Status);
    }
}
\`\`\`

There are two assertions and neither is spare. The first looks at what the caller receives. The second reads the row without tracking and looks at what was saved. A test that only asserts the response passes even if the service never saved anything, and that is exactly the kind of failure I am trying to catch.

Rules with several cases go into a theory, one row per case:

\`\`\`csharp
[Theory]
[InlineData(OrderStatus.Confirmed)]
[InlineData(OrderStatus.Shipped)]
[InlineData(OrderStatus.Cancelled)]
public async Task OnlyADraft_CanBeConfirmed(OrderStatus status)
{
    var order = await SeedOrderAsync(CustomerA, status);

    var error = await Assert.ThrowsAsync<StateConflictException>(() => Api(CustomerA).Confirm(order));

    Assert.Equal("Only a draft order can be confirmed", error.Message);
    Assert.Equal(status, (await Context.Orders.AsNoTracking().SingleAsync()).Status);
}
\`\`\`

The error path gets asserted with the same care: the exception type, the exact message the user will see, and that the order did not change. Isolation between customers follows the same mold, calling with Api(CustomerB) on an order that belongs to CustomerA and expecting the not-found error.

Notice that the test expects an exception, not a 409. When you call the controller directly there is no middleware to translate it. That translation is tested once, in the next step.

**Step 5: over HTTP, only what the framework does**

Calling the controller as a method skips everything ASP.NET Core does before and after the action: routing, reading the body, validation attributes, and the error middleware. That is also behavior of my API, and [part 2](#blog/article/guia-dotnet-api-2-menos-codigo) put it in one place. Since it lives in one place, I test it in one place, with a real server:

\`\`\`csharp
private static async Task<(HttpStatusCode Status, JsonElement Body)> PostAsync(string path, string json)
{
    var builder = WebApplication.CreateBuilder();
    builder.WebHost.UseUrls("http://127.0.0.1:0");
    builder.Services.AddControllers()
        .AddApplicationPart(typeof(ErrorProbeController).Assembly).AddUniformValidationErrors();
    await using var app = builder.Build();
    app.UseMiddleware<ErrorMiddleware>();
    app.MapControllers();
    await app.StartAsync();
    using var client = new HttpClient { BaseAddress = new Uri(app.Urls.First()) };

    var response = await client.PostAsync(path, new StringContent(json, Encoding.UTF8, "application/json"));
    return (response.StatusCode, JsonSerializer.Deserialize<JsonElement>(await response.Content.ReadAsStringAsync()));
}
\`\`\`

Port 0 asks the operating system for a free one, so several tests can run at the same time. The server registers only the pieces under test, through the same extension methods the real startup uses. And the endpoints come from a probe controller that lives in the test project:

\`\`\`csharp
[ApiController, Route("error-probe")]
public class ErrorProbeController : ControllerBase
{
    [HttpPost] public IActionResult Create([FromBody] CreateOrderRequest request) => Ok();
    [HttpPost("conflict")] public IActionResult Taken() => throw new StateConflictException("Taken");
}

[Theory]
[InlineData("/error-probe", HttpStatusCode.BadRequest, "validation")]
[InlineData("/error-probe/conflict", HttpStatusCode.Conflict, "conflict")]
public async Task AnError_AnswersTheSameContract(string path, HttpStatusCode expected, string code)
{
    var (status, body) = await PostAsync(path, "{}");
    Assert.Equal((expected, code), (status, body.GetProperty("code").GetString()));
}
\`\`\`

The probe exists so the error contract does not depend on any business endpoint. With the contract tested once, the tests of step 4 can assert the exception and trust the translation.

The rule for adding a test to this group is narrow: it goes over HTTP when the failure can only happen in the framework. The other case I have is a file size limit, because the model binder is what reads the form, and a direct call to the controller skips it. That server also registers a test authentication scheme that hands out a fixed user, to get through the authorization middleware without issuing tokens.

This step has a limit worth stating. The test server is wired by hand. It proves the pieces work when they are connected, not that the real startup connects them.

**Step 6: authorization is audited across every endpoint at once**

Testing endpoint by endpoint that each one asks for permission does not scale, and on the day someone adds a new controller nobody writes that test. I prefer a single test that walks the assembly:

\`\`\`csharp
[Fact]
public void EveryEndpoint_DeclaresWhoMayCallIt()
{
    var open = typeof(OrdersController).Assembly.GetTypes()
        .Where(t => typeof(ControllerBase).IsAssignableFrom(t) && !t.IsAbstract)
        .SelectMany(t => t.GetMethods(BindingFlags.Public | BindingFlags.Instance | BindingFlags.DeclaredOnly))
        .Where(m => m.IsDefined(typeof(HttpMethodAttribute)))
        .Where(m => !Guarded(m) && !Guarded(m.DeclaringType!))
        .Select(m => $"{m.DeclaringType!.Name}.{m.Name}");

    Assert.Equal(["AuthController.Login"], open);

    static bool Guarded(MemberInfo member) => member.IsDefined(typeof(AuthorizeAttribute));
}
\`\`\`

This test covers endpoints that do not exist yet. A new controller without an attribute turns it red with its name in the message. The list of exceptions is explicit: opening an endpoint on purpose means changing the test.

The decision logic, meaning which role can do what, I test separately: I run the real authorization filter with the real permission service over seeded roles, and assert whether the result is a rejection.

The reflection audit has a limit of its own: it checks that the attribute is declared, not that the middleware evaluates it. That takes a server and a deliberate mutation, and I told that story in full in [The Authorization Attribute a Unit Test Cannot See](#blog/article/atributo-autorizacion-invisible-prueba-unitaria).

**What the in-memory database cannot prove**

The in-memory provider does not run transactions, does not enforce unique indexes, and does not run conditional updates the way the engine does. When an operation depends on a transaction, the test in this suite doubles only the piece that opens the transaction, asserts that the work ran inside it exactly once, and the class comment says that only the boundary is proven here. That the rollback really happens I verify against a real SQL Server, outside this suite. With EF Core I add a test that reads the relational model and pins that each unique index exists with its filter, because in memory nothing would enforce it. The case that taught me this is in [InMemory Tests Lie About Transactions](#blog/article/pruebas-inmemory-mienten-sobre-transacciones).

**What I do not do**

I do not double persistence to test a rule. It is the shortcut that produces the test at the top of this page. A double that answers any argument satisfies any assertion. There is a subtler version of that trap, verifying that something was never called on a double that does not know the method, and it is in [Characterization Tests Before Refactoring](#blog/article/pruebas-caracterizacion-antes-de-refactorizar).

I do not test every endpoint over HTTP. It would repeat across hundreds of tests what the framework does the same way for all of them, and each one would pay for starting a server.

I do not leave tests marked to be skipped. A test that does not run leaves something green that nobody measured.

**What is now in place**

- An Orders.Tests project with xUnit, Moq, and an in-memory database, with files named after behavior.
- A base class that hands out a new database, real repositories, two customers, and helpers to seed and call.
- Tests of about ten lines that assert the response and what was saved, with one row per case of a rule.
- A minimal HTTP server and a probe controller for the validation and error contract.
- An audit that fails when an endpoint shows up without declared authorization.
- A note in each class about what that test cannot demonstrate.

[Part 5](#blog/article/guia-dotnet-api-5-crecer) closes the guide with what changes as the API grows: versioning, background work, and quotas.`,
  relatedIds: [
    'inmemory-tests-lie-about-transactions',
    'authorization-attribute-invisible-to-unit-test',
    'characterization-tests-before-refactor',
  ],
}
