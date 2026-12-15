import type { BlogPost } from '../../../types'

export const dapperStoredProceduresWhyHow: Omit<BlogPost, 'readingTime'> = {
  id: 'dapper-stored-procedures-why-how',
  slug: 'dapper-stored-procedures-en-lugar-de-ef-core',
  title: 'No uso Entity Framework. En 3 años de ERP, cero migraciones, cero N+1, cero sorpresas en producción',
  titleEn: 'I don\'t use Entity Framework. In 3 years of ERP development, zero migrations, zero N+1, zero production surprises',
  date: '2026-08-01',
  tags: ['Dapper', 'arquitectura', '.NET', 'performance', 'patrones'],
  category: 'arquitectura',
  featured: true,
  excerpt:
    'Cada vez que alguien dice "usa EF Core, es el estándar", me pregunto si su base de datos tiene 200 stored procedures legacy y un equipo de DBA. Te cuento por qué elegimos Dapper puro y cómo vivimos para contarlo.',
  excerptEn:
    'Every time someone says "use EF Core, it\'s the standard", I wonder if their database has 200 legacy stored procedures and a DBA team. Here\'s why we chose pure Dapper and lived to tell the tale.',
  content: `**El problema: 200 stored procedures no se migran a EF Core**

En nuestro ERP empresarial heredamos una base de datos con más de 200 stored procedures. Algunos con lógica compleja de varios resultsets, otros con parámetros de salida para códigos de estado, y varios con inserciones masivas mediante SqlBulkCopy. La base de datos no era un accesorio del código — era el activo principal, gestionado por un equipo de DBA que versionaba los SPs en control de fuentes independientemente del código C#.

El equipo de desarrollo propuso EF Core porque "es lo que usa todo el mundo". El problema: adoptar EF Core significaba elegir entre dos males: o code-first (ignorando 200 SPs existentes y pelearnos con los DBAs por cada migration), o database-first (generando un EDMX monstruoso que replicaba lo que ya teníamos en SQL).

**El approach equivocado**

Probamos database-first con EF Core. El modelo generado era enorme, las consultas que producía eran ineficientes para nuestros SPs existentes, y cada vez que un DBA modificaba un SP teníamos que regenerar el modelo. Además, varios SPs devolvían múltiples resultsets (ej: orden de trabajo + detalles + histórico), y mapear eso con EF Core requería hacks con \`SqlQuery\` raw que anulaban el propósito del ORM.

**La solución: Dapper puro con stored procedures**

Reemplazamos todo con Dapper, siguiendo un patrón consistente en cada repositorio. La pieza clave es la fábrica de conexiones:

\`\`\`csharp
public class SqlConnectionFactory : ISqlConnectionFactory
{
    private readonly string _connectionString;

    public SqlConnectionFactory(IConfiguration config)
    {
        DefaultTypeMap.MatchNamesWithUnderscores = true;
        _connectionString = config.GetConnectionString("DatabaseConnection");
    }

    public async Task<DbConnection> CreateConnectionAsync()
        => new SqlConnection(_connectionString);
}
\`\`\`

Cada repositorio sigue el mismo patrón: \`using var connection\`, stored procedure, Dapper mapea:

\`\`\`csharp
public async Task<ClienteDto> ObtenerPorIdAsync(int id)
{
    using var connection = await _connectionFactory.CreateConnectionAsync();
    return await connection.QueryFirstOrDefaultAsync<ClienteDto>(
        "sp_ObtenerCliente",
        new { Id = id },
        commandType: CommandType.StoredProcedure
    );
}
\`\`\`

Para consultas complejas con múltiples resultsets:

\`\`\`csharp
public async Task<OrdenDto> ObtenerOrdenConDetallesAsync(int ordenId)
{
    using var connection = await _connectionFactory.CreateConnectionAsync();
    using var multi = await connection.QueryMultipleAsync(
        "prod.GetOrdenCompleta",
        new { OrdenId = ordenId },
        commandType: CommandType.StoredProcedure
    );

    var orden = await multi.ReadFirstOrDefaultAsync<OrdenDto>();
    if (orden is null) return null;

    orden.Detalles = (await multi.ReadAsync<DetalleDto>()).ToList();
    return orden;
}
\`\`\`

Los parámetros de salida se manejan con DynamicParameters:

\`\`\`csharp
var parameters = new DynamicParameters();
parameters.Add("@Id", ordenId);
parameters.Add("@CodigoEstado", dbType: DbType.Int32,
    direction: ParameterDirection.Output);
await connection.ExecuteAsync("prod.MarcarEnviado", parameters,
    commandType: CommandType.StoredProcedure);
var estado = parameters.Get<int>("@CodigoEstado");
\`\`\`

Y el registro DI es mínimo:

\`\`\`csharp
services.AddSingleton<ISqlConnectionFactory, SqlConnectionFactory>();
services.AddScoped<IOrdenRepository, OrdenRepository>();
\`\`\`

**El impacto**

Cero migraciones en tres años. Cero N+1 queries. Cero sorpresas en producción donde el ORM generara SQL inesperado. Los DBAs pueden auditar cada llamada porque todo pasa por SPs con nombres predecibles. El overhead de Dapper es consistentemente inferior al milisegundo por operación. Las inserciones masivas (Formulario 220 DIAN) usan SqlBulkCopy y procesan miles de registros en segundos.

**Lecciones aprendidas**

Dapper no es una alternativa "menos capaz" a EF Core. Es la herramienta correcta cuando tu capa de datos está dominada por stored procedures y el rendimiento importa. EF Core brilla en aplicaciones code-first donde el ORM es dueño del esquema. En sistemas ERP donde la base de datos es un activo legacy gestionado por DBAs, forzar un ORM crea más fricción que valor. La clave está en preguntarse: ¿quién es dueño de la base de datos? Si es el equipo de desarrollo con code-first, EF Core. Si es un equipo de DBA con SPs versionados, Dapper.`,
  contentEn: `**The problem: 200 stored procedures don't migrate to EF Core**

In our enterprise ERP we inherited a database with over 200 stored procedures. Some with complex multi-resultset logic, others with output parameters for status codes, and several with bulk inserts using SqlBulkCopy. The database wasn't an accessory to the code — it was the primary asset, managed by a DBA team that versioned SPs in source control independently from the C# code.

The development team proposed EF Core because "that's what everyone uses." The problem: adopting EF Core meant choosing between two evils: either code-first (ignoring 200 existing SPs and fighting DBAs over every migration) or database-first (generating a monstrous EDMX that replicated what we already had in SQL).

**The wrong approach**

We tried database-first with EF Core. The generated model was enormous, the queries it produced were inefficient for our existing SPs, and every time a DBA modified an SP we had to regenerate the model. Plus, several SPs returned multiple resultsets (e.g., work order + details + history), and mapping that with EF Core required raw SqlQuery hacks that defeated the ORM's purpose.

**The solution: pure Dapper with stored procedures**

We replaced everything with Dapper, following a consistent pattern in every repository. The key piece is the connection factory:

\`\`\`csharp
public class SqlConnectionFactory : ISqlConnectionFactory
{
    private readonly string _connectionString;

    public SqlConnectionFactory(IConfiguration config)
    {
        DefaultTypeMap.MatchNamesWithUnderscores = true;
        _connectionString = config.GetConnectionString("DatabaseConnection");
    }

    public async Task<DbConnection> CreateConnectionAsync()
        => new SqlConnection(_connectionString);
}
\`\`\`

Every repository follows the same pattern: \`using var connection\`, stored procedure, Dapper maps:

\`\`\`csharp
public async Task<ClienteDto> ObtenerPorIdAsync(int id)
{
    using var connection = await _connectionFactory.CreateConnectionAsync();
    return await connection.QueryFirstOrDefaultAsync<ClienteDto>(
        "sp_ObtenerCliente",
        new { Id = id },
        commandType: CommandType.StoredProcedure
    );
}
\`\`\`

For complex queries with multiple resultsets:

\`\`\`csharp
public async Task<OrdenDto> ObtenerOrdenConDetallesAsync(int ordenId)
{
    using var connection = await _connectionFactory.CreateConnectionAsync();
    using var multi = await connection.QueryMultipleAsync(
        "prod.GetOrdenCompleta",
        new { OrdenId = ordenId },
        commandType: CommandType.StoredProcedure
    );

    var orden = await multi.ReadFirstOrDefaultAsync<OrdenDto>();
    if (orden is null) return null;

    orden.Detalles = (await multi.ReadAsync<DetalleDto>()).ToList();
    return orden;
}
\`\`\`

Output parameters are handled with DynamicParameters:

\`\`\`csharp
var parameters = new DynamicParameters();
parameters.Add("@Id", ordenId);
parameters.Add("@CodigoEstado", dbType: DbType.Int32,
    direction: ParameterDirection.Output);
await connection.ExecuteAsync("prod.MarcarEnviado", parameters,
    commandType: CommandType.StoredProcedure);
var estado = parameters.Get<int>("@CodigoEstado");
\`\`\`

And the DI registration is minimal:

\`\`\`csharp
services.AddSingleton<ISqlConnectionFactory, SqlConnectionFactory>();
services.AddScoped<IOrdenRepository, OrdenRepository>();
\`\`\`

**The impact**

Zero migrations in three years. Zero N+1 queries. Zero production surprises where the ORM generated unexpected SQL. DBAs can audit every call because everything goes through predictably named SPs. Dapper overhead is consistently sub-millisecond per operation. Bulk inserts (DIAN Form 220) use SqlBulkCopy and process thousands of records in seconds.

**Lessons learned**

Dapper isn't a "less capable" alternative to EF Core. It's the right tool when your data layer is dominated by stored procedures and performance matters. EF Core excels in code-first applications where the ORM owns the schema. In ERP systems where the database is a legacy asset managed by DBAs, forcing an ORM creates more friction than value. The key question is: who owns the database? If it's the dev team with code-first, use EF Core. If it's a DBA team with versioned SPs, use Dapper.`,
  relatedIds: ['clean-architecture-los'],
}
