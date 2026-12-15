import type { BlogPost } from '../../../types'

export const inheritedOssFlutterModernization: Omit<BlogPost, 'readingTime'> = {
  id: 'inherited-oss-flutter-modernization',
  slug: 'heredar-proyecto-flutter-no-mantenido',
  series: 'OSS Maintenance',
  seriesOrder: 1,
  title: 'Lo que realmente heredas al hacer un fork de un proyecto Flutter "no mantenido"',
  titleEn: 'What you actually inherit when you fork an "unmaintained" Flutter project',
  date: '2026-06-26',
  tags: ['flutter', 'open-source', 'oss', 'maintenance', 'triage', 'build', 'deprecation', 'debugging'],
  category: 'arquitectura',
  featured: true,
  excerpt:
    'Un repo "no mantenido" no significa "no compila". Significa: paquetes abandonados, flags de migrador olvidados, código que crashea en runtime con -1 fuera de rango, y cero herramientas de debugging. Cuando forké Harmony-Music en junio 2026, ese fue el estado real. Acá está la metodología de triage en 4 fases que usé para llevarlo de "no compila" a release v1.12.2.',
  excerptEn:
    'An "unmaintained" repo does not mean "does not compile". It means: abandoned packages, forgotten migrator flags, code that crashes at runtime with -1 out of range, and zero debugging tools. When I forked Harmony-Music in June 2026, that was the real state. Here is the 4-phase triage methodology I used to take it from "does not compile" to release v1.12.2.',
  content: `En diciembre 2025, el creador original de Harmony-Music (un app Flutter de música streaming para Android, Windows y Linux) marcó el repositorio como "no mantenido" y desapareció del mapa. En junio 2026 decidí hacer el fork y mantenerlo yo.

Lo que encontré no fue un proyecto listo para hacer feature work. Fue un proyecto con dependencias abandonadas, código que crasheaba en flujos básicos, y sin una sola pieza de observabilidad. La app seguía "funcionando" para quien la compilara en el ambiente exacto del autor original — pero ese ambiente dejó de existir.

**El problema real de un proyecto "no mantenido"**

El README decía claramente: "This repository is no longer maintained". La primera lectura fue: "OK, no hay features nuevas, pero el código existente está sano". La segunda lectura (leyendo \`pubspec.yaml\`, \`gradle.properties\`, y \`git log\`) reveló otra cosa:

1. \`ionicons: ^0.2.2\` en \`pubspec.yaml\` — paquete sin updates desde 2022, incompatible con la constraint \`final class\` de Dart 3.12. La app no compilaba.
2. \`android.builtInKotlin=false\` y \`android.newDsl=false\` en \`gradle.properties\` — flags que el Flutter migrator agrega durante una migración, pero que deben removerse manualmente cuando la migración termina. El autor nunca los limpió.
3. \`TODO.md\` con items como "Partially_completed" y "Housekeeping work" sin cerrar.
4. Un bug latente en \`home_screen_controller.dart\`: \`indexWhere\` devolvía \`-1\` cuando no encontraba un elemento, y el código inmediatamente llamaba \`removeAt(-1)\` → \`RangeError\` → crash en cold start.
5. Cero logging estructurado. Cero captura de respuestas API. Cuando algo fallaba en runtime, la única señal era un \`print\` en consola sin contexto.

**El anti-patrón: empezar por los features**

Mi primer instinto fue agregar features nuevos. Resistir. Un feature sobre un build roto es deuda técnica disfrazada de progreso. Si no puedes compilar, no puedes testear. Si no puedes testear, no puedes saber si el feature nuevo funciona. Si el feature nuevo no funciona, agregas un bug encima de un proyecto que ya tiene bugs invisibles.

La decisión fue: cero features hasta tener build limpio, cero deprecaciones en analyzer, runtime sin crashes obvios, y herramientas mínimas de debugging.

**La solución: triage en 4 fases**

Dividí el trabajo en 4 fases acopladas, con un commit por fase. Cada fase tiene un criterio de salida verificable.

\`\`\`
Fase 1: Build (compila + analyze limpio)
    ↓
Fase 2: Deprecaciones (sin warnings de APIs próximas a removerse)
    ↓
Fase 3: Runtime (sin crashes en flujos básicos)
    ↓
Fase 4: Tooling (logging + response recorder + docs)
\`\`\`

**Fase 1 — Build foundation**

El primer commit fue upgrade de Gradle 8.14, AGP 8.11.1, Kotlin 2.2.20, todos compatibles con Flutter 3.44+ que es el target. El segundo commit fue migración a Flutter built-in Kotlin (removí el plugin \`kotlin-android\` manual, moví la config a \`kotlin { compilerOptions { jvmTarget = JvmTarget.JVM_17 } }\`).

Criterio de salida: \`flutter analyze\` devuelve 0 errores, \`flutter build apk --debug\` produce un APK funcional.

**Fase 2 — Deprecation sweep**

19 commits separados, uno por categoría. \`withOpacity(x)\` → \`withValues(alpha: x)\` (commit \`2064daa\`). \`Color.value\` → \`toARGB32()\` (commit \`43bcead\`). \`ThemeData\` getters → \`colorScheme\` (commit \`097622f\`). El más doloroso: reemplazar todos los usos de \`Ionicons.foo\` por \`Icons.foo\` de Material Icons (commit \`4a7f2e0\`).

\`\`\`dart
// ANTES: package abandonado, no compatible con Dart 3.12
Icon(Ionicons.logo_youtube)

// DESPUÉS: Material Icons, mantenido por Flutter team
Icon(Icons.smart_display)
\`\`\`

\`grep -r "Ionicons\\." lib/\` devolvió 47 ocurrencias. La migración fue mecánica pero tediosa. Lo importante: un commit por categoría para que el reviewer (yo en 6 meses) pueda hacer rollback de una deprecación sin tocar las demás.

Criterio de salida: \`flutter analyze\` devuelve 0 errores y 0 warnings.

**Fase 3 — Runtime hardening**

El bug del \`indexWhere\` → \`removeAt(-1)\` (commit \`d8d82d1\`) fue el más visible. Pero encontré más: \`firstWhere\` sin \`orElse\`, casts sin checks, \`null\` en posiciones donde el código asumía no-null. Agregué guards en todos los puntos críticos.

\`\`\`dart
// ANTES: indexWhere puede devolver -1
quickPicksUpdate.value.contents.removeAt(quickPicksUpdate.value.contents
    .indexWhere((e) => e.runtimeType.toString().contains("QuickPicksAlbum")));

// DESPUÉS: guard explícito
final idx = quickPicksUpdate.value.contents
    .indexWhere((e) => e.runtimeType.toString().contains("QuickPicksAlbum"));
if (idx != -1) quickPicksUpdate.value.contents.removeAt(idx);
\`\`\`

Criterio de salida: cold start sin crashes, navegación básica sin errores en logs, búsqueda devuelve resultados correctos.

**Fase 4 — Tooling y observabilidad**

Tres piezas nuevas:

1. \`debug_logger.dart\` — logger estructurado con niveles (debug, info, warn, error) y colores ANSI para distinguir de un vistazo.
2. \`http_logger.dart\` — Dio interceptor que loguea request/response con headers, body completo, y timing.
3. \`response_recorder.dart\` — escribe cada respuesta cruda de InnerTube a disco en formato JSON, con un session ID. Para debuggear cambios de la API de YouTube offline.

Sin estas tres piezas, el fix de Fase 3 fue posible pero el próximo fix de InnerTube habría sido un juego de adivinanzas.

**El impacto**

\`\`\`
~36 commits en 3 días
Build limpio con Flutter 3.44+
0 errores en flutter analyze
App release v1.12.2 con changelog
\`\`\`

Cada fase sumada a la anterior. Sin Fase 1, no podía verificar Fase 2. Sin Fase 2, no sabía si mis cambios rompían algo más. Sin Fase 3, los usuarios seguían viendo crashes. Sin Fase 4, el próximo bug sería invisible.

**Lecciones aprendidas**

Un fork de mantenimiento no es un proyecto personal. Es custodiar trabajo de otro. La metodología de triage en fases acopladas te da una baseline verificable antes de agregar valor nuevo. El "upgrade tax" (19 commits solo de deprecaciones) es real, pero hacerlo por categoría lo hace manejable. Y la herramienta más valiosa que construí no fue código nuevo: fue el ResponseRecorder, porque sin él no podía ver qué había cambiado.

Si estás por hacer un fork de un proyecto "no mantenido", tu primera semana no debería tener features. Debería tener build limpio, analyzer limpio, runtime estable, y al menos un logger que te diga qué está pasando cuando algo falle. Después de eso, puedes pensar en features.`,
  contentEn: `In December 2025, the original creator of Harmony-Music (a Flutter music streaming app for Android, Windows, and Linux) marked the repository as "unmaintained" and disappeared. In June 2026, I decided to fork it and maintain it myself.

What I found was not a project ready for feature work. It was a project with abandoned dependencies, code that crashed on basic flows, and not a single piece of observability. The app "worked" for whoever compiled it in the original author's exact environment — but that environment no longer existed.

**The real problem with an "unmaintained" project**

The README clearly said: "This repository is no longer maintained". The first reading was: "OK, no new features, but the existing code is healthy". The second reading (reading \`pubspec.yaml\`, \`gradle.properties\`, and \`git log\`) revealed something else:

1. \`ionicons: ^0.2.2\` in \`pubspec.yaml\` — package with no updates since 2022, incompatible with Dart 3.12's \`final class\` constraint. The app did not compile.
2. \`android.builtInKotlin=false\` and \`android.newDsl=false\` in \`gradle.properties\` — flags that the Flutter migrator adds during a migration, but must be removed manually when the migration completes. The author never cleaned them up.
3. \`TODO.md\` with items like "Partially_completed" and "Housekeeping work" unchecked.
4. A latent bug in \`home_screen_controller.dart\`: \`indexWhere\` returned \`-1\` when it did not find an element, and the code immediately called \`removeAt(-1)\` → \`RangeError\` → crash on cold start.
5. Zero structured logging. Zero API response capture. When something failed at runtime, the only signal was a \`print\` in console without context.

**The anti-pattern: starting with features**

My first instinct was to add new features. I resisted. A feature on a broken build is technical debt disguised as progress. If you cannot compile, you cannot test. If you cannot test, you cannot know if the new feature works. If the new feature does not work, you add a bug on top of a project that already has invisible bugs.

The decision was: zero features until there is a clean build, zero deprecations in the analyzer, runtime without obvious crashes, and minimum debugging tools.

**The solution: 4-phase triage**

I divided the work into 4 coupled phases, with one commit per phase. Each phase has a verifiable exit criterion.

\`\`\`
Phase 1: Build (compiles + clean analyze)
    ↓
Phase 2: Deprecations (no warnings for soon-to-be-removed APIs)
    ↓
Phase 3: Runtime (no crashes in basic flows)
    ↓
Phase 4: Tooling (logging + response recorder + docs)
\`\`\`

**Phase 1 — Build foundation**

The first commit was upgrading Gradle 8.14, AGP 8.11.1, Kotlin 2.2.20, all compatible with Flutter 3.44+ which is the target. The second commit was migration to Flutter built-in Kotlin (removed the manual \`kotlin-android\` plugin, moved config to \`kotlin { compilerOptions { jvmTarget = JvmTarget.JVM_17 } }\`).

Exit criterion: \`flutter analyze\` returns 0 errors, \`flutter build apk --debug\` produces a working APK.

**Phase 2 — Deprecation sweep**

19 separate commits, one per category. \`withOpacity(x)\` → \`withValues(alpha: x)\` (commit \`2064daa\`). \`Color.value\` → \`toARGB32()\` (commit \`43bcead\`). \`ThemeData\` getters → \`colorScheme\` (commit \`097622f\`). The most painful: replacing all \`Ionicons.foo\` usages with Material \`Icons.foo\` (commit \`4a7f2e0\`).

\`\`\`dart
// BEFORE: abandoned package, incompatible with Dart 3.12
Icon(Ionicons.logo_youtube)

// AFTER: Material Icons, maintained by Flutter team
Icon(Icons.smart_display)
\`\`\`

\`grep -r "Ionicons\\." lib/\` returned 47 matches. The migration was mechanical but tedious. The important thing: one commit per category so the reviewer (me in 6 months) can roll back one deprecation without touching the rest.

Exit criterion: \`flutter analyze\` returns 0 errors and 0 warnings.

**Phase 3 — Runtime hardening**

The \`indexWhere\` → \`removeAt(-1)\` bug (commit \`d8d82d1\`) was the most visible. But I found more: \`firstWhere\` without \`orElse\`, casts without checks, \`null\` in positions where the code assumed not-null. I added guards at all critical points.

\`\`\`dart
// BEFORE: indexWhere can return -1
quickPicksUpdate.value.contents.removeAt(quickPicksUpdate.value.contents
    .indexWhere((e) => e.runtimeType.toString().contains("QuickPicksAlbum")));

// AFTER: explicit guard
final idx = quickPicksUpdate.value.contents
    .indexWhere((e) => e.runtimeType.toString().contains("QuickPicksAlbum"));
if (idx != -1) quickPicksUpdate.value.contents.removeAt(idx);
\`\`\`

Exit criterion: cold start without crashes, basic navigation without errors in logs, search returns correct results.

**Phase 4 — Tooling and observability**

Three new pieces:

1. \`debug_logger.dart\` — structured logger with levels (debug, info, warn, error) and ANSI colors to distinguish at a glance.
2. \`http_logger.dart\` — Dio interceptor that logs request/response with headers, full body, and timing.
3. \`response_recorder.dart\` — writes every raw InnerTube response to disk in JSON format, with a session ID. For debugging YouTube API changes offline.

Without these three pieces, the Phase 3 fix was possible but the next InnerTube fix would have been a guessing game.

**The impact**

\`\`\`
~36 commits in 3 days
Clean build with Flutter 3.44+
0 errors in flutter analyze
Release v1.12.2 with changelog
\`\`\`

Each phase added to the previous one. Without Phase 1, I could not verify Phase 2. Without Phase 2, I did not know if my changes were breaking something else. Without Phase 3, users were still seeing crashes. Without Phase 4, the next bug would be invisible.

**Lessons learned**

A maintenance fork is not a personal project. It is custodianship of someone else's work. The coupled-phase triage methodology gives you a verifiable baseline before adding new value. The "upgrade tax" (19 commits of just deprecations) is real, but doing it by category makes it manageable. And the most valuable tool I built was not new code: it was the ResponseRecorder, because without it I could not see what had changed.

If you are about to fork an "unmaintained" project, your first week should not have features. It should have a clean build, clean analyzer, stable runtime, and at least one logger that tells you what is happening when something fails. After that, you can think about features.`,
  relatedIds: ['flutter-cross-platform-audio-architecture', 'flutter-build-modernization-upgrade-mountain', 'youtube-innertube-api-resilience'],
}
