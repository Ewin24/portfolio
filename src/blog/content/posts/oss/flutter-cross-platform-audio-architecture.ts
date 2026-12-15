import type { BlogPost } from '../../../types'

export const flutterCrossPlatformAudioArchitecture: Omit<BlogPost, 'readingTime'> = {
  id: 'flutter-cross-platform-audio-architecture',
  slug: 'audio-multiplataforma-flutter-arquitectura',
  series: 'OSS Maintenance',
  seriesOrder: 2,
  title: 'Audio multiplataforma en Flutter: dos engines, una API, tres plataformas',
  titleEn: 'Cross-platform audio in Flutter: two engines, one API, three platforms',
  date: '2026-06-26',
  tags: ['flutter', 'audio', 'just_audio', 'media_kit', 'audio_service', 'android', 'windows', 'linux', 'architecture'],
  category: 'arquitectura',
  featured: true,
  excerpt:
    'No existe un solo engine de audio en Flutter que cubra Android, Windows y Linux con la misma calidad. La solución no es elegir uno: es componer. just_audio como API unificada, media_kit como backend en desktop, audio_service para lifecycle y notificación, SMTC para media keys en Windows. Acá está la arquitectura real, los offsets platform-specific, y los bugs que solo aparecen en desktop.',
  excerptEn:
    'There is no single Flutter audio engine that covers Android, Windows, and Linux with the same quality. The solution is not to choose one: it is to compose. just_audio as the unified API, media_kit as the desktop backend, audio_service for lifecycle and notification, SMTC for media keys on Windows. Here is the real architecture, the platform-specific offsets, and the bugs that only appear on desktop.',
  content: `Cuando empecé a mantener Harmony-Music (app Flutter de música streaming para Android, Windows y Linux), pensé que elegir un engine de audio era una decisión única. Después de tres releases y dos meses de testing en las tres plataformas, entendí: no existe un solo engine que cubra bien los tres. La única forma es componer.

**El problema de los engines únicos**

Tres candidatos obvios para Flutter:

- \`just_audio\`: excelente en Android (usa ExoPlayer nativo), funcional en desktop pero sin codecs avanzados, sin gapless, sin soporte robusto para HiFi.
- \`media_kit\`: excelente en desktop (mpv/libmpv), pero sin integración nativa con \`AudioService\`, sin Android Auto, sin lockscreen.
- \`audioplayers\`: simple pero limitado. No apto para streaming real.

El primer intento del autor original fue \`just_audio\` solo. Funcionaba en Android. En Windows la app reproducía pero sin integración con media keys del teclado. En Linux dependía de PulseAudio con resultados inconsistentes. El gap entre "reproduce audio" y "experiencia de música real multiplataforma" era enorme.

**La solución: composición de engines bajo una API única**

La arquitectura real tiene 4 capas, cada una resolviendo un problema específico:

\`\`\`
┌─────────────────────────────────────────────┐
│  UI (GetX controllers / widgets)            │
└─────────────────┬───────────────────────────┘
                  │
┌─────────────────▼───────────────────────────┐
│  MyAudioHandler extends BaseAudioHandler    │  ← API única
│  (audio_service)                            │
└────┬─────────────────┬─────────────────┬─────┘
     │                 │                 │
┌────▼──────┐  ┌──────▼──────┐  ┌──────▼──────┐
│ just_audio│  │ just_audio  │  │    SMTC     │
│  (Dart)   │  │_media_kit   │  │  (Windows)  │
└────┬──────┘  └──────┬──────┘  └─────────────┘
     │                │
┌────▼──────┐  ┌──────▼──────┐
│ ExoPlayer │  │  media_kit  │
│ (Android) │  │ (Windows/   │
│           │  │  Linux)     │
└───────────┘  └─────────────┘
\`\`\`

\`audio_service\` provee la API Dart única (\`BaseAudioHandler\`) que toda la UI consume. Es owner del notification, lockscreen, Android Auto, y lifecycle en background. Los engines se enchufan debajo.

**Capa 1: audio_service como outer wrapper**

\`audio_service\` no es un engine de audio. Es un wrapper que maneja:

- Foreground service en Android (requerido para reproducir en background)
- Notification con controles (play/pause/skip)
- Lockscreen controls
- Android Auto browsing
- Bluetooth media keys
- MediaSession para integración con OS

La UI nunca toca \`just_audio\` directamente. Solo llama \`audioHandler.play()\`, \`audioHandler.pause()\`, \`audioHandler.skipToNext()\`. \`audio_service\` se encarga de propagar al engine subyacente.

**Capa 2: just_audio como Dart API unificada**

\`just_audio\` provee \`AudioPlayer\` con una API consistente. En Android usa ExoPlayer. En desktop, el paquete \`just_audio_media_kit\` (un bridge) traduce las llamadas de \`just_audio\` al backend \`media_kit\`.

\`\`\`dart
class MyAudioHandler extends BaseAudioHandler {
  final AudioPlayer _player = AudioPlayer();

  MyAudioHandler() {
    if (GetPlatform.isWindows || GetPlatform.isLinux) {
      JustAudioMediaKit.title = 'Harmony Music';
      JustAudioMediaKit.protocolWhitelist = const ['http', 'https', 'file'];
    }
    _player = AudioPlayer(
      audioLoadConfiguration: const AudioLoadConfiguration(
        androidLoadControl: AndroidLoadControl(
          minBufferDuration: Duration(seconds: 50),
          maxBufferDuration: Duration(seconds: 120),
          bufferForPlaybackDuration: Duration(milliseconds: 50),
          bufferForPlaybackAfterRebufferDuration: Duration(seconds: 2),
        ),
      ),
    );
  }
}
\`\`\`

Los parámetros de \`AndroidLoadControl\` importan para streaming: 50 segundos de buffer mínimo evitan stutter en redes lentas, 120 segundos de máximo evitan consumir RAM innecesariamente. Estos números los tuneé testeando con WiFi inestable y 4G.

**Capa 3: media_kit como backend de desktop**

En Windows y Linux, \`just_audio_media_kit\` traduce la API de \`just_audio\` a llamadas nativas de \`media_kit\`, que usa \`mpv\` (Windows) o \`libmpv\` (Linux). Esto da acceso a codecs avanzados (FLAC, Opus), gapless playback, y mejor manejo de redes lentas en desktop.

El trade-off: \`media_kit\` reporta \`duration\` de manera ligeramente diferente a ExoPlayer. En testing encontré que las últimas 2-3 segundos de una canción se cortaban en auto-advance a la siguiente. La solución fue un offset platform-specific:

\`\`\`dart
final playerDurationOffset = GetPlatform.isWindows
    ? 200  // ms
    : GetPlatform.isLinux
        ? 700  // ms
        : 0;  // Android (ExoPlayer) no necesita offset

// Usar el offset al calcular "tiempo restante" o auto-avanzar
final adjustedRemaining = actualRemaining - playerDurationOffset;
\`\`\`

Estos offsets son empíricos. No hay documentación oficial que diga "media_kit reporta duration con 200-700ms de delay". Los encontré testeando edge cases con 20+ canciones.

**Capa 4: SMTC para Windows media keys**

Windows tiene su propio sistema de media controls (System Media Transport Controls) separado de Android Auto / MPRIS. El paquete \`smtc_windows\` lo expone. Hay que integrarlo a mano con \`audio_service\` porque \`audio_service\` no tiene soporte nativo para SMTC.

\`\`\`dart
if (GetPlatform.isWindows) {
  final smtc = SMTCWindows.instance;
  smtc.enable();
  smtc.onButtonPressed.listen((button) {
    switch (button) {
      case SMTCWindowsButton.play:  _player.play();  break;
      case SMTCWindowsButton.pause: _player.pause(); break;
      case SMTCWindowsButton.next:  skipToNext();    break;
      case SMTCWindowsButton.prev:  skipToPrevious(); break;
    }
  });
}
\`\`\`

Sin esto, las teclas multimedia del teclado (las que tienen ícono de play/pause) no funcionaban en Windows. Funcionalidad básica esperada por cualquier usuario.

**El impacto**

La arquitectura final permite:

- Misma UI Flutter funcionando en 3 plataformas con misma API
- Android con ExoPlayer + audio_service + Android Auto + lockscreen
- Windows con mpv + audio_service + SMTC + media keys
- Linux con libmpv + audio_service (MPRIS cuando esté disponible)
- Background playback, lockscreen, y Android Auto funcionan en Android sin código platform-specific en UI

El precio: 4 capas de abstracción, debugging más complejo cuando algo falla (¿es \`audio_service\`? ¿es \`just_audio\`? ¿es \`media_kit\`?), y offsets platform-specific que necesitan testing empírico en cada release.

**Lecciones aprendidas**

La composición es la única forma seria de hacer audio cross-platform en Flutter. No existe el engine mágico que cubra todo. La clave es mantener \`BaseAudioHandler\` como único punto de contacto para la UI, y poner toda la complejidad platform-specific debajo de esa frontera. Los offsets de duration que encontré no están en ninguna doc — solo en el código de testing que escribí y nunca publiqué. Y la separación entre \`audio_service\` (lifecycle/OS integration) y \`just_audio\` (audio engine) es lo que hace que la arquitectura escale: si mañana sale un engine mejor que ExoPlayer, reemplazo \`just_audio\` sin tocar UI.

Si vas a hacer audio cross-platform, asumí que vas a componer. Y empieza con testing de edge cases de duration en desktop antes de pensar que "ya funciona en Android, listo".`,
  contentEn: `When I started maintaining Harmony-Music (a Flutter music streaming app for Android, Windows, and Linux), I thought choosing one audio engine was a one-time decision. After three releases and two months of testing on all three platforms, I understood: there is no single engine that covers all three well. The only way is to compose.

**The single-engine problem**

Three obvious candidates for Flutter:

- \`just_audio\`: excellent on Android (uses native ExoPlayer), functional on desktop but without advanced codecs, gapless, or robust HiFi support.
- \`media_kit\`: excellent on desktop (mpv/libmpv), but without native \`AudioService\` integration, Android Auto, or lockscreen.
- \`audioplayers\`: simple but limited. Not suitable for real streaming.

The original author's first attempt was \`just_audio\` alone. It worked on Android. On Windows the app played but without integration with keyboard media keys. On Linux it depended on PulseAudio with inconsistent results. The gap between "plays audio" and "real cross-platform music experience" was huge.

**The solution: engine composition under a single API**

The real architecture has 4 layers, each solving a specific problem:

\`\`\`
┌─────────────────────────────────────────────┐
│  UI (GetX controllers / widgets)            │
└─────────────────┬───────────────────────────┘
                  │
┌─────────────────▼───────────────────────────┐
│  MyAudioHandler extends BaseAudioHandler    │  ← single API
│  (audio_service)                            │
└────┬─────────────────┬─────────────────┬─────┘
     │                 │                 │
┌────▼──────┐  ┌──────▼──────┐  ┌──────▼──────┐
│ just_audio│  │ just_audio  │  │    SMTC     │
│  (Dart)   │  │_media_kit   │  │  (Windows)  │
└────┬──────┘  └──────┬──────┘  └─────────────┘
     │                │
┌────▼──────┐  ┌──────▼──────┐
│ ExoPlayer │  │  media_kit  │
│ (Android) │  │ (Windows/   │
│           │  │  Linux)     │
└───────────┘  └─────────────┘
\`\`\`

\`audio_service\` provides the single Dart API (\`BaseAudioHandler\`) that the entire UI consumes. It owns the notification, lockscreen, Android Auto, and background lifecycle. The engines plug in underneath.

**Layer 1: audio_service as outer wrapper**

\`audio_service\` is not an audio engine. It is a wrapper that handles:

- Foreground service on Android (required for background playback)
- Notification with controls (play/pause/skip)
- Lockscreen controls
- Android Auto browsing
- Bluetooth media keys
- MediaSession for OS integration

The UI never touches \`just_audio\` directly. It only calls \`audioHandler.play()\`, \`audioHandler.pause()\`, \`audioHandler.skipToNext()\`. \`audio_service\` propagates to the underlying engine.

**Layer 2: just_audio as unified Dart API**

\`just_audio\` provides \`AudioPlayer\` with a consistent API. On Android it uses ExoPlayer. On desktop, the \`just_audio_media_kit\` package (a bridge) translates \`just_audio\` calls to the \`media_kit\` backend.

\`\`\`dart
class MyAudioHandler extends BaseAudioHandler {
  final AudioPlayer _player = AudioPlayer();

  MyAudioHandler() {
    if (GetPlatform.isWindows || GetPlatform.isLinux) {
      JustAudioMediaKit.title = 'Harmony Music';
      JustAudioMediaKit.protocolWhitelist = const ['http', 'https', 'file'];
    }
    _player = AudioPlayer(
      audioLoadConfiguration: const AudioLoadConfiguration(
        androidLoadControl: AndroidLoadControl(
          minBufferDuration: Duration(seconds: 50),
          maxBufferDuration: Duration(seconds: 120),
          bufferForPlaybackDuration: Duration(milliseconds: 50),
          bufferForPlaybackAfterRebufferDuration: Duration(seconds: 2),
        ),
      ),
    );
  }
}
\`\`\`

The \`AndroidLoadControl\` parameters matter for streaming: 50 seconds of minimum buffer prevent stutter on slow networks, 120 seconds of maximum prevent unnecessary RAM consumption. I tuned these numbers by testing with unstable WiFi and 4G.

**Layer 3: media_kit as desktop backend**

On Windows and Linux, \`just_audio_media_kit\` translates the \`just_audio\` API to native \`media_kit\` calls, which use \`mpv\` (Windows) or \`libmpv\` (Linux). This gives access to advanced codecs (FLAC, Opus), gapless playback, and better slow-network handling on desktop.

The trade-off: \`media_kit\` reports \`duration\` slightly differently from ExoPlayer. In testing I found that the last 2-3 seconds of a song were cut off during auto-advance to the next. The solution was a platform-specific offset:

\`\`\`dart
final playerDurationOffset = GetPlatform.isWindows
    ? 200  // ms
    : GetPlatform.isLinux
        ? 700  // ms
        : 0;  // Android (ExoPlayer) needs no offset

// Use the offset when calculating "time remaining" or auto-advance
final adjustedRemaining = actualRemaining - playerDurationOffset;
\`\`\`

These offsets are empirical. There is no official documentation saying "media_kit reports duration with 200-700ms delay". I found them by testing edge cases with 20+ songs.

**Layer 4: SMTC for Windows media keys**

Windows has its own media controls system (System Media Transport Controls) separate from Android Auto / MPRIS. The \`smtc_windows\` package exposes it. You have to integrate it manually with \`audio_service\` because \`audio_service\` has no native SMTC support.

\`\`\`dart
if (GetPlatform.isWindows) {
  final smtc = SMTCWindows.instance;
  smtc.enable();
  smtc.onButtonPressed.listen((button) {
    switch (button) {
      case SMTCWindowsButton.play:  _player.play();  break;
      case SMTCWindowsButton.pause: _player.pause(); break;
      case SMTCWindowsButton.next:  skipToNext();    break;
      case SMTCWindowsButton.prev:  skipToPrevious(); break;
    }
  });
}
\`\`\`

Without this, the multimedia keys on the keyboard (the ones with play/pause icon) did not work on Windows. Basic functionality expected by any user.

**The impact**

The final architecture allows:

- Same Flutter UI working on 3 platforms with the same API
- Android with ExoPlayer + audio_service + Android Auto + lockscreen
- Windows with mpv + audio_service + SMTC + media keys
- Linux with libmpv + audio_service (MPRIS when available)
- Background playback, lockscreen, and Android Auto work on Android with no platform-specific UI code

The cost: 4 abstraction layers, more complex debugging when something fails (is it \`audio_service\`? \`just_audio\`? \`media_kit\`?), and platform-specific offsets that need empirical testing on each release.

**Lessons learned**

Composition is the only serious way to do cross-platform audio in Flutter. There is no magic engine that covers everything. The key is to keep \`BaseAudioHandler\` as the only contact point for the UI, and put all platform-specific complexity below that boundary. The duration offsets I found are not in any docs — only in the testing code I wrote and never published. And the separation between \`audio_service\` (lifecycle/OS integration) and \`just_audio\` (audio engine) is what makes the architecture scale: if a better engine than ExoPlayer comes out tomorrow, I replace \`just_audio\` without touching the UI.

If you are going to do cross-platform audio, assume you will compose. And start with desktop duration edge case testing before thinking "it works on Android, done".`,
  relatedIds: ['inherited-oss-flutter-modernization', 'android-14-background-audio-modernization', 'youtube-innertube-api-resilience'],
}
