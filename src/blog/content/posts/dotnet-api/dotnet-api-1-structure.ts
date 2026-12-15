import type { BlogPost } from '../../../types'

export const dotnetApi1Structure: Omit<BlogPost, 'readingTime'> = {
  id: 'dotnet-api-1-structure',
  slug: 'guia-dotnet-api-1-estructura',
  series: 'Building .NET APIs',
  seriesOrder: 1,
  title: 'API en .NET, parte 1: la estructura en 4 capas y qué va en cada una',
  titleEn: '.NET API, Part 1: The Structure in 4 Layers and What Goes in Each',
  date: '2026-12-04',
  tags: ['.NET', 'C#', 'ASP.NET Core', 'clean architecture', 'arquitectura'],
  category: 'arquitectura',
  featured: false,
  excerpt:
    'Primera parte de una guía sobre cómo construyo APIs en .NET. Armo la solución con cuatro capas, explico qué va en cada una y hacia dónde apuntan las referencias, reparto el registro de dependencias por capa y dejo un endpoint completo, del controlador al repositorio, sobre el que se apoyan las demás partes.',
  excerptEn:
    'Part one of a guide on how I build .NET APIs. I set up the solution with four layers, explain what goes in each one and which way the references point, split dependency registration per layer, and leave one complete endpoint, controller to repository, that the remaining parts build on.',
  content: `Esta es la primera parte de una guía sobre cómo construyo APIs en .NET. Al terminarla vas a tener una solución con cuatro capas, la regla de qué proyecto puede referenciar a cuál, el registro de dependencias repartido por capa y un endpoint completo, desde el controlador hasta el repositorio. Las cuatro partes que siguen se apoyan en ese endpoint: no hay que rehacer nada, solo agregar.

Todo el código usa un dominio inventado: un sistema pequeño de pedidos, con clientes, pedidos, líneas y productos. Las prácticas salen de dos proyectos reales en los que trabajo, un producto propio y un ERP, pero aquí no aparece ningún nombre de esos proyectos. Si prefieres leer casos reales contados como historia, ya escribí [cómo diseñé la arquitectura de un sistema de originación de crédito](#blog/article/arquitectura-limpa-sistema-originacion-credito) y [cómo una aplicación Blazor y una API comparten la misma lógica](#blog/article/dual-frontend-clean-architecture-dotnet-10). Esta guía no repite esas historias; va al paso a paso.

**El problema: un controlador que hace todo**

Este es el endpoint que casi todos escribimos primero:

\`\`\`csharp
[HttpGet("{id:int}")]
public async Task<IActionResult> Get(int id)
{
    using var conn = new SqlConnection(_config.GetConnectionString("Orders"));
    var order = await conn.QueryFirstOrDefaultAsync<Order>(
        "SELECT * FROM Orders WHERE Id = @id", new { id });
    if (order is null) return NotFound();
    if (order.Status == "Cancelled" && !User.IsInRole("Admin")) return Forbid();
    order.Total = order.Lines.Sum(l => l.Quantity * l.UnitPrice);
    return Ok(order);
}
\`\`\`

Funciona, y ese es el problema: como funciona, se copia. En once líneas hay cuatro trabajos distintos. Leer la ruta y elegir el código de estado es trabajo de HTTP. Abrir la conexión y escribir la consulta es acceso a datos. Decidir quién puede ver un pedido cancelado y cómo se calcula el total son reglas del negocio. Y devolver la misma clase que salió de la tabla define, sin que nadie lo haya decidido, el contrato público de la API.

Mientras hay un solo endpoint no pasa nada. El costo llega cuando otra parte del sistema necesita el mismo pedido: una exportación, un proceso en segundo plano, una pantalla. Esa segunda parte no puede llamar a un controlador, así que copia la consulta y el cálculo, y desde ese día hay dos versiones de la misma regla. Tampoco se puede probar la regla del pedido cancelado sin levantar un servidor web y una base de datos, porque la regla vive pegada a los dos.

La estructura que sigue no agrega funcionalidad. Lo que hace es darle a cada uno de esos cuatro trabajos un lugar, y hacer que el compilador avise cuando alguien los mezcla.

**Paso 1: seis proyectos, cuatro capas**

La solución tiene seis proyectos. Cuatro son las capas; los otros dos son apoyo.

\`\`\`
Orders.sln
├─ Orders.Domain          → —
├─ Orders.Contracts       → —
├─ Orders.Application     → Domain, Contracts
├─ Orders.Infrastructure  → Application, Domain
├─ Orders.Api             → Application, Infrastructure
└─ Orders.Tests           → Api, Application, Infrastructure
\`\`\`

La flecha es la referencia de proyecto, y todas apuntan hacia adentro. Domain no referencia nada: en mis dos proyectos su archivo de proyecto no tiene ni una referencia a otro proyecto ni a un paquete. Application conoce a Domain y nada más de la solución. Infrastructure conoce a las dos. Api es el host: referencia a Application para usarla y a Infrastructure para poder registrarla.

Uso proyectos separados y no carpetas dentro de uno por una razón concreta: una carpeta no impide nada. Si Application es un proyecto que no referencia el paquete del driver de base de datos, escribir una consulta ahí no compila. La regla deja de depender de que alguien la recuerde en una revisión.

Una aclaración sobre Contracts. En el código del que sale esta guía, los tipos de entrada y salida viven en una carpeta dentro de Application, no en un proyecto aparte. Aquí los saco a un proyecto sin referencias porque la regla que quiero mostrar es la misma y así el compilador también la cuida: lo que cruza HTTP no conoce entidades ni base de datos. La carpeta también funciona; es lo que tengo hoy. Y Tests queda creado desde ya, con sus tres referencias, aunque se llena en la parte 4.

**Paso 2: Domain, lo que el negocio es**

\`\`\`csharp
public enum OrderStatus { Draft, Confirmed, Shipped, Cancelled }

public sealed class Order
{
    public int Id { get; set; }
    public int CustomerId { get; set; }
    public OrderStatus Status { get; set; }
    public decimal Total { get; set; }
}

public interface IOrderRepository
{
    Task<Order?> FindAsync(int id);
}
\`\`\`

En Domain van las entidades, los enums y las interfaces de los repositorios. Lo que llama la atención es lo último: la interfaz del repositorio está aquí y su implementación no. Domain declara lo que necesita, "dame un pedido por su id", sin saber si la respuesta viene de SQL Server, de un archivo o de una lista en memoria. Esa inversión es la que permite que las flechas apunten hacia adentro: Infrastructure depende de Domain para implementar la interfaz, y no al revés.

Lo que no va en Domain: atributos de serialización, atributos de un ORM, nada de HTTP. En mi producto, que usa un ORM, las clases que el ORM mapea son otras, viven en Infrastructure, y el repositorio traduce entre unas y otras. Es código de mapeo extra; a cambio, la forma de la tabla no se filtra al resto de la solución.

En el ERP, que usa Dapper, también vive aquí la interfaz de la fábrica de conexiones: un solo método que devuelve un IDbConnection. Ese tipo es de la biblioteca base de .NET, así que Domain sigue sin referenciar ningún paquete. En el ejemplo se llama IConnectionFactory.

**Paso 3: Contracts, lo que sale por HTTP**

\`\`\`csharp
namespace Orders.Contracts;

public sealed record OrderDto(int Id, int CustomerId, string Status, decimal Total);
\`\`\`

Un record por cada forma que entra o sale. Es una línea, y esa línea es el contrato público: si mañana Order gana un campo interno, la respuesta de la API no cambia hasta que alguien edite este record a propósito. El estado viaja como texto para que el cliente no dependa del número que el enum tenga por dentro.

Aquí van a vivir también las peticiones, como CreateOrderRequest, cuando aparezcan los endpoints de escritura.

**Paso 4: Application, lo que el sistema hace**

\`\`\`csharp
public interface IOrderService
{
    Task<OrderDto?> GetOrderAsync(int id);
}

public sealed class OrderService(IOrderRepository orders) : IOrderService
{
    public async Task<OrderDto?> GetOrderAsync(int id)
    {
        var order = await orders.FindAsync(id);
        return order is null ? null
            : new OrderDto(order.Id, order.CustomerId, order.Status.ToString(), order.Total);
    }
}
\`\`\`

Un servicio por módulo, detrás de una interfaz. Recibe la interfaz del repositorio, devuelve un tipo de Contracts. Aquí van las reglas que necesitan juntar varias piezas y la traducción de entidad a contrato. Lo que no puede aparecer aquí es SQL ni nada de HTTP, y no por disciplina: el proyecto no referencia nada que lo permita.

El constructor primario, los paréntesis después del nombre de la clase, es la primera reducción de código de la guía. Sin él, cada servicio lleva un campo privado y un constructor que solo asigna. En el ERP, servicios, repositorios y controladores se declaran así.

En Application declaro también las interfaces de lo que es externo y no es base de datos, como el almacenamiento de archivos o el envío de correo. La regla es la misma que con el repositorio: la capa de adentro dice qué necesita, y la de afuera lo resuelve.

**Paso 5: Infrastructure, cómo se hace de verdad**

\`\`\`csharp
public sealed class OrderRepository(IConnectionFactory db) : IOrderRepository
{
    public async Task<Order?> FindAsync(int id)
    {
        using var connection = db.Create();
        return await connection.QueryFirstOrDefaultAsync<Order>(
            "dbo.GetOrderById",
            new { OrderId = id },
            commandType: CommandType.StoredProcedure);
    }
}
\`\`\`

Infrastructure es el único proyecto que referencia el driver de la base de datos y Dapper. El repositorio hace dos traducciones y nada más: de una llamada a una consulta, y de una fila a una entidad. Si aquí aparece un if sobre el estado del pedido, esa regla está en el lugar equivocado.

No me detengo en Dapper, en las transacciones ni en por qué la consulta es un procedimiento almacenado: eso es la parte 3 completa. Por ahora basta con ver que la clase implementa una interfaz que no le pertenece.

Un detalle de organización que ayuda cuando el sistema crece: dentro de cada capa, las carpetas llevan el nombre del módulo. La interfaz del repositorio, su implementación y el controlador de pedidos están en una carpeta con el mismo nombre en tres proyectos distintos. Encontrar una pieza deja de ser una búsqueda.

**Paso 6: cada capa registra lo suyo**

\`\`\`csharp
// Orders.Application
public static IServiceCollection AddOrdersApplication(this IServiceCollection services)
{
    services.AddScoped<IOrderService, OrderService>();
    return services;
}

// Orders.Infrastructure
public static IServiceCollection AddOrdersInfrastructure(this IServiceCollection services)
{
    services.AddSingleton<IConnectionFactory, SqlServerConnectionFactory>();
    services.AddScoped<IOrderRepository, OrderRepository>();
    return services;
}
\`\`\`

Cada capa expone un método de extensión que registra sus propias clases. Servicios y repositorios se registran con alcance de petición. La fábrica de conexiones es singleton porque no guarda estado: lee la cadena de conexión de la configuración y crea una conexión nueva cada vez que se la piden.

La razón para repartir el registro es que el host no debería conocer la lista. En el ERP, la aplicación Blazor llama exactamente a los mismos dos métodos que la API, y con esas dos líneas tiene todos los servicios y repositorios. Agregar un módulo no toca ninguno de los dos hosts.

Tengo también el caso contrario para comparar. En mi producto, todo el registro vive en un solo método de extensión dentro del proyecto de la API. Funciona, pero ese archivo crece con cada módulo y ningún otro host podría reutilizarlo. La versión por capa es la que recomiendo.

**Paso 7: el host y el controlador**

\`\`\`csharp
var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddOrdersApplication();
builder.Services.AddOrdersInfrastructure();

var app = builder.Build();
app.MapControllers();
app.Run();
\`\`\`

Este es el único lugar donde Api usa su referencia a Infrastructure. El controlador no la necesita:

\`\`\`csharp
[ApiController]
[Route("api/orders")]
public sealed class OrdersController(IOrderService orders) : ControllerBase
{
    [HttpGet("{id:int}")]
    public async Task<IActionResult> Get(int id)
    {
        var order = await orders.GetOrderAsync(id);
        return order is null ? NotFound() : Ok(order);
    }
}
\`\`\`

Compáralo con el del principio. Es el mismo endpoint, y al controlador le quedó su trabajo: leer la ruta, llamar a un servicio, elegir el código de estado. No sabe que existe una base de datos.

Hay que decir dos cosas con honestidad. La primera: para un solo endpoint, esto es más código y más archivos que la versión inicial. La ganancia aparece con el segundo endpoint y con el segundo consumidor, no antes. La segunda: como Api referencia a Infrastructure, el compilador no impide que un controlador pida un repositorio directamente. Esa parte de la regla sí es una convención: los controladores reciben interfaces de servicio y nada más.

**Lo que no hago, y por qué**

**No me salto el servicio aunque sea de una línea.** En el ERP hay métodos de servicio que solo llaman al repositorio y devuelven lo que este devuelve. Los dejo. Si el controlador llamara al repositorio en esos casos, cada endpoint tendría una forma distinta según su historia, y el día que aparezca una regla habría que mover la llamada. Además, la aplicación Blazor consume servicios, no controladores: lo que no pase por el servicio, ella no lo tiene.

**No uso un mediador con un handler por caso de uso.** El primer documento de arquitectura de uno de estos proyectos lo proponía: un comando, un handler y un validador por cada operación. El código que existe hoy tiene un servicio por módulo. Para el endpoint de esta parte serían tres archivos frente a un método. No digo que nunca haga falta; digo qué es lo que hay en el código.

**No tengo un repositorio genérico.** Cada repositorio tiene métodos con el nombre de lo que el módulo necesita. Uno genérico ahorra escribir al principio y después empuja las consultas hacia los servicios, que es justo donde no deben estar.

**No devuelvo entidades desde el controlador.** Es el atajo más barato de todos y el que más cuesta deshacer, porque para cuando molesta ya hay clientes que dependen de esa forma.

**No reemplazo los proyectos por carpetas.** Son menos archivos de proyecto y se ve igual de ordenado, pero la regla de dependencias pasa a ser una intención.

**Lo que queda en pie**

- Seis proyectos y una dirección de dependencias que el compilador verifica.
- Domain sin referencias: entidades, enums e interfaces de repositorio.
- Contracts con lo que cruza HTTP y nada más.
- Application con un servicio por módulo detrás de una interfaz.
- Infrastructure como único proyecto que conoce la base de datos.
- Un método de registro por capa y un Program que no lista clases.
- Un endpoint que atraviesa todas las capas.

Agregar el siguiente módulo es repetir las mismas paradas: entidad e interfaz, contrato, servicio, repositorio, dos líneas de registro, controlador. Que sea repetitivo es la idea: lo repetitivo se construye rápido y se revisa rápido.

Este endpoint todavía devuelve un 404 sin cuerpo, no valida nada y no dice qué forma tienen sus errores. La [parte 2](#blog/article/guia-dotnet-api-2-menos-codigo) pone errores, validación y forma de las respuestas en un solo lugar, para que ningún controlador tenga que ocuparse de eso.`,
  contentEn: `This is the first part of a guide on how I build .NET APIs. By the end of it you will have a solution with four layers, the rule for which project may reference which, dependency registration split per layer, and one complete endpoint, from the controller down to the repository. The four parts that follow build on that endpoint: nothing gets redone, things only get added.

All the code uses an invented domain: a small orders system with customers, orders, order lines and products. The practices come from two real projects I work on, a product of my own and an ERP, but no name from those projects shows up here. If you would rather read real cases told as stories, I have already written about [how I designed the architecture of a loan origination system](#blog/article/arquitectura-limpa-sistema-originacion-credito) and [how a Blazor app and an API share the same logic](#blog/article/dual-frontend-clean-architecture-dotnet-10). This guide does not retell those; it goes step by step.

**The problem: a controller that does everything**

This is the endpoint most of us write first:

\`\`\`csharp
[HttpGet("{id:int}")]
public async Task<IActionResult> Get(int id)
{
    using var conn = new SqlConnection(_config.GetConnectionString("Orders"));
    var order = await conn.QueryFirstOrDefaultAsync<Order>(
        "SELECT * FROM Orders WHERE Id = @id", new { id });
    if (order is null) return NotFound();
    if (order.Status == "Cancelled" && !User.IsInRole("Admin")) return Forbid();
    order.Total = order.Lines.Sum(l => l.Quantity * l.UnitPrice);
    return Ok(order);
}
\`\`\`

It works, and that is the problem: because it works, it gets copied. Those eleven lines hold four different jobs. Reading the route and picking the status code is HTTP work. Opening the connection and writing the query is data access. Deciding who may see a cancelled order and how the total is computed are business rules. And returning the same class that came out of the table defines the public contract of the API without anyone having decided it.

With a single endpoint, nothing goes wrong. The cost arrives when another part of the system needs the same order: an export, a background process, a screen. That second part cannot call a controller, so it copies the query and the calculation, and from that day on there are two versions of the same rule. The cancelled-order rule also cannot be tested without starting a web server and a database, because it is glued to both.

The structure below adds no features. What it does is give each of those four jobs a place, and make the compiler complain when someone mixes them.

**Step 1: six projects, four layers**

The solution has six projects. Four are the layers; the other two are support.

\`\`\`
Orders.sln
├─ Orders.Domain          → —
├─ Orders.Contracts       → —
├─ Orders.Application     → Domain, Contracts
├─ Orders.Infrastructure  → Application, Domain
├─ Orders.Api             → Application, Infrastructure
└─ Orders.Tests           → Api, Application, Infrastructure
\`\`\`

The arrow is the project reference, and every arrow points inward. Domain references nothing: in both of my projects its project file has not a single reference to another project or to a package. Application knows Domain and nothing else in the solution. Infrastructure knows both. Api is the host: it references Application to use it and Infrastructure to be able to register it.

I use separate projects instead of folders inside one for a specific reason: a folder prevents nothing. If Application is a project that does not reference the database driver package, writing a query there does not compile. The rule stops depending on someone remembering it during a review.

A note on Contracts. In the code this guide comes from, the input and output types live in a folder inside Application, not in a project of their own. Here I move them into a project with no references because the rule I want to show is the same and this way the compiler guards it too: what crosses HTTP knows nothing about entities or the database. The folder works as well; it is what I have today. And Tests is created now, with its three references, even though it only fills up in part 4.

**Step 2: Domain, what the business is**

\`\`\`csharp
public enum OrderStatus { Draft, Confirmed, Shipped, Cancelled }

public sealed class Order
{
    public int Id { get; set; }
    public int CustomerId { get; set; }
    public OrderStatus Status { get; set; }
    public decimal Total { get; set; }
}

public interface IOrderRepository
{
    Task<Order?> FindAsync(int id);
}
\`\`\`

Domain holds the entities, the enums and the repository interfaces. The last one is the part that stands out: the repository interface lives here and its implementation does not. Domain states what it needs, "give me an order by its id", without knowing whether the answer comes from SQL Server, a file or an in-memory list. That inversion is what lets the arrows point inward: Infrastructure depends on Domain to implement the interface, and not the other way around.

What does not go in Domain: serialization attributes, ORM attributes, anything HTTP. In my product, which uses an ORM, the classes the ORM maps are different ones, they live in Infrastructure, and the repository translates between the two. That is extra mapping code; in exchange, the shape of the table does not leak into the rest of the solution.

In the ERP, which uses Dapper, the connection factory interface lives here too: a single method that returns an IDbConnection. That type belongs to the .NET base library, so Domain still references no package. In the example it is called IConnectionFactory.

**Step 3: Contracts, what goes out over HTTP**

\`\`\`csharp
namespace Orders.Contracts;

public sealed record OrderDto(int Id, int CustomerId, string Status, decimal Total);
\`\`\`

One record per shape that comes in or goes out. It is one line, and that line is the public contract: if Order gains an internal field tomorrow, the API response does not change until someone edits this record on purpose. The status travels as text so the client does not depend on whatever number the enum has inside.

Requests such as CreateOrderRequest will live here too, once the write endpoints show up.

**Step 4: Application, what the system does**

\`\`\`csharp
public interface IOrderService
{
    Task<OrderDto?> GetOrderAsync(int id);
}

public sealed class OrderService(IOrderRepository orders) : IOrderService
{
    public async Task<OrderDto?> GetOrderAsync(int id)
    {
        var order = await orders.FindAsync(id);
        return order is null ? null
            : new OrderDto(order.Id, order.CustomerId, order.Status.ToString(), order.Total);
    }
}
\`\`\`

One service per module, behind an interface. It takes the repository interface and returns a Contracts type. This is where the rules that need several pieces go, along with the translation from entity to contract. What cannot appear here is SQL or anything HTTP, and not out of discipline: the project references nothing that would allow it.

The primary constructor, the parentheses after the class name, is the first code reduction in this guide. Without it, every service carries a private field and a constructor that only assigns. In the ERP, services, repositories and controllers are declared this way.

Application is also where I declare the interfaces for things that are external but are not the database, such as file storage or sending email. The rule is the same as with the repository: the inner layer says what it needs, and the outer one provides it.

**Step 5: Infrastructure, how it actually gets done**

\`\`\`csharp
public sealed class OrderRepository(IConnectionFactory db) : IOrderRepository
{
    public async Task<Order?> FindAsync(int id)
    {
        using var connection = db.Create();
        return await connection.QueryFirstOrDefaultAsync<Order>(
            "dbo.GetOrderById",
            new { OrderId = id },
            commandType: CommandType.StoredProcedure);
    }
}
\`\`\`

Infrastructure is the only project that references the database driver and Dapper. The repository does two translations and nothing else: from a call to a query, and from a row to an entity. If an if on the order status shows up here, that rule is in the wrong place.

I am not stopping on Dapper, on transactions, or on why the query is a stored procedure: that is all of part 3. For now it is enough to see that the class implements an interface it does not own.

One organizational detail that helps as the system grows: inside each layer, folders are named after the module. The repository interface, its implementation and the orders controller sit in a folder with the same name in three different projects. Finding a piece stops being a search.

**Step 6: each layer registers its own**

\`\`\`csharp
// Orders.Application
public static IServiceCollection AddOrdersApplication(this IServiceCollection services)
{
    services.AddScoped<IOrderService, OrderService>();
    return services;
}

// Orders.Infrastructure
public static IServiceCollection AddOrdersInfrastructure(this IServiceCollection services)
{
    services.AddSingleton<IConnectionFactory, SqlServerConnectionFactory>();
    services.AddScoped<IOrderRepository, OrderRepository>();
    return services;
}
\`\`\`

Each layer exposes an extension method that registers its own classes. Services and repositories are registered as scoped, one per request. The connection factory is a singleton because it holds no state: it reads the connection string from configuration and creates a new connection every time it is asked.

The reason to split registration is that the host should not have to know the list. In the ERP, the Blazor app calls exactly the same two methods as the API, and with those two lines it has every service and repository. Adding a module touches neither host.

I also have the opposite case to compare against. In my product, all registration lives in a single extension method inside the API project. It works, but that file grows with every module and no other host could reuse it. The per-layer version is the one I recommend.

**Step 7: the host and the controller**

\`\`\`csharp
var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddOrdersApplication();
builder.Services.AddOrdersInfrastructure();

var app = builder.Build();
app.MapControllers();
app.Run();
\`\`\`

This is the only place where Api uses its reference to Infrastructure. The controller does not need it:

\`\`\`csharp
[ApiController]
[Route("api/orders")]
public sealed class OrdersController(IOrderService orders) : ControllerBase
{
    [HttpGet("{id:int}")]
    public async Task<IActionResult> Get(int id)
    {
        var order = await orders.GetOrderAsync(id);
        return order is null ? NotFound() : Ok(order);
    }
}
\`\`\`

Compare it with the one at the top. It is the same endpoint, and the controller is left with its own job: read the route, call a service, pick the status code. It does not know a database exists.

Two things need saying plainly. First: for a single endpoint, this is more code and more files than the first version. The gain shows up with the second endpoint and the second consumer, not before. Second: because Api references Infrastructure, the compiler does not stop a controller from asking for a repository directly. That part of the rule really is a convention: controllers take service interfaces and nothing else.

**What I do not do, and why**

**I do not skip the service even when it is one line.** In the ERP there are service methods that only call the repository and return what it returns. I keep them. If the controller called the repository in those cases, every endpoint would have a different shape depending on its history, and the day a rule appears the call would have to move. On top of that, the Blazor app consumes services, not controllers: whatever does not go through the service, it does not have.

**I do not use a mediator with a handler per use case.** The first architecture document for one of these projects proposed it: a command, a handler and a validator for every operation. The code that exists today has one service per module. For the endpoint in this part that would be three files against one method. I am not saying it is never needed; I am saying what is in the code.

**I do not have a generic repository.** Each repository has methods named after what the module needs. A generic one saves typing at the start and later pushes queries up into the services, which is exactly where they should not be.

**I do not return entities from the controller.** It is the cheapest shortcut of all and the hardest to undo, because by the time it hurts there are clients that depend on that shape.

**I do not replace the projects with folders.** It is fewer project files and looks just as tidy, but the dependency rule turns into an intention.

**What is now in place**

- Six projects and a dependency direction the compiler checks.
- Domain with no references: entities, enums and repository interfaces.
- Contracts with what crosses HTTP and nothing more.
- Application with one service per module behind an interface.
- Infrastructure as the only project that knows the database.
- One registration method per layer and a Program that lists no classes.
- One endpoint that goes through every layer.

Adding the next module means repeating the same stops: entity and interface, contract, service, repository, two registration lines, controller. Being repetitive is the point: repetitive things are quick to build and quick to review.

This endpoint still returns a 404 with no body, validates nothing, and does not say what its errors look like. [Part 2](#blog/article/guia-dotnet-api-2-menos-codigo) puts errors, validation and the shape of responses in one place, so no controller has to deal with any of it.`,
  relatedIds: ['clean-architecture-los', 'dual-frontend-clean-architecture-dotnet-10'],
}
