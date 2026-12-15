import type { BlogPost } from '../../../types'

export const blazor4Auth: Omit<BlogPost, 'readingTime'> = {
  id: 'blazor-4-auth',
  slug: 'guia-blazor-4-autenticacion',
  title: 'Blazor, parte 4: autenticación en Blazor Server frente a la API',
  titleEn: 'Blazor, Part 4: Authentication in Blazor Server Versus the API',
  date: '2026-12-04',
  tags: ['.NET', 'blazor', 'Blazor Server', 'autenticación', 'AuthenticationStateProvider'],
  category: 'arquitectura',
  featured: false,
  series: 'Building with Blazor',
  seriesOrder: 4,
  excerpt:
    'Una API sin estado autentica cada petición con un token; una aplicación Blazor Server autentica un circuito que el servidor ya recuerda. En esta parte armo el inicio de sesión de la web sobre el mismo servicio de aplicación que usa la API: un AuthenticationStateProvider con alcance por circuito, permisos convertidos en claims de rol, páginas protegidas desde el enrutador y un cierre de sesión, sin guardar un token en el navegador.',
  excerptEn:
    'A stateless API authenticates every request with a token; a Blazor Server app authenticates a circuit the server already remembers. In this part I build the web sign-in on the same application service the API uses: a circuit-scoped AuthenticationStateProvider, permissions turned into role claims, pages protected from the router and a sign-out, without storing a token in the browser.',
  content: `Al terminar esta parte, Orders.Web tiene inicio de sesión, un usuario con permisos que cualquier componente puede consultar, páginas que no se muestran a quien no le corresponden y un cierre de sesión. Todo eso con una clase corta y sin guardar un token en el navegador. La [parte 3](#blog/article/guia-blazor-3-estado-pestanas) dejó las pestañas y el estado que vive por circuito; aquí uso esa misma idea para la sesión.

El tema merece una parte entera porque es donde más se nota que una API y una aplicación Blazor Server son cosas distintas, aunque compartan la capa de aplicación desde la parte 1. La API no recuerda a nadie. Blazor Server recuerda a cada usuario mientras tenga la aplicación abierta.

**El problema: tratar a Blazor Server como un cliente de la API**

Quien viene de escribir una SPA trae un reflejo: el inicio de sesión es un POST a la API, la respuesta trae un token, el token se guarda en el navegador y se adjunta a cada llamada. En una SPA eso es correcto, porque el código corre en el navegador y la API es la única puerta al servidor. Trasladado a Blazor Server, el reflejo produce algo así:

\`\`\`csharp
// SignIn.razor.cs, the version I do not write
var response = await Http.PostAsJsonAsync("api/account/sign-in", form);
var body = await response.Content.ReadFromJsonAsync<LoginResult>();

await Storage.SetAsync("token", body!.Token);
Http.DefaultRequestHeaders.Authorization =
    new AuthenticationHeaderValue("Bearer", body.Token);

var jwt = new JwtSecurityTokenHandler().ReadJwtToken(body.Token);
var identity = new ClaimsIdentity(jwt.Claims, "jwt");
Session.SignIn(new ClaimsPrincipal(identity));
\`\`\`

Funciona, y cada línea sobra. El código de un componente de Blazor Server no corre en el navegador: corre en el servidor, en el mismo proceso que ya tiene registrada la capa de aplicación. Esa versión hace que el servidor se llame a sí mismo por HTTP para ejecutar un servicio que podía inyectar, serializa y deserializa un resultado que podía recibir como objeto, guarda en el navegador un token que solo va a leer el servidor y abre el token para sacar los datos que el servicio le habría entregado directamente.

**Paso 1: entender por qué son dos mecanismos**

La diferencia sale de cuánto vive cada cosa.

\`\`\`
Orders.Api (stateless)                  Orders.Web (one circuit per user)
  request ──> token in the header         sign-in page ──> IAccountService
  middleware validates it                 OrdersSession.SignIn(result)
  HttpContext.User, this request only     ClaimsPrincipal kept in memory
  next request: prove it again            every component reads the same one

                  both call Orders.Application
\`\`\`

En Orders.Api cada petición llega sola. No hay memoria de la anterior, así que la petición tiene que traer consigo la prueba de quién la envía: el token en el encabezado. El middleware lo valida, deja el usuario en HttpContext.User, el controlador responde y todo se desecha. Por eso en la API el servicio que responde quién es el usuario actual se implementa leyendo el contexto HTTP: es el único lugar donde ese dato existe, y existe solo durante esa petición. De ese lado ya escribí sobre [el atributo de autorización que ninguna prueba unitaria puede ver](#blog/article/atributo-autorizacion-invisible-prueba-unitaria).

En Orders.Web hay una conexión que se queda abierta. Cuando el usuario abre la aplicación se crea un circuito, y con él un contenedor de servicios propio: todo lo registrado con alcance vive lo que viva el circuito. Es la regla de la parte 3, donde el servicio de pestañas era uno por usuario sin que yo hiciera nada especial. Si el servidor ya guarda un objeto por usuario durante toda la visita, ahí cabe el usuario mismo. El navegador no tiene que demostrar quién es en cada clic, porque los clics llegan por una conexión que el servidor ya sabe de quién es.

De ahí sale la decisión que ordena el resto: la API autentica peticiones y la web autentica circuitos. Lo que comparten es lo que hay detrás. El mismo servicio de la capa de aplicación comprueba las credenciales y devuelve la misma lista de permisos.

**Paso 2: registrar la autenticación de la web**

El registro son pocas líneas, y cada una tiene un motivo:

\`\`\`csharp
// Orders.Web/Program.cs
builder.Services.AddAuthentication("Cookies")
    .AddCookie("Cookies", options => options.LoginPath = "/signin");

builder.Services.AddCascadingAuthenticationState();
builder.Services.AddScoped<OrdersSession>();
builder.Services.AddScoped<AuthenticationStateProvider>(
    sp => sp.GetRequiredService<OrdersSession>());
builder.Services.AddAuthorizationCore();

builder.Services.AddOrdersApplication();
builder.Services.AddOrdersInfrastructure(builder.Configuration);
\`\`\`

El esquema de cookies con su ruta de inicio de sesión está para el pipeline HTTP: necesita un esquema por defecto para saber a dónde mandar una petición que llega a una página protegida sin identidad.

AddCascadingAuthenticationState publica el estado de autenticación como valor en cascada, de modo que cualquier componente lo recibe sin que cada layout tenga que envolver su contenido.

OrdersSession aparece dos veces a propósito. La primera lo registra como él mismo; la segunda lo registra como AuthenticationStateProvider y devuelve la instancia de la primera. El framework pide el tipo base. Mis páginas piden el tipo concreto, porque necesitan sus métodos de entrada y salida. Las dos peticiones tienen que recibir el mismo objeto, o el inicio de sesión escribiría en uno y el framework leería el otro.

El alcance también es deliberado. Con AddScoped hay una sesión por circuito, es decir, una por usuario conectado. Un singleton sería una sola para todo el proceso.

AddAuthorizationCore es el motor que evalúa los atributos de autorización y AuthorizeView dentro de los componentes. Y las dos últimas líneas son las de la parte 1: la web registra la misma capa de aplicación y la misma infraestructura que la API. Ahí viene IAccountService.

**Paso 3: el proveedor de estado es la sesión**

\`\`\`csharp
public sealed class OrdersSession : AuthenticationStateProvider
{
    static readonly AuthenticationState Nobody = new(new ClaimsPrincipal(new ClaimsIdentity()));
    AuthenticationState _current = Nobody;
    public AccountDto? Account { get; private set; }
    public void SignIn(LoginResult result)
    {
        Account = result.Account;
        var claims = result.Permissions.Select(p => new Claim(ClaimTypes.Role, p))
            .Prepend(new Claim(ClaimTypes.Name, result.Account.FullName));
        _current = new(new ClaimsPrincipal(new ClaimsIdentity(claims, "Orders")));
        NotifyAuthenticationStateChanged(Task.FromResult(_current));
    }
    public override Task<AuthenticationState> GetAuthenticationStateAsync() => Task.FromResult(_current);
}
\`\`\`

AuthenticationStateProvider es la clase que Blazor consulta cada vez que necesita saber quién está usando la aplicación. Tiene un método que implementar, que devuelve el estado actual, y uno que llamar, que avisa de que cambió. Mi implementación guarda el estado en un campo. Arranca en Nobody, un usuario sin identidad, que es lo que el framework entiende por no autenticado.

SignIn recibe el resultado del inicio de sesión tal como lo entrega la capa de aplicación y hace tres cosas. Guarda la cuenta, para que las páginas lean el nombre de usuario o los datos del perfil sin buscar entre claims. Construye el ClaimsPrincipal: el nombre para mostrar va como claim de nombre y cada permiso va como un claim de rol. Y notifica, que es lo que hace que todo componente que dependa del usuario se vuelva a dibujar.

Convertir permisos en roles es la decisión que más código ahorra en esta parte. La lista de permisos ya viene calculada por el servicio; si cada uno entra como claim de rol, todo lo que el framework trae para roles funciona sin escribir políticas ni manejadores. El permiso orders.confirm significa lo mismo en la web que en la API porque sale de la misma lista.

La cadena "Orders" del constructor de la identidad no es decorativa. Una ClaimsIdentity sin tipo de autenticación cuenta como no autenticada, por más claims que tenga.

Y lo que no hay: ningún token. El resultado trae uno, porque la API se lo entrega a sus clientes, pero en la web nadie va a presentarlo ante nadie. El servicio corrió en este mismo proceso y devolvió objetos, así que se usan los objetos.

**Paso 4: la página de inicio de sesión llama al servicio**

\`\`\`csharp
// SignIn.razor.cs
async Task SubmitAsync()
{
    _error = null;
    _busy = true;
    try
    {
        var result = await Accounts.LoginAsync(new LoginRequest(_userName.Trim(), _password));
        Session.SignIn(result);
        Navigation.NavigateTo("/");
    }
    catch (Exception ex) { _error = Friendly(ex); }
    finally { _busy = false; }
}
\`\`\`

Compárala con la versión del principio. No hay HTTP, ni almacenamiento, ni lectura de tokens. La página inyecta el mismo IAccountService que usa el controlador de la API, lo llama, entrega el resultado a la sesión y navega al inicio. El controlador de la API hace la primera mitad y nada más: llama al servicio y devuelve lo que recibe. Las reglas de quién puede entrar están escritas una vez, detrás de esa interfaz.

Los errores siguen el mismo camino. Si las credenciales no valen, el servicio lanza la misma excepción que lanzaría en la API. Allá termina como una respuesta de error; aquí una función pequeña de la página la convierte en la frase que lee el usuario. El campo _busy desactiva el formulario mientras dura la llamada.

**Paso 5: proteger las páginas desde el enrutador**

\`\`\`razor
<Router AppAssembly="typeof(Program).Assembly">
    <Found Context="routeData">
        <AuthorizeRouteView RouteData="routeData" DefaultLayout="typeof(MainLayout)">
            <NotAuthorized>
                <GoToSignIn />
            </NotAuthorized>
            <Authorizing>
                <MudProgressLinear Indeterminate="true" />
            </Authorizing>
        </AuthorizeRouteView>
    </Found>
</Router>
\`\`\`

En lugar de RouteView uso AuthorizeRouteView, que antes de dibujar una página mira si tiene un atributo de autorización y lo evalúa contra el estado actual. Dos ranuras definen lo que pasa cuando no puede mostrarla. NotAuthorized dibuja un componente de una línea que, al iniciarse, navega a la página de inicio de sesión. Authorizing dibuja una barra de progreso mientras el estado todavía se resuelve.

Con eso, proteger una página es una línea, y el usuario que se ve en pantalla sale del mismo estado:

\`\`\`razor
@* Pages/Orders/Confirm.razor *@
@page "/orders/confirm"
@attribute [Authorize(Roles = "orders.confirm,orders.admin")]

@* Layout/MainLayout.razor *@
<AuthorizeView>
    <Authorized>
        <MudText>@context.User.Identity?.Name</MudText>
        <MudIconButton Icon="@Icons.Material.Filled.Logout" OnClick="SignOutAsync" />
    </Authorized>
</AuthorizeView>
\`\`\`

El atributo solo, sin argumentos, exige que haya alguien autenticado. Con Roles exige alguno de los permisos de la lista. AuthorizeView hace lo mismo con un trozo de pantalla: lo que va dentro de Authorized se dibuja solo si hay usuario, y context.User es el ClaimsPrincipal que construyó la sesión. El mismo componente acepta Roles, por si el trozo depende de un permiso.

Queda un caso: el código de una página necesita decirle a un servicio quién ejecuta la operación. Ahí la página inyecta OrdersSession, lee el nombre de usuario de la cuenta y lo pasa como argumento. No lo busca en el contexto HTTP, que es el mecanismo de la API: dentro de un circuito la sesión ya lo tiene.

**Paso 6: dónde vive la sesión y cómo termina**

La sesión vive en un solo lugar: la instancia de OrdersSession de ese circuito. No está en el navegador ni en una tabla. Eso define sus dos finales.

\`\`\`csharp
// OrdersSession
public void SignOut()
{
    Account = null;
    _current = Nobody;
    NotifyAuthenticationStateChanged(Task.FromResult(_current));
}
// MainLayout.razor.cs
async Task SignOutAsync()
{
    if (Session.Account is { } account)
        await Accounts.LogoutAsync(account.UserName);
    Session.SignOut();
    Navigation.NavigateTo("/signin");
}
\`\`\`

El primero es el que pide el usuario. El botón del layout avisa a la capa de aplicación, que registra la salida con el mismo método que usa la API cuando se lo pide uno de sus clientes. Después vacía la sesión y navega al inicio de sesión. SignOut es el espejo de SignIn: vuelve a Nobody y notifica.

El segundo final es el del circuito. Cuando el circuito termina, su contenedor de servicios se desecha y la instancia se va con él. Un circuito nuevo empieza con su propia OrdersSession en Nobody, y el enrutador hace lo que hace con cualquier anónimo: lo lleva a iniciar sesión. Es la misma vida que tienen las pestañas abiertas de la parte 3, y conviene tenerlo presente al diseñar: en este patrón la sesión dura lo que dura el circuito.

**Lo que no hago, y por qué**

No llamo a mi propia API desde la web para autenticar. La API existe para quien está fuera del proceso. La web está dentro y usa la capa de aplicación directamente; pasar por HTTP añade un cliente, una serialización y un punto de fallo para llegar al mismo método.

No guardo ni leo el token en la web. El token es el mecanismo de la API: una prueba que viaja con cada petición porque el servidor no recuerda. En un circuito el servidor sí recuerda, y guardar además un token crea dos respuestas a la pregunta de quién es el usuario, con el trabajo de mantenerlas de acuerdo.

No registro la sesión como singleton ni la dejo en un campo estático. El alcance por circuito es lo que hace que cada usuario tenga la suya.

No invento un segundo vocabulario de permisos para la pantalla. Los nombres que usa el atributo de una página son los que devuelve el inicio de sesión, y los calcula un solo servicio.

**Lo que queda en su sitio**

- Un proveedor de estado con alcance por circuito, registrado como él mismo y como el tipo base, con la misma instancia.
- Una página de inicio de sesión que llama al mismo servicio de aplicación que la API, sin HTTP y sin token.
- Los permisos convertidos en claims de rol, con los mismos nombres en la web y en la API.
- Un enrutador que evalúa la autorización, redirige a quien no la tiene y muestra una espera mientras se resuelve.
- Páginas protegidas con una línea y un layout que muestra al usuario con AuthorizeView.
- Un cierre de sesión que registra la salida y vacía la sesión.

Es menos código porque la web no reimplementa nada de lo que la capa de aplicación ya hace. Es fácil de construir porque son piezas del framework unidas por una clase. Y aguanta el crecimiento porque una página nueva se protege con un atributo y un permiso nuevo llega en la lista, sin tocar la sesión.

La [parte 5](#blog/article/guia-blazor-5-crecer) cierra la serie con lo que cambia cuando los módulos se multiplican.`,
  contentEn: `By the end of this part, Orders.Web has a sign-in, a user with permissions that any component can ask about, pages that refuse to render for the wrong person, and a sign-out. All of it with one short class and without storing a token in the browser. [Part 3](#blog/article/guia-blazor-3-estado-pestanas) left us with tabs and state that lives per circuit; here I use the same idea for the session.

The topic gets a whole part because this is where it shows most clearly that an API and a Blazor Server app are different things, even though they have shared the Application layer since part 1. The API remembers nobody. Blazor Server remembers each user for as long as they keep the app open.

**The problem: treating Blazor Server as a client of the API**

Anyone coming from single-page apps brings a reflex: sign-in is a POST to the API, the response carries a token, the token goes into the browser and gets attached to every call. In a SPA that is correct, because the code runs in the browser and the API is the only door to the server. Carried over to Blazor Server, the reflex produces something like this:

\`\`\`csharp
// SignIn.razor.cs, the version I do not write
var response = await Http.PostAsJsonAsync("api/account/sign-in", form);
var body = await response.Content.ReadFromJsonAsync<LoginResult>();

await Storage.SetAsync("token", body!.Token);
Http.DefaultRequestHeaders.Authorization =
    new AuthenticationHeaderValue("Bearer", body.Token);

var jwt = new JwtSecurityTokenHandler().ReadJwtToken(body.Token);
var identity = new ClaimsIdentity(jwt.Claims, "jwt");
Session.SignIn(new ClaimsPrincipal(identity));
\`\`\`

It works, and every line is unnecessary. The code of a Blazor Server component does not run in the browser: it runs on the server, in the same process that already has the Application layer registered. That version makes the server call itself over HTTP to run a service it could have injected, serializes and deserializes a result it could have received as an object, stores in the browser a token only the server will ever read, and then opens the token to pull out data the service would have handed over directly.

**Step 1: understand why there are two mechanisms**

The difference comes from how long each thing lives.

\`\`\`
Orders.Api (stateless)                  Orders.Web (one circuit per user)
  request ──> token in the header         sign-in page ──> IAccountService
  middleware validates it                 OrdersSession.SignIn(result)
  HttpContext.User, this request only     ClaimsPrincipal kept in memory
  next request: prove it again            every component reads the same one

                  both call Orders.Application
\`\`\`

In Orders.Api every request arrives alone. There is no memory of the previous one, so the request has to carry the proof of who is sending it: the token in the header. The middleware validates it, puts the user in HttpContext.User, the controller answers, and everything is thrown away. That is why, in the API, the service that answers "who is the current user" is implemented by reading the HTTP context: it is the only place where that fact exists, and it exists only for that request. On that side I have already written about [the authorization attribute a unit test cannot see](#blog/article/atributo-autorizacion-invisible-prueba-unitaria).

In Orders.Web there is a connection that stays open. When the user opens the app a circuit is created, and with it a service container of its own: everything registered as scoped lives as long as the circuit does. It is the rule from part 3, where the tab service was one per user without me doing anything special. If the server already keeps an object per user for the whole visit, the user fits in there too. The browser does not have to prove who it is on every click, because the clicks arrive over a connection the server already knows the owner of.

That gives the decision everything else hangs from: the API authenticates requests and the web app authenticates circuits. What they share is what sits behind them. The same Application service checks the credentials and returns the same list of permissions.

**Step 2: register authentication in the web app**

The registration is a few lines, and each one has a reason:

\`\`\`csharp
// Orders.Web/Program.cs
builder.Services.AddAuthentication("Cookies")
    .AddCookie("Cookies", options => options.LoginPath = "/signin");

builder.Services.AddCascadingAuthenticationState();
builder.Services.AddScoped<OrdersSession>();
builder.Services.AddScoped<AuthenticationStateProvider>(
    sp => sp.GetRequiredService<OrdersSession>());
builder.Services.AddAuthorizationCore();

builder.Services.AddOrdersApplication();
builder.Services.AddOrdersInfrastructure(builder.Configuration);
\`\`\`

The cookie scheme and its sign-in path are there for the HTTP pipeline: it needs a default scheme to know where to send a request that reaches a protected page with no identity.

AddCascadingAuthenticationState publishes the authentication state as a cascading value, so any component receives it without every layout having to wrap its content.

OrdersSession shows up twice on purpose. The first line registers it as itself; the second registers it as AuthenticationStateProvider and returns the instance from the first. The framework asks for the base type. My pages ask for the concrete type, because they need its sign-in and sign-out methods. Both requests have to get the same object, or sign-in would write to one while the framework read the other.

The lifetime is deliberate too. With AddScoped there is one session per circuit, which means one per connected user. A singleton would be a single one for the whole process.

AddAuthorizationCore is the engine that evaluates authorization attributes and AuthorizeView inside components. And the last two lines are the ones from part 1: the web app registers the same Application layer and the same infrastructure as the API. That is where IAccountService comes from.

**Step 3: the state provider is the session**

\`\`\`csharp
public sealed class OrdersSession : AuthenticationStateProvider
{
    static readonly AuthenticationState Nobody = new(new ClaimsPrincipal(new ClaimsIdentity()));
    AuthenticationState _current = Nobody;
    public AccountDto? Account { get; private set; }
    public void SignIn(LoginResult result)
    {
        Account = result.Account;
        var claims = result.Permissions.Select(p => new Claim(ClaimTypes.Role, p))
            .Prepend(new Claim(ClaimTypes.Name, result.Account.FullName));
        _current = new(new ClaimsPrincipal(new ClaimsIdentity(claims, "Orders")));
        NotifyAuthenticationStateChanged(Task.FromResult(_current));
    }
    public override Task<AuthenticationState> GetAuthenticationStateAsync() => Task.FromResult(_current);
}
\`\`\`

AuthenticationStateProvider is the class Blazor consults whenever it needs to know who is using the app. It has one method to implement, which returns the current state, and one to call, which announces that it changed. My implementation keeps the state in a field. It starts as Nobody, a user with no identity, which is what the framework understands as not authenticated.

SignIn takes the sign-in result exactly as the Application layer returns it and does three things. It keeps the account, so pages can read the user name or the profile data without digging through claims. It builds the ClaimsPrincipal: the display name goes in as the name claim and each permission goes in as a role claim. And it notifies, which is what makes every component that depends on the user render again.

Turning permissions into roles is the decision that saves the most code in this part. The permission list already comes computed by the service; if each entry goes in as a role claim, everything the framework ships for roles works without writing policies or handlers. The permission orders.confirm means the same thing in the web app as in the API because it comes from the same list.

The string "Orders" in the identity constructor is not decoration. A ClaimsIdentity with no authentication type counts as not authenticated, no matter how many claims it holds.

And what is missing: any token. The result carries one, because the API hands it to its clients, but in the web app nobody is going to present it to anyone. The service ran in this same process and returned objects, so the objects are what gets used.

**Step 4: the sign-in page calls the service**

\`\`\`csharp
// SignIn.razor.cs
async Task SubmitAsync()
{
    _error = null;
    _busy = true;
    try
    {
        var result = await Accounts.LoginAsync(new LoginRequest(_userName.Trim(), _password));
        Session.SignIn(result);
        Navigation.NavigateTo("/");
    }
    catch (Exception ex) { _error = Friendly(ex); }
    finally { _busy = false; }
}
\`\`\`

Compare it with the version at the top. No HTTP, no storage, no token parsing. The page injects the same IAccountService the API controller uses, calls it, hands the result to the session and navigates home. The API controller does the first half and nothing else: it calls the service and returns what it gets. The rules about who may come in are written once, behind that interface.

Errors take the same road. If the credentials are wrong, the service throws the same exception it would throw in the API. Over there it ends up as an error response; here a small function in the page turns it into the sentence the user reads. The _busy field disables the form while the call is running.

**Step 5: protect pages from the router**

\`\`\`razor
<Router AppAssembly="typeof(Program).Assembly">
    <Found Context="routeData">
        <AuthorizeRouteView RouteData="routeData" DefaultLayout="typeof(MainLayout)">
            <NotAuthorized>
                <GoToSignIn />
            </NotAuthorized>
            <Authorizing>
                <MudProgressLinear Indeterminate="true" />
            </Authorizing>
        </AuthorizeRouteView>
    </Found>
</Router>
\`\`\`

Instead of RouteView I use AuthorizeRouteView, which looks for an authorization attribute on a page before rendering it and evaluates it against the current state. Two slots define what happens when it cannot show the page. NotAuthorized renders a one-line component that navigates to the sign-in page as soon as it initializes. Authorizing renders a progress bar while the state is still being resolved.

With that in place, protecting a page is one line, and the user shown on screen comes from the same state:

\`\`\`razor
@* Pages/Orders/Confirm.razor *@
@page "/orders/confirm"
@attribute [Authorize(Roles = "orders.confirm,orders.admin")]

@* Layout/MainLayout.razor *@
<AuthorizeView>
    <Authorized>
        <MudText>@context.User.Identity?.Name</MudText>
        <MudIconButton Icon="@Icons.Material.Filled.Logout" OnClick="SignOutAsync" />
    </Authorized>
</AuthorizeView>
\`\`\`

The bare attribute, with no arguments, requires that someone is authenticated. With Roles it requires any one of the listed permissions. AuthorizeView does the same for a piece of the screen: whatever sits inside Authorized renders only when there is a user, and context.User is the ClaimsPrincipal the session built. The same component accepts Roles, in case that piece depends on a permission.

One case is left: the code of a page needs to tell a service who is running the operation. There the page injects OrdersSession, reads the user name from the account and passes it as an argument. It does not go looking in the HTTP context, which is the API's mechanism: inside a circuit the session already has it.

**Step 6: where the session lives and how it ends**

The session lives in exactly one place: the OrdersSession instance of that circuit. It is not in the browser and not in a table. That defines its two endings.

\`\`\`csharp
// OrdersSession
public void SignOut()
{
    Account = null;
    _current = Nobody;
    NotifyAuthenticationStateChanged(Task.FromResult(_current));
}
// MainLayout.razor.cs
async Task SignOutAsync()
{
    if (Session.Account is { } account)
        await Accounts.LogoutAsync(account.UserName);
    Session.SignOut();
    Navigation.NavigateTo("/signin");
}
\`\`\`

The first is the one the user asks for. The button in the layout tells the Application layer, which records the sign-out with the same method the API uses when one of its clients asks. Then it empties the session and navigates to the sign-in page. SignOut is the mirror of SignIn: back to Nobody, then notify.

The second ending is the circuit's. When the circuit ends, its service container is disposed and the instance goes with it. A new circuit starts with its own OrdersSession set to Nobody, and the router does what it does with any anonymous visitor: it takes them to sign in. It is the same lifetime the open tabs from part 3 have, and it is worth keeping in mind while designing: in this pattern the session lasts as long as the circuit.

**What I do not do, and why**

I do not call my own API from the web app to authenticate. The API exists for whoever is outside the process. The web app is inside and uses the Application layer directly; going through HTTP adds a client, a serialization step and a failure point to reach the same method.

I do not store or read the token in the web app. The token is the API's mechanism: a proof that travels with every request because the server does not remember. In a circuit the server does remember, and keeping a token as well creates two answers to the question of who the user is, plus the job of keeping them in agreement.

I do not register the session as a singleton or park it in a static field. The per-circuit lifetime is what gives each user their own.

I do not invent a second permission vocabulary for the screen. The names a page attribute uses are the ones sign-in returns, and a single service computes them.

**What is now in place**

- A state provider scoped to the circuit, registered as itself and as the base type, with the same instance.
- A sign-in page that calls the same Application service as the API, with no HTTP and no token.
- Permissions turned into role claims, with the same names in the web app and in the API.
- A router that evaluates authorization, redirects whoever lacks it and shows a wait state while it resolves.
- Pages protected with one line and a layout that shows the user through AuthorizeView.
- A sign-out that records the exit and empties the session.

It is less code because the web app reimplements nothing the Application layer already does. It is easy to build because these are framework pieces joined by one class. And it holds up as the app grows because a new page is protected with an attribute and a new permission arrives in the list, without touching the session.

[Part 5](#blog/article/guia-blazor-5-crecer) closes the series with what changes when the modules multiply.`,
  relatedIds: ['blazor-3-state-tabs', 'blazor-5-growing', 'authorization-attribute-invisible-to-unit-test'],
}
