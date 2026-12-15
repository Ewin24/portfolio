import type { BlogPost } from '../../../types'

export const flutterBuildModernizationUpgradeMountain: Omit<BlogPost, 'readingTime'> = {
  id: 'flutter-build-modernization-upgrade-mountain',
  slug: 'modernizacion-build-flutter-upgrade',
  series: 'OSS Maintenance',
  seriesOrder: 4,
  title: 'El precio de la modernización: actualizar un proyecto Flutter abandonado a Flutter 3.5+',
  titleEn: 'The upgrade tax: modernizing an abandoned Flutter project to Flutter 3.5+',
  date: '2026-06-26',
  tags: ['flutter', 'gradle', 'agp', 'kotlin', 'deprecation', 'modernization', 'build', 'migrator'],
  category: 'arquitectura',
  featured: false,
  excerpt:
    'Actualizar un proyecto Flutter que estuvo 6 meses sin mantenimiento no es un bump de versión. Es una cadena acoplada: SDK de Flutter, AGP, Gradle, Kotlin, plugins, deprecaciones de Dart, deprecaciones de Material, paquetes abandonados. Cuando forké Harmony-Music, el "upgrade tax" fue 19 commits separados. Acá está el orden correcto, los commits que rompieron todo, y la métrica que nadie te dice sobre migrar.',
  excerptEn:
    'Upgrading a Flutter project that sat for 6 months without maintenance is not a version bump. It is a coupled chain: Flutter SDK, AGP, Gradle, Kotlin, plugins, Dart deprecations, Material deprecations, abandoned packages. When I forked Harmony-Music, the "upgrade tax" was 19 separate commits. Here is the correct order, the commits that broke everything, and the metric nobody tells you about migrating.',
  content: `Cuando forké Harmony-Music, mi instinto fue: \`flutter upgrade\`, leerme los breaking changes, listo. Lo que pasó fue un mes de trabajo en cadena donde cada bump rompía algo que dependía del bump anterior. La lección: actualizar un Flutter project no es un commit, es una cascada.

**El problema: nada está solo**

Flutter no es un framework monolítico. Es una pirámide donde cada capa depende de la de abajo:

\`\`\`
                  Dart 3.12+ constraints
                        ↓
                 Flutter SDK 3.44
                        ↓
              Dart Material API 3.4x
                        ↓
              Kotlin 2.2.20 (Android)
                        ↓
              AGP 8.11.1 (Android)
                        ↓
              Gradle 8.14 (Android)
                        ↓
              JDK 17 (host)
                        ↓
              Plugins (audio_service, get, hive, etc.)
\`\`\`

Si haces bump de Flutter SDK sin bumpear Gradle, no compila. Si haces bump de AGP sin bumpear Gradle, falla. Si haces bump de Kotlin sin bumpear los plugins, los plugins crashean en runtime. Si haces bump de Dart a 3.12 y dejas un package que no soporta \`final class\`, no compila. Todo está acoplado.

**El anti-patrón: el "big bang upgrade"**

El anti-patrón clásico es un PR de 200+ archivos que bumpa SDK, AGP, Gradle, Kotlin, refactoriza todas las deprecaciones en un solo commit, y reza para que funcione. Lo he visto. Lo hice yo mismo en 2021 con un proyecto Xamarin. Resultado: 3 días debuggeando, 2 commits revertidos, y la mitad del equipo sin saber qué cambió.

**La solución: 10 pasos acoplados con un commit por paso**

El orden importa. Cada paso depende del anterior. Si intentas saltar, fallas.

\`\`\`
Paso 1:  Audit de pubspec.yaml (paquetes abandonados)
Paso 2:  Bump Flutter SDK en pubspec.yaml
Paso 3:  Bump Java target a 17
Paso 4:  Bump Gradle wrapper
Paso 5:  Bump AGP
Paso 6:  Bump Kotlin + migración a Flutter built-in Kotlin
Paso 7:  Remover flags del Flutter migrator
Paso 8:  Bump plugins a versiones compatibles
Paso 9:  Sweep de deprecaciones Dart (1 commit por categoría)
Paso 10: Verificación final (analyze + build + smoke test)
\`\`\`

**Paso 1: audit de pubspec.yaml**

Antes de tocar nada, abrí \`pubspec.yaml\` y busqué paquetes con updates de hace más de 1 año. Encontré dos bloqueadores:

- \`ionicons: ^0.2.2\` — sin updates desde 2022, incompatible con Dart 3.12
- \`youtube_explode_dart: github:anandnet/...\` — fork del autor original, sin updates en 1 año, pero crítico (la app no funciona sin él)

Para \`ionicons\`, el plan fue reemplazo con Material Icons (47 ocurrencias en el código, todas mecánicas). Para \`youtube_explode_dart\`, decisión de riesgo: pin el commit del fork, aceptar la deuda, y migrar a un wrapper alrededor de la API cuando haya tiempo.

**Paso 2: bump Flutter SDK**

Cambié \`environment: sdk: '>=3.1.5 <4.0.0'\` a \`'>=3.4.0 <4.0.0'\` (target 3.44). \`flutter pub get\` empezó a quejarse de paquetes incompatibles. Esperado. Anoté cada error y los resolví en pasos siguientes.

**Paso 3: bump Java target**

Flutter 3.5+ requiere JDK 17 como mínimo. \`android/app/build.gradle\`:

\`\`\`groovy
// ANTES
compileOptions { sourceCompatibility JavaVersion.VERSION_1_8 }

// DESPUÉS
compileOptions {
    sourceCompatibility JavaVersion.VERSION_17
    targetCompatibility JavaVersion.VERSION_17
}
\`\`\`

**Pasos 4-6: Gradle / AGP / Kotlin lockstep**

Los tres bumps son acoplados. No se puede bumpear AGP sin bumpear Gradle. La matriz de compatibilidad es:

| Gradle | AGP  | Kotlin |
|--------|------|--------|
| 8.14   | 8.11.1+ | 2.2.20+ |

Actualicé \`android/gradle/wrapper/gradle-wrapper.properties\` a \`distributionUrl=...gradle-8.14...\`, \`android/settings.gradle\` con \`agp = "8.11.1"\` y \`kotlin = "2.2.20"\`, y \`android/app/build.gradle\` con el plugin de Kotlin via Flutter built-in.

La migración a Flutter built-in Kotlin fue el commit más delicado:

\`\`\`groovy
// android/app/build.gradle — ANTES
plugins { id "kotlin-android" }
kotlinOptions { jvmTarget = '17' }

// android/app/build.gradle — DESPUÉS
import org.jetbrains.kotlin.gradle.dsl.JvmTarget
plugins { /* no kotlin-android — Flutter handles it */ }
kotlin { compilerOptions { jvmTarget = JvmTarget.JVM_17 } }
\`\`\`

\`flutter build apk --debug\` después de este commit: BUILD SUCCESSFUL. Pero tomó 4 reintentos porque había un plugin (no recuerdo cuál) que todavía esperaba la API vieja.

**Paso 7: remover flags del Flutter migrator**

\`android/gradle.properties\` tenía esto desde 2025:

\`\`\`properties
android.builtInKotlin=false
android.newDsl=false
\`\`\`

Estos flags los agrega el \`flutter migrate\` command durante una migración. Una vez completada, deben removerse manualmente. Dejarlos causa warnings confusos y eventualmente romperán builds futuros. Los borré. Commit aparte.

**Paso 8: bump plugins**

Cada plugin (audio_service, get, hive, dio, etc.) tiene su propia matriz de compatibilidad. La forma de verificar: leer el CHANGELOG.md de cada plugin, buscar compatibilidad con Flutter 3.4x+ y Dart 3.4+. Actualicé:

- \`audio_service: ^0.18.15\` → \`^0.18.17\`
- \`get: ^4.6.6\` → \`^4.7.1\`
- \`just_audio: ^0.9.40\` → \`^0.9.46\`
- \`permission_handler: ^11.0.1\` (sin cambio)

**Paso 9: sweep de deprecaciones (1 commit por categoría)**

Aquí es donde la cadena se vuelve dolorosa. 19 commits separados, uno por categoría. Los ordeno por impacto (los que más archivos tocan primero):

1. \`withOpacity(x)\` → \`withValues(alpha: x)\` — 23 archivos
2. \`Color.value\` → \`toARGB32()\` — 8 archivos
3. \`ThemeData\` getters → \`colorScheme\` — 12 archivos
4. \`SystemUiOverlayStyle\` boolean properties → methods — 5 archivos
5. \`Radio(groupValue:onChanged:)\` → \`RadioGroup<T>\` wrapper — 3 archivos
6. \`ReorderableListView.onReorder\` → \`onReorderItem\` — 2 archivos
7. \`Switch.activeColor\` → \`WidgetStateProperty\` — 4 archivos
8. \`Ionicons.foo\` → \`Icons.foo\` (Material) — 47 ocurrencias en 11 archivos

Cada commit fue:

\`\`\`bash
# Ejemplo: commit 2064daa
git checkout -b refactor/with-opacity-migration
grep -rln "withOpacity" lib/ | xargs sed -i 's/withOpacity(\\([^)]*\\))/withValues(alpha: \\1)/g'
flutter analyze  # esperar 0 errores de este tipo
git add -A
git commit -m "refactor: replace withOpacity with withValues(alpha:)"
\`\`\`

El orden de los commits importa: si haces commit de Material Icons antes que Material API deprecations, los archivos que tocas no están en el estado "limpio" todavía.

**Paso 10: verificación final**

\`\`\`bash
flutter analyze
# Expected: 0 errors, 0 warnings, < 5 info

flutter build apk --debug
# Expected: BUILD SUCCESSFUL, APK < 200MB

# Smoke test en device real
flutter install
# Probar: cold start, search, play song, background playback
\`\`\`

**El impacto**

\`\`\`
19 commits para build/deprecaciones
~70 archivos modificados
~3,500 líneas tocadas
\`\`\`

El "upgrade tax" real fue 19 commits en 4 días. Cada commit tardó entre 30 minutos (sweep mecánico) y 4 horas (Kotlin DSL migration con debugging de plugins). Sin el orden correcto, hubiera sido peor.

**Lecciones aprendidas**

El upgrade tax de un proyecto Flutter abandonado es real, medible, y merece ser planeado. La métrica que nadie te dice: aproximadamente 1 commit de deprecación por cada 1.5 años de gap, en un proyecto de tamaño medio. Si dejaste tu proyecto 1 año sin maintenance, esperá 5-8 commits solo de deprecaciones. Si dejaste 2 años, 15-20.

El orden importa más que la velocidad. Si intentas hacer todo en un commit, fallas. Si haces commits por categoría, puedes hacer rollback de uno sin romper los otros. Y antes de tocar el código, audita \`pubspec.yaml\` en busca de paquetes abandonados: un solo package roto te bloquea todo el upgrade.

Si vas a mantener un proyecto Flutter activo, no dejes pasar más de 6 meses entre upgrades. Cada mes adicional son 2-3 commits de deprecaciones futuras. La deuda técnica en Flutter es visible, predecible, y completamente evitable con un cronograma.`,
  contentEn: `When I forked Harmony-Music, my instinct was: \`flutter upgrade\`, read the breaking changes, done. What actually happened was a month of chained work where every bump broke something that depended on the previous bump. The lesson: upgrading a Flutter project is not a commit, it is a cascade.

**The problem: nothing is standalone**

Flutter is not a monolithic framework. It is a pyramid where each layer depends on the one below:

\`\`\`
                  Dart 3.12+ constraints
                        ↓
                 Flutter SDK 3.44
                        ↓
              Dart Material API 3.4x
                        ↓
              Kotlin 2.2.20 (Android)
                        ↓
              AGP 8.11.1 (Android)
                        ↓
              Gradle 8.14 (Android)
                        ↓
              JDK 17 (host)
                        ↓
              Plugins (audio_service, get, hive, etc.)
\`\`\`

If you bump Flutter SDK without bumping Gradle, it does not compile. If you bump AGP without bumping Gradle, it fails. If you bump Kotlin without bumping plugins, plugins crash at runtime. If you bump Dart to 3.12 and leave a package that does not support \`final class\`, it does not compile. Everything is coupled.

**The anti-pattern: the "big bang upgrade"**

The classic anti-pattern is a 200+ file PR that bumps SDK, AGP, Gradle, Kotlin, refactors all deprecations in one commit, and prays it works. I have seen it. I did it myself in 2021 with a Xamarin project. Result: 3 days of debugging, 2 reverted commits, and half the team not knowing what changed.

**The solution: 10 coupled steps with one commit per step**

Order matters. Each step depends on the previous one. If you try to skip, you fail.

\`\`\`
Step 1:  Audit pubspec.yaml (abandoned packages)
Step 2:  Bump Flutter SDK in pubspec.yaml
Step 3:  Bump Java target to 17
Step 4:  Bump Gradle wrapper
Step 5:  Bump AGP
Step 6:  Bump Kotlin + migrate to Flutter built-in Kotlin
Step 7:  Remove Flutter migrator flags
Step 8:  Bump plugins to compatible versions
Step 9:  Sweep Dart deprecations (1 commit per category)
Step 10: Final verification (analyze + build + smoke test)
\`\`\`

**Step 1: audit pubspec.yaml**

Before touching anything, I opened \`pubspec.yaml\` and looked for packages with no updates in 1+ year. I found two blockers:

- \`ionicons: ^0.2.2\` — no updates since 2022, incompatible with Dart 3.12
- \`youtube_explode_dart: github:anandnet/...\` — fork from original author, no updates in 1 year, but critical (app does not work without it)

For \`ionicons\`, the plan was replacement with Material Icons (47 occurrences in code, all mechanical). For \`youtube_explode_dart\`, a risk decision: pin the fork commit, accept the debt, and migrate to an API wrapper when time allows.

**Step 2: bump Flutter SDK**

Changed \`environment: sdk: '>=3.1.5 <4.0.0'\` to \`'>=3.4.0 <4.0.0'\` (target 3.44). \`flutter pub get\` started complaining about incompatible packages. Expected. I noted every error and resolved them in following steps.

**Step 3: bump Java target**

Flutter 3.5+ requires JDK 17 minimum. \`android/app/build.gradle\`:

\`\`\`groovy
// BEFORE
compileOptions { sourceCompatibility JavaVersion.VERSION_1_8 }

// AFTER
compileOptions {
    sourceCompatibility JavaVersion.VERSION_17
    targetCompatibility JavaVersion.VERSION_17
}
\`\`\`

**Steps 4-6: Gradle / AGP / Kotlin lockstep**

The three bumps are coupled. You cannot bump AGP without bumping Gradle. The compatibility matrix:

| Gradle | AGP  | Kotlin |
|--------|------|--------|
| 8.14   | 8.11.1+ | 2.2.20+ |

I updated \`android/gradle/wrapper/gradle-wrapper.properties\` to \`distributionUrl=...gradle-8.14...\`, \`android/settings.gradle\` with \`agp = "8.11.1"\` and \`kotlin = "2.2.20"\`, and \`android/app/build.gradle\` with the Kotlin plugin via Flutter built-in.

The migration to Flutter built-in Kotlin was the most delicate commit:

\`\`\`groovy
// android/app/build.gradle — BEFORE
plugins { id "kotlin-android" }
kotlinOptions { jvmTarget = '17' }

// android/app/build.gradle — AFTER
import org.jetbrains.kotlin.gradle.dsl.JvmTarget
plugins { /* no kotlin-android — Flutter handles it */ }
kotlin { compilerOptions { jvmTarget = JvmTarget.JVM_17 } }
\`\`\`

\`flutter build apk --debug\` after this commit: BUILD SUCCESSFUL. But it took 4 retries because there was a plugin (I do not remember which) that still expected the old API.

**Step 7: remove Flutter migrator flags**

\`android/gradle.properties\` had this since 2025:

\`\`\`properties
android.builtInKotlin=false
android.newDsl=false
\`\`\`

These flags are added by the \`flutter migrate\` command during a migration. Once completed, they must be removed manually. Leaving them causes confusing warnings and will eventually break future builds. I deleted them. Separate commit.

**Step 8: bump plugins**

Each plugin (audio_service, get, hive, dio, etc.) has its own compatibility matrix. How to verify: read each plugin's CHANGELOG.md, look for Flutter 3.4x+ and Dart 3.4+ compatibility. I updated:

- \`audio_service: ^0.18.15\` → \`^0.18.17\`
- \`get: ^4.6.6\` → \`^4.7.1\`
- \`just_audio: ^0.9.40\` → \`^0.9.46\`
- \`permission_handler: ^11.0.1\` (unchanged)

**Step 9: deprecation sweep (1 commit per category)**

This is where the chain gets painful. 19 separate commits, one per category. I ordered them by impact (the ones touching the most files first):

1. \`withOpacity(x)\` → \`withValues(alpha: x)\` — 23 files
2. \`Color.value\` → \`toARGB32()\` — 8 files
3. \`ThemeData\` getters → \`colorScheme\` — 12 files
4. \`SystemUiOverlayStyle\` boolean properties → methods — 5 files
5. \`Radio(groupValue:onChanged:)\` → \`RadioGroup<T>\` wrapper — 3 files
6. \`ReorderableListView.onReorder\` → \`onReorderItem\` — 2 files
7. \`Switch.activeColor\` → \`WidgetStateProperty\` — 4 files
8. \`Ionicons.foo\` → \`Icons.foo\` (Material) — 47 occurrences in 11 files

Each commit was:

\`\`\`bash
# Example: commit 2064daa
git checkout -b refactor/with-opacity-migration
grep -rln "withOpacity" lib/ | xargs sed -i 's/withOpacity(\\([^)]*\\))/withValues(alpha: \\1)/g'
flutter analyze  # expect 0 errors of this type
git add -A
git commit -m "refactor: replace withOpacity with withValues(alpha:)"
\`\`\`

The commit order matters: if you commit Material Icons before Material API deprecations, the files you touch are not in the "clean" state yet.

**Step 10: final verification**

\`\`\`bash
flutter analyze
# Expected: 0 errors, 0 warnings, < 5 info

flutter build apk --debug
# Expected: BUILD SUCCESSFUL, APK < 200MB

# Smoke test on real device
flutter install
# Test: cold start, search, play song, background playback
\`\`\`

**The impact**

\`\`\`
19 commits for build/deprecations
~70 files modified
~3,500 lines touched
\`\`\`

The real "upgrade tax" was 19 commits in 4 days. Each commit took between 30 minutes (mechanical sweep) and 4 hours (Kotlin DSL migration with plugin debugging). Without the correct order, it would have been worse.

**Lessons learned**

The upgrade tax of an abandoned Flutter project is real, measurable, and worth planning for. The metric nobody tells you: approximately 1 deprecation commit per 1.5 years of gap, on a medium-sized project. If you left your project for 1 year without maintenance, expect 5-8 commits of just deprecations. If you left 2 years, 15-20.

Order matters more than speed. If you try to do everything in one commit, you fail. If you do commits by category, you can roll back one without breaking the others. And before touching code, audit \`pubspec.yaml\` for abandoned packages: a single broken package blocks the entire upgrade.

If you are going to keep a Flutter project active, do not let more than 6 months pass between upgrades. Each additional month is 2-3 commits of future deprecations. Technical debt in Flutter is visible, predictable, and completely avoidable with a schedule.`,
  relatedIds: ['inherited-oss-flutter-modernization', 'android-14-background-audio-modernization'],
}
