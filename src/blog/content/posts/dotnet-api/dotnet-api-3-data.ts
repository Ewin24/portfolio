import type { BlogPost } from '../../../types'

export const dotnetApi3Data: Omit<BlogPost, 'readingTime'> = {
  id: 'dotnet-api-3-data',
  slug: 'guia-dotnet-api-3-datos',
  series: 'Building .NET APIs',
  seriesOrder: 3,
  title: 'API en .NET, parte 3: datos con Dapper, transacciones y consultas',
  titleEn: '.NET API, Part 3: Data With Dapper, Transactions and Queries',
  date: '2026-12-04',
  tags: ['.NET', 'C#', 'ASP.NET Core', 'Dapper', 'SQL Server', 'EF Core'],
  category: 'arquitectura',
  featured: false,
  excerpt:
    'Tercera parte de la guía: la capa de datos que hay detrás de la interfaz del repositorio. Una fábrica de conexiones, consultas con parámetros que devuelven tipos, una escritura de varios pasos que se guarda completa o no se guarda, y el SQL en sitios donde se puede leer. Uso Dapper en el ERP en el que trabajo y EF Core en mi propio producto, y digo en qué punto cambio de una a otra y qué no he construido.',
  excerptEn:
    'Part three of the guide: the data layer behind the repository interface. A connection factory, parameterized queries that return types, a multi-step write that is saved whole or not at all, and SQL kept where it can be read. I use Dapper in the ERP I work on and EF Core in my own product, and I say where I switch from one to the other and what I have not built.',
  content: `Al terminar esta parte vas a tener la capa de datos que hay detrás de \`IOrderRepository\`: un solo lugar donde se crean las conexiones, consultas con parámetros que devuelven tipos, una escritura de varios pasos que se guarda completa o no se guarda, y el SQL en sitios donde alguien lo puede leer y revisar. Viene después de [la parte 2](#blog/article/guia-dotnet-api-2-menos-codigo), donde los errores, la validación y las respuestas quedaron en un solo lugar.

Antes de empezar, una aclaración. El título dice Dapper, y Dapper es lo que uso en el ERP en el que trabajo. En mi propio producto uso EF Core. Esta parte enseña la capa de datos con Dapper y marca el punto exacto donde cambio de herramienta y por qué. En los dos proyectos el servicio habla con la interfaz de un repositorio y no sabe qué hay detrás, y por eso el resto de la guía no cambia según la herramienta.

**El código que se suele escribir**

Este método vive en un servicio y funciona:

\`\`\`csharp
public async Task<List<OrderDto>> GetByCustomer(string customerId)
{
    using var conn = new SqlConnection(_config.GetConnectionString("Orders"));
    await conn.OpenAsync();
    var cmd = new SqlCommand(
        "SELECT Id, Total, Status FROM Orders WHERE CustomerId = " + customerId, conn);
    var orders = new List<OrderDto>();
    using var reader = await cmd.ExecuteReaderAsync();
    while (await reader.ReadAsync())
        orders.Add(new OrderDto(reader.GetInt32(0), reader.GetDecimal(1), reader.GetString(2)));
    return orders;
}
\`\`\`

Tiene cuatro problemas. El servicio conoce la configuración y el driver, así que cada clase que necesite datos va a repetir esas dos líneas. El valor se concatena dentro del SQL, y eso es una puerta abierta a la inyección. Las columnas se leen por posición: si alguien cambia el orden del SELECT, el código compila igual y falla al ejecutarse. Y el SQL queda repartido por los servicios, de modo que nadie puede responder rápido qué consultas se hacen sobre una tabla.

Hay un quinto problema que llega después. Cuando una operación necesita dos escrituras, cada método abre su propia conexión y no hay nada que las una. Si la segunda falla, la primera ya quedó guardada.

**Paso 1: las conexiones se crean en un solo lugar**

La primera decisión es que nadie, salvo una clase, sepa de dónde sale una conexión.

\`\`\`csharp
public interface IConnectionFactory
{
    IDbConnection Create(string name = Databases.Orders);
}

public sealed class SqlServerConnectionFactory(IConfiguration config) : IConnectionFactory
{
    public IDbConnection Create(string name = Databases.Orders) =>
        new SqlConnection(config.GetConnectionString(name)
            ?? throw new InvalidOperationException($"Connection string '{name}' not found."));
}

services.AddSingleton<IConnectionFactory, SqlServerConnectionFactory>();
services.AddScoped<IOrderRepository, OrderRepository>();
\`\`\`

La fábrica crea conexiones y no guarda ninguna. Por eso se registra una sola vez para toda la aplicación, mientras que los repositorios se crean por petición. La interfaz devuelve \`IDbConnection\`, así que los repositorios no nombran el driver.

El nombre de la base de datos es una constante. En el ERP la API habla con más de una base de datos, y un repositorio que necesita la segunda pide la conexión por su nombre en vez de repetir un texto. Si ese nombre no está configurado, la fábrica falla con un mensaje que dice cuál falta.

Así se cumple la tercera meta de la guía, poder crecer: una base de datos nueva es una constante y una entrada de configuración, y ningún repositorio existente se toca.

**Paso 2: una consulta es un método**

Cada método del repositorio tiene la misma forma: pide una conexión, declara el SQL, pasa los parámetros y dice a qué tipo quiere las filas.

\`\`\`csharp
public async Task<IReadOnlyList<OrderSummary>> ListByCustomerAsync(int customerId, string? status)
{
    const string sql = @"
        SELECT Id, PlacedAt, Status, Total AS Amount
        FROM Orders
        WHERE CustomerId = @customerId
          AND (@status IS NULL OR Status = @status)
        ORDER BY PlacedAt DESC";

    using var connection = _connections.Create();
    var rows = await connection.QueryAsync<OrderSummary>(sql, new { customerId, status });
    return rows.ToList();
}
\`\`\`

Dapper abre la conexión si está cerrada y la cierra al terminar, de modo que en las lecturas no escribo ninguna llamada para abrirla.

Los valores viajan como parámetros y nunca dentro del texto. El filtro opcional también está resuelto en el SQL: la condición con \`IS NULL\` hace que la misma consulta sirva con filtro y sin él, y así no tengo que armar el texto por pedazos según lo que llegue.

El mapeo es por nombre. Si la columna se llama igual que la propiedad, no hay nada que escribir. Si no, el alias va en el SQL, como \`Total AS Amount\`. No hay archivo de mapeo ni atributos, y los tipos que reciben las filas son clases simples de \`Orders.Domain\`. Aquí está la primera meta, menos código: el método completo son esas líneas.

Como todos los métodos tienen esta forma, escribir el siguiente es copiarla y cambiar el SQL. Esa es la segunda meta, construir fácil.

**Paso 3: un pedido con sus líneas en un solo viaje**

Un pedido se lee casi siempre con sus líneas. La forma lenta es traer el pedido y luego hacer otra consulta para las líneas, y la muy lenta es hacerlo dentro de un ciclo, pedido por pedido. En el ERP esto lo resuelve un procedimiento almacenado que devuelve dos conjuntos de resultados, y el repositorio los lee en orden:

\`\`\`csharp
public async Task<Order?> GetWithLinesAsync(int orderId)
{
    using var connection = _connections.Create();
    using var results = await connection.QueryMultipleAsync(
        "Order_GetWithLines", new { orderId },
        commandType: CommandType.StoredProcedure);

    var order = await results.ReadFirstOrDefaultAsync<Order>();
    if (order is null) return null;

    order.Lines = (await results.ReadAsync<OrderLine>()).ToList();
    return order;
}
\`\`\`

Es una sola ida a la base de datos. El orden de lectura tiene que coincidir con el orden en que el procedimiento devuelve los resultados.

Las demás formas, como los parámetros de salida, están en [el artículo donde cuento por qué el ERP usa Dapper con procedimientos almacenados](#blog/article/dapper-stored-procedures-en-lugar-de-ef-core). Ese artículo se titula "No uso Entity Framework", y el título habla del ERP: en mi producto sí lo uso, como verás en el paso 6.

**Paso 4: el SQL vive en dos sitios**

El SQL está en un procedimiento almacenado de la base de datos o en un texto dentro del método del repositorio que lo usa. No hay un tercer lugar.

En el ERP casi todas las llamadas son a procedimientos. La base de datos existía antes que la API y tiene sus propios procedimientos, así que la API los llama por nombre. El SQL escrito en el repositorio queda para lecturas pequeñas sobre una tabla: un resumen agrupado o una comprobación de existencia, por ejemplo.

Lo que no hay es SQL en un servicio, en un controlador o armado entre varios métodos. La ventaja es para quien revisa. Para saber qué hace un módulo con los datos se abre una carpeta, y buscar el nombre de una tabla lleva a un repositorio o a un procedimiento.

En mi producto, con EF Core, la mayoría de las consultas son LINQ, pero el esquema sigue siendo SQL escrito a mano: un script completo y una carpeta de scripts de actualización dentro del repositorio, sin migraciones generadas. Ese SQL también se lee en una revisión.

**Paso 5: varios pasos, una transacción, un método**

Con una conexión por método, una transacción no puede pasar de un método del repositorio a otro. De ahí sale la regla que sigo con Dapper: una escritura de varios pasos es un solo método del repositorio, con el nombre de lo que hace.

\`\`\`csharp
public async Task ReplaceLinesAsync(int orderId, IReadOnlyList<OrderLine> lines)
{
    using var connection = _connections.Create();
    connection.Open();
    using var tx = connection.BeginTransaction();
    try
    {
        await connection.ExecuteAsync(ClearLines, new { orderId }, transaction: tx);
        foreach (var line in lines)
            await connection.ExecuteAsync(AddLine,
                new { orderId, line.ProductId, line.Quantity, line.UnitPrice }, transaction: tx);
        tx.Commit();
    }
    catch { tx.Rollback(); throw; }
}
\`\`\`

\`ClearLines\` y \`AddLine\` son dos textos SQL declarados en el mismo repositorio.

Este es el único caso en que abro la conexión a mano, porque una transacción solo se puede iniciar sobre una conexión abierta.

Cada llamada recibe la transacción. Si se me olvida en una, el driver de SQL Server se niega a ejecutar un comando sin transacción sobre una conexión que tiene una pendiente. El descuido aparece la primera vez que corre el método.

El \`catch\` deshace y vuelve a lanzar. El repositorio no traduce el error ni devuelve un valor falso: la excepción sigue subiendo hasta el manejador de la parte 2, que es quien decide la respuesta.

Cuando todos los pasos son cosa de la base de datos, como procesar lo que se acaba de cargar en una tabla temporal de trabajo, en el ERP lo hace un procedimiento que ejecuta todo y devuelve el conteo y el mensaje de error por parámetros de salida. El repositorio hace una llamada.

**Paso 6: cuando la transacción tiene que cruzar repositorios**

Aquí cambio de herramienta. En el ERP no he necesitado una transacción que cubra dos repositorios: revisé el código y cada escritura de varios pasos es un método o un procedimiento. Por eso no tengo código propio con Dapper para mostrar en este caso. Lo habitual es un objeto compartido que lleva la conexión y la transacción. No lo he construido, así que no lo presento como práctica mía.

En mi producto sí lo necesito. En el ejemplo, confirmar un pedido es cambiar su estado y reservar el inventario, y lo segundo pertenece a otro repositorio. Ahí uso EF Core, y todos los repositorios de una petición reciben el mismo contexto. Una transacción abierta sobre ese contexto cubre lo que escriba cualquiera de ellos.

\`\`\`csharp
public async Task<T> ExecuteInTransactionAsync<T>(Func<Task<T>> work)
{
    if (_context.Database.CurrentTransaction != null)
        return await work(); // already inside one: join it

    await using var tx = await _context.Database.BeginTransactionAsync();
    var result = await work();
    await tx.CommitAsync();
    return result; // if work threw, disposing the transaction rolls it back
}
\`\`\`

Si ya hay una transacción en curso, el método se une a ella. No tiene \`catch\`: si el trabajo lanza una excepción, la transacción se descarta sin confirmar y todo se deshace. El método real tiene una línea más para el proveedor en memoria de las pruebas, que no tiene transacciones. De eso trata la parte 4, y lo conté en [Las pruebas InMemory mienten sobre las transacciones](#blog/article/pruebas-inmemory-mienten-sobre-transacciones).

El servicio lo usa así:

\`\`\`csharp
public Task<bool> ConfirmAsync(int orderId, int userId) =>
    _orders.ExecuteInTransactionAsync(async () =>
    {
        // the claim: of two confirmations arriving together, only one updates a row
        if (!await _orders.TryConfirmAsync(orderId, userId, DateTime.UtcNow))
            return false;

        await _stock.ReserveForOrderAsync(orderId); // a throw here undoes the claim too
        return true;
    });
\`\`\`

\`TryConfirmAsync\` no lee el pedido para ver si está en borrador y luego lo actualiza. Entre esa lectura y esa escritura puede entrar otra petición. Es una sola sentencia con la condición dentro. En mi producto la escribo a través de EF Core, y lo que llega al servidor es esto:

\`\`\`sql
UPDATE Orders
SET Status = 'Confirmed', ConfirmedAt = @at, ConfirmedBy = @userId
WHERE Id = @orderId AND Status = 'Draft';
\`\`\`

Si la sentencia afecta una fila, esta petición ganó. Si afecta cero, otra persona ya decidió el pedido, el servicio devuelve falso y la respuesta de conflicto la arma lo que quedó montado en la parte 2. La hora llega como parámetro, decidida una vez en la aplicación. No mezclo el reloj de la aplicación con una función de fecha de la base de datos, por lo que medí en [GETDATE() contra SYSDATETIME()](#blog/article/getdate-vs-sysdatetime-reloj-que-retrocede).

Esta solución tiene un costo que acepto y que conviene decir. El método de la transacción vive en la interfaz de un repositorio, y hay servicios de otros módulos que piden ese repositorio solo para abrirla. Funciona porque todos comparten el contexto, pero esa dependencia dice algo que no es cierto sobre lo que el servicio necesita.

**Cuándo uso cada una**

Uso Dapper en el ERP porque la base de datos ya existía, tiene sus propios procedimientos y hay más de una. Uso EF Core en mi producto porque el esquema empezó conmigo, porque muchas consultas tienen filtros opcionales que se componen en código y porque cada guardado escribe también una fila de historial de cambios desde un único lugar.

En cada proyecto hay una sola herramienta. El ERP no tiene referencia a EF Core y mi producto no tiene referencia a Dapper. La única excepción en mi producto es una sentencia en SQL directo, enviada por la conexión del propio contexto y unida a la transacción en curso, porque necesito actualizar un contador y recibir el valor nuevo en la misma sentencia.

**Lo que no hago**

No escribo un repositorio genérico. Ninguno de los dos proyectos tiene uno. Un repositorio genérico ofrece "traer todo" y "actualizar" para cualquier tabla, y las consultas que el módulo de verdad necesita terminan armadas en el servicio.

No pongo SQL ni conexiones fuera de la capa de infraestructura. En los dos proyectos la capa de aplicación solo referencia al dominio, y la API toca el acceso a datos únicamente para registrarlo al arrancar.

No guardo la conexión en un campo del repositorio para reutilizarla entre métodos. Cada método pide la suya y la suelta. El driver mantiene un grupo de conexiones físicas, de modo que pedir una por método no significa abrir una nueva contra el servidor cada vez.

No abro la transacción en el controlador ni en un filtro que envuelva toda la petición. Empieza donde se sabe que los pasos van juntos: en el método del repositorio o en el servicio.

**Lo que queda montado**

- Una fábrica de conexiones registrada una vez, con las bases de datos nombradas por constantes.
- Repositorios donde cada método es una conexión, un SQL a la vista, parámetros y un tipo.
- Lecturas con hijos en una sola ida a la base de datos.
- El SQL solo en procedimientos o en el repositorio, y el esquema en scripts dentro del repositorio de código.
- Escrituras de varios pasos en un método con su transacción y, cuando cruzan repositorios, dentro de una transacción sobre el contexto compartido.
- Cambios de estado con una sentencia condicional, sin leer antes de escribir.

Nada de esto está probado hasta que corre contra un motor de base de datos real. [La parte 4](#blog/article/guia-dotnet-api-4-pruebas) trata de eso: pruebas que fallan cuando la transacción o la sentencia condicional dejan de hacer lo que dicen.`,
  contentEn: `By the end of this part you will have the data layer that sits behind \`IOrderRepository\`: one place where connections are created, parameterized queries that return types, a multi-step write that is saved whole or not at all, and SQL kept where someone can read and review it. It follows [part 2](#blog/article/guia-dotnet-api-2-menos-codigo), where errors, validation and responses ended up in one place.

One clarification before starting. The title says Dapper, and Dapper is what I use in the ERP I work on. In my own product I use EF Core. This part teaches the data layer with Dapper and marks the exact point where I switch tools and why. In both projects the service talks to a repository interface and does not know what is behind it, which is why the rest of the guide does not change with the tool.

**The code people usually write**

This method lives in a service and it works:

\`\`\`csharp
public async Task<List<OrderDto>> GetByCustomer(string customerId)
{
    using var conn = new SqlConnection(_config.GetConnectionString("Orders"));
    await conn.OpenAsync();
    var cmd = new SqlCommand(
        "SELECT Id, Total, Status FROM Orders WHERE CustomerId = " + customerId, conn);
    var orders = new List<OrderDto>();
    using var reader = await cmd.ExecuteReaderAsync();
    while (await reader.ReadAsync())
        orders.Add(new OrderDto(reader.GetInt32(0), reader.GetDecimal(1), reader.GetString(2)));
    return orders;
}
\`\`\`

It has four problems. The service knows about configuration and the driver, so every class that needs data will repeat those two lines. The value is concatenated into the SQL, which is an open door to injection. Columns are read by position: if someone reorders the SELECT, the code still compiles and fails when it runs. And the SQL ends up scattered across services, so nobody can quickly answer which queries hit a given table.

A fifth problem arrives later. When an operation needs two writes, each method opens its own connection and nothing ties them together. If the second one fails, the first is already saved.

**Step 1: connections are created in one place**

The first decision is that nobody except one class knows where a connection comes from.

\`\`\`csharp
public interface IConnectionFactory
{
    IDbConnection Create(string name = Databases.Orders);
}

public sealed class SqlServerConnectionFactory(IConfiguration config) : IConnectionFactory
{
    public IDbConnection Create(string name = Databases.Orders) =>
        new SqlConnection(config.GetConnectionString(name)
            ?? throw new InvalidOperationException($"Connection string '{name}' not found."));
}

services.AddSingleton<IConnectionFactory, SqlServerConnectionFactory>();
services.AddScoped<IOrderRepository, OrderRepository>();
\`\`\`

The factory creates connections and keeps none. That is why it is registered once for the whole application, while repositories are created per request. The interface returns \`IDbConnection\`, so repositories never name the driver.

The database name is a constant. In the ERP the API talks to more than one database, and a repository that needs the second one asks for the connection by name instead of repeating a string. If that name is not configured, the factory fails with a message saying which one is missing.

This covers the guide's third aim, being able to grow: a new database is one constant and one configuration entry, and no existing repository is touched.

**Step 2: a query is a method**

Every repository method has the same shape: it asks for a connection, declares the SQL, passes the parameters and says which type it wants the rows as.

\`\`\`csharp
public async Task<IReadOnlyList<OrderSummary>> ListByCustomerAsync(int customerId, string? status)
{
    const string sql = @"
        SELECT Id, PlacedAt, Status, Total AS Amount
        FROM Orders
        WHERE CustomerId = @customerId
          AND (@status IS NULL OR Status = @status)
        ORDER BY PlacedAt DESC";

    using var connection = _connections.Create();
    var rows = await connection.QueryAsync<OrderSummary>(sql, new { customerId, status });
    return rows.ToList();
}
\`\`\`

Dapper opens the connection if it is closed and closes it when it is done, so reads contain no call to open it.

Values travel as parameters and never inside the text. The optional filter is also solved in the SQL: the \`IS NULL\` condition lets the same query work with and without the filter, so I do not have to assemble the text piece by piece depending on what arrives.

Mapping is by name. If the column is called the same as the property, there is nothing to write. If it is not, the alias goes in the SQL, like \`Total AS Amount\`. There is no mapping file and there are no attributes, and the types that receive the rows are plain classes in \`Orders.Domain\`. This is the first aim, less code: those lines are the whole method.

Since every method has this shape, writing the next one means copying it and changing the SQL. That is the second aim, easy to build.

**Step 3: an order with its lines in one trip**

An order is almost always read together with its lines. The slow way is to fetch the order and then run another query for the lines, and the very slow way is to do that inside a loop, order by order. In the ERP this is solved by a stored procedure that returns two result sets, and the repository reads them in order:

\`\`\`csharp
public async Task<Order?> GetWithLinesAsync(int orderId)
{
    using var connection = _connections.Create();
    using var results = await connection.QueryMultipleAsync(
        "Order_GetWithLines", new { orderId },
        commandType: CommandType.StoredProcedure);

    var order = await results.ReadFirstOrDefaultAsync<Order>();
    if (order is null) return null;

    order.Lines = (await results.ReadAsync<OrderLine>()).ToList();
    return order;
}
\`\`\`

It is a single trip to the database. The reading order has to match the order in which the procedure returns its results.

The other shapes, such as output parameters, are in [the post where I explain why the ERP uses Dapper with stored procedures](#blog/article/dapper-stored-procedures-en-lugar-de-ef-core). That post is titled "I don't use Entity Framework", and the title is about the ERP: in my own product I do use it, as step 6 shows.

**Step 4: SQL lives in two places**

SQL is either in a stored procedure in the database or in a string inside the repository method that uses it. There is no third place.

In the ERP almost every call goes to a procedure. The database existed before the API and has its own procedures, so the API calls them by name. SQL written in the repository is left for small reads over one table: a grouped summary or an existence check, for example.

What you will not find is SQL in a service, in a controller, or assembled across several methods. The benefit goes to whoever reviews. To know what a module does with data you open one folder, and searching for a table name leads to a repository or to a procedure.

In my product, with EF Core, most queries are LINQ, but the schema is still hand-written SQL: one full script and a folder of update scripts inside the repository, with no generated migrations. That SQL gets read in a review too.

**Step 5: several steps, one transaction, one method**

With one connection per method, a transaction cannot pass from one repository method to another. That gives the rule I follow with Dapper: a multi-step write is a single repository method, named after what it does.

\`\`\`csharp
public async Task ReplaceLinesAsync(int orderId, IReadOnlyList<OrderLine> lines)
{
    using var connection = _connections.Create();
    connection.Open();
    using var tx = connection.BeginTransaction();
    try
    {
        await connection.ExecuteAsync(ClearLines, new { orderId }, transaction: tx);
        foreach (var line in lines)
            await connection.ExecuteAsync(AddLine,
                new { orderId, line.ProductId, line.Quantity, line.UnitPrice }, transaction: tx);
        tx.Commit();
    }
    catch { tx.Rollback(); throw; }
}
\`\`\`

\`ClearLines\` and \`AddLine\` are two SQL strings declared in the same repository.

This is the only case where I open the connection by hand, because a transaction can only be started on an open connection.

Every call receives the transaction. If I forget it on one, the SQL Server driver refuses to run a command without a transaction on a connection that has one pending. The slip shows up the first time the method runs.

The \`catch\` rolls back and rethrows. The repository does not translate the error or return a false value: the exception keeps going up to the handler from part 2, which is the one that decides the response.

When every step belongs to the database, such as processing what was just loaded into a staging table, in the ERP a procedure runs all of it and returns the count and the error message through output parameters. The repository makes one call.

**Step 6: when the transaction has to cross repositories**

This is where I switch tools. In the ERP I have not needed a transaction that covers two repositories: I went through the code and every multi-step write is one method or one procedure. So I have no Dapper code of my own to show for this case. The usual answer is a shared object that carries the connection and the transaction. I have not built it, so I do not present it as my practice.

In my own product I do need it. In the example, confirming an order means changing its status and reserving stock, and the second belongs to another repository. There I use EF Core, and every repository in a request receives the same context. A transaction opened on that context covers whatever any of them writes.

\`\`\`csharp
public async Task<T> ExecuteInTransactionAsync<T>(Func<Task<T>> work)
{
    if (_context.Database.CurrentTransaction != null)
        return await work(); // already inside one: join it

    await using var tx = await _context.Database.BeginTransactionAsync();
    var result = await work();
    await tx.CommitAsync();
    return result; // if work threw, disposing the transaction rolls it back
}
\`\`\`

If a transaction is already running, the method joins it. It has no \`catch\`: if the work throws, the transaction is disposed without a commit and everything is undone. The real method has one more line for the in-memory test provider, which has no transactions. Part 4 is about that, and I wrote it up in [InMemory Tests Lie About Transactions](#blog/article/pruebas-inmemory-mienten-sobre-transacciones).

The service uses it like this:

\`\`\`csharp
public Task<bool> ConfirmAsync(int orderId, int userId) =>
    _orders.ExecuteInTransactionAsync(async () =>
    {
        // the claim: of two confirmations arriving together, only one updates a row
        if (!await _orders.TryConfirmAsync(orderId, userId, DateTime.UtcNow))
            return false;

        await _stock.ReserveForOrderAsync(orderId); // a throw here undoes the claim too
        return true;
    });
\`\`\`

\`TryConfirmAsync\` does not read the order to see whether it is a draft and then update it. Another request can get in between that read and that write. It is a single statement with the condition inside. In my product I write it through EF Core, and what reaches the server is this:

\`\`\`sql
UPDATE Orders
SET Status = 'Confirmed', ConfirmedAt = @at, ConfirmedBy = @userId
WHERE Id = @orderId AND Status = 'Draft';
\`\`\`

If the statement affects one row, this request won. If it affects zero, someone else already decided the order, the service returns false, and the conflict response is built by what part 2 put in place. The time arrives as a parameter, decided once in the application. I do not mix the application clock with a database date function, because of what I measured in [GETDATE() vs SYSDATETIME()](#blog/article/getdate-vs-sysdatetime-reloj-que-retrocede).

This solution has a cost that I accept and that is worth stating. The transaction method lives on one repository's interface, and services from other modules ask for that repository only to open it. It works because they all share the context, but that dependency says something untrue about what the service needs.

**When I use each one**

I use Dapper in the ERP because the database already existed, has its own procedures, and there is more than one. I use EF Core in my product because the schema started with me, because many queries have optional filters that are composed in code, and because every save also writes a change-history row from a single place.

Each project has one tool. The ERP has no reference to EF Core and my product has no reference to Dapper. The one exception in my product is a statement in plain SQL, sent through the context's own connection and joined to the running transaction, because I need to update a counter and get the new value back in the same statement.

**What I do not do**

I do not write a generic repository. Neither project has one. A generic repository offers "get all" and "update" for any table, and the queries the module really needs end up assembled in the service.

I do not put SQL or connections outside the infrastructure layer. In both projects the application layer references only the domain, and the API touches data access only to register it at startup.

I do not keep the connection in a repository field to reuse it across methods. Each method asks for its own and lets it go. The driver keeps a pool of physical connections, so asking for one per method does not mean opening a new one against the server every time.

I do not open the transaction in the controller or in a filter that wraps the whole request. It starts where it is known that the steps go together: in the repository method or in the service.

**What is now in place**

- A connection factory registered once, with databases named by constants.
- Repositories where every method is one connection, SQL in plain sight, parameters and a type.
- Reads with children in a single trip to the database.
- SQL only in procedures or in the repository, and the schema in scripts inside the code repository.
- Multi-step writes in one method with its transaction and, when they cross repositories, inside a transaction on the shared context.
- State changes with one conditional statement, with no read before the write.

None of this is proven until it runs against a real database engine. [Part 4](#blog/article/guia-dotnet-api-4-pruebas) is about that: tests that fail when the transaction or the conditional statement stops doing what it says.`,
  relatedIds: ['dapper-stored-procedures-why-how', 'inmemory-tests-lie-about-transactions', 'getdate-vs-sysdatetime'],
}
