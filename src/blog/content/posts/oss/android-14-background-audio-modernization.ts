import type { BlogPost } from '../../../types'

export const android14BackgroundAudioModernization: Omit<BlogPost, 'readingTime'> = {
  id: 'android-14-background-audio-modernization',
  slug: 'android-14-audio-background-modernizacion',
  series: 'OSS Maintenance',
  seriesOrder: 5,
  title: 'Audio en background en Android 14+ cuando heredaste código de Android 9',
  titleEn: 'Background audio on Android 14+ when you inherited Android 9 code',
  date: '2026-06-26',
  tags: ['flutter', 'android', 'audio_service', 'jni', 'equalizer', 'background-audio', 'modernization', 'permissions'],
  category: 'arquitectura',
  featured: false,
  excerpt:
    'Una app de música que heredaste con código de Android 9 tiene tres problemas para correr en Android 14+: scoped storage mató Permission.storage, foreground service types son estrictos, y cualquier API nativa (como el equalizer) necesita un bridge JNI porque no hay package Dart. Acá está la solución completa: SDK-version-aware permissions, JNI para Equalizer, y la config de audio_service que mantiene la música viva en background.',
  excerptEn:
    'A music app you inherited with Android 9 code has three problems running on Android 14+: scoped storage killed Permission.storage, foreground service types are strict, and any native API (like the equalizer) needs a JNI bridge because there is no Dart package. Here is the complete solution: SDK-version-aware permissions, JNI for Equalizer, and the audio_service config that keeps the music alive in background.',
  content: `Una de las primeras cosas que noté cuando forké Harmony-Music fue que el código de permisos y audio background era de la era Android 9. La app "funcionaba" en Android 14+ por accidente — pero había tres bombas de tiempo esperando la primera oportunidad para romper.

**El problema: tres eras de Android en el mismo código**

\`lib/services/permission_service.dart\` tenía esto:

\`\`\`dart
// Código del autor original, circa 2019
var status = await Permission.storage.status;
if (status.isDenied) {
  await Permission.storage.request();
}
return status.isGranted;
\`\`\`

Esto funcionaba en Android 9 (API 28). En Android 10+ (API 29+), Google introdujo scoped storage, que cambió el significado de \`Permission.storage\`. En Android 11+ (API 30+), \`Permission.storage\` no existe para nada — tienes que usar \`Permission.manageExternalStorage\` con un flow especial de "All Files Access".

El resultado: la app no podía escribir descargas de canciones en Android 11+. En Android 13+ (API 33+), los media permissions se separaron en \`Permission.audio\`, \`Permission.video\`, \`Permission.images\`. En Android 14+ (API 34+), los foreground services requieren declarar el tipo (mediaPlayback, microphone, location, etc.) en el manifest.

**El anti-patrón: una rama de código para todos los SDKs**

El código viejo tenía un solo path: \`Permission.storage.request()\`. Cuando dejaba de funcionar en algún SDK, lo "arreglaban" agregando un if suelto en alguna parte del código, sin documentar. La densidad de bugs aumentaba con cada release de Android.

\`\`\`dart
// Anti-patrón: SDK checks dispersos
if (someCondition && sdkInt > 29 && someOtherCondition) { ... }
// Comentario: "esto lo arreglé para Pixel 5 con Android 11"
\`\`\`

Después de 3 años de parches así, la lógica de permisos era imposible de seguir.

**La solución: SDK-version-aware permissions centralizadas**

Reescribí \`permission_service.dart\` con un solo punto de entrada que decide qué pedir según SDK:

\`\`\`dart
class PermissionService {
  static Future<bool> getExtStoragePermission() async {
    if (GetPlatform.isDesktop) return Future.value(true);

    final sdkInt = SDKInt.Companion.getSDKInt();
    if (sdkInt < 30) {
      // Android 9 y anteriores: Permission.storage funciona
      var status = await Permission.storage.status;
      if (status.isDenied) {
        await [
          Permission.storage,
          Permission.accessMediaLocation,
          Permission.mediaLibrary,
        ].request();
      }
      return (await Permission.storage.status).isGranted;
    } else {
      // Android 10+: scoped storage
      if (!await Permission.manageExternalStorage.isGranted) {
        final permission = await Permission.manageExternalStorage.request();
        return permission.isGranted;
      }
      return true;
    }
  }
}
\`\`\`

El \`SDKInt.Companion.getSDKInt()\` viene del JNI bridge (siguiente sección). Es la única forma de tener el SDK int de Android en Dart sin pasar por un MethodChannel. Raro, pero funcional.

**Audio en background: AudioServiceConfig para Android 14+**

Android 14+ requiere que declares el tipo de foreground service en el AndroidManifest.xml Y que el config de audio_service coincida:

\`\`\`xml
<!-- android/app/src/main/AndroidManifest.xml -->
<service
    android:name="com.ryanheise.audioservice.AudioService"
    android:foregroundServiceType="mediaPlayback"
    android:exported="true"
    tools:ignore="Instantiatable">
    <intent-filter>
        <action android:name="androidx.media3.session.MediaSessionService"/>
        <action android:name="android.media.browse.MediaBrowserService"/>
    </intent-filter>
</service>
\`\`\`

Sin \`foregroundServiceType="mediaPlayback"\`, Android 14 mata la app cuando intenta ir a background. Es la primera línea de defensa.

Después, el \`AudioServiceConfig\` en Dart:

\`\`\`dart
static const _config = AudioServiceConfig(
  androidNotificationIcon: 'mipmap/ic_launcher_monochrome',
  androidNotificationChannelId: 'com.mycompany.myapp.audio',
  androidNotificationChannelName: 'Harmony Music Notification',
  androidNotificationOngoing: true,    // ← no dismissable durante playback
  androidStopForegroundOnPause: true,  // ← stops foreground cuando se pausa
  androidBrowsableRootExtras: { ... }, // ← para Android Auto browsing
);
AudioService.init<MyAudioHandler>(_builder, config: _config);
\`\`\`

\`androidNotificationOngoing: true\` significa que el usuario NO puede descartar la notificación con swipe. Es lo que esperas de un player de música: la notificación queda hasta que pausas o cierras la app. Si pones \`false\`, el usuario mata la música por accidente.

\`androidStopForegroundOnPause: true\` es la otra decisión clave: cuando el usuario pausa, el foreground service se detiene. Esto le dice a Android "no estoy haciendo nada en background, puedes matarme si necesitas memoria". Es el comportamiento correcto para batería.

**El JNI bridge: por qué no hay package Dart para el equalizer**

El equalizer de Android está en \`android.media.audiofx.Equalizer\`. Es una clase Java con métodos nativos. No hay un package Dart que la exponga. Hay dos opciones:

1. MethodChannel manual — escribir el código Java/Kotlin, escribir el código Dart, mantener ambos lados sincronizados
2. JNI con \`jni\` + \`jnigen\` — generar los bindings desde la clase Java/Kotlin existente

El autor original ya tenía un equalizer implementado via MethodChannel. Era 200 líneas de Kotlin + 150 líneas de Dart, sincronizadas a mano. Cuando algo cambiaba, se rompía en silencio.

Lo reemplacé con un bridge JNI usando \`jnigen\`, que lee la clase Java y genera los bindings Dart automáticamente:

\`\`\`dart
// lib/services/equalizer.dart
import 'package:jni/jni.dart';

class EqualizerService {
  static bool openEqualizer(int sessionId) {
    JObject activity = JObject.fromReference(Jni.getCurrentActivity());
    JObject context = JObject.fromReference(Jni.getCachedApplicationContext());
    final success = Equalizer().openEqualizer(sessionId, context, activity);
    return success;
  }
}

// jnigen lee com.mycompany.myapp.Equalizer.kt y genera los bindings Dart
// Cambios en Kotlin → regenerar bindings → no más drift
\`\`\`

El precio: agregas un step de generación de código al build. El beneficio: cero drift entre Kotlin y Dart. Si mañana cambia la firma de \`Equalizer.openEqualizer\`, el build falla inmediatamente, no en producción.

**El onTaskRemoved handler: ¿matar o continuar?**

Cuando el usuario swipea la app del recent apps tray, Android llama \`onTaskRemoved\`. La decisión: ¿seguir reproduciendo o parar? Depende de la preferencia del usuario y de la lógica de battery optimization.

\`\`\`dart
// audio_handler.dart
@override
Future<void> onTaskRemoved() async {
  if (await _userPrefs.shouldStopOnTaskRemoved()) {
    await super.onTaskRemoved();  // stops everything
  } else {
    // continuar reproducción (audio_service maneja el foreground service)
  }
}
\`\`\`

El default debería ser "continuar" para un music player (el usuario espera que la música siga cuando limpia las recientes). Pero algunos OEMs (Xiaomi, Huawei, OnePlus) matan agresivamente las apps en background — para esos usuarios, \`shouldStopOnTaskRemoved = true\` puede ser la única forma de evitar battery drain por música que "no debería estar sonando".

**El impacto**

\`\`\`
Permisos: funcionan en Android 9 → 14+
Audio background: estable en todas las versiones modernas
Equalizer: sin drift entre Kotlin y Dart (JNI)
Notificación: ongoing, no se mata por swipe
\`\`\`

El testing fue manual en 5 dispositivos físicos (Pixel 3 con Android 12, Pixel 6 con Android 14, Samsung A52 con Android 13, Xiaomi Redmi con Android 11, OnePlus 9 con Android 14). Cada uno con sus quirks de battery optimization.

**Lecciones aprendidas**

Una app de música para Android 14+ no es la misma app que para Android 9. Tres cosas son obligatorias: SDK-version-aware permissions en un solo lugar, \`foregroundServiceType="mediaPlayback"\` en el manifest, y un JNI bridge para cualquier API nativa sin package Dart.

El anti-patrón más común que veo: branches de SDK check dispersos por el código, cada uno con un comentario vago de cuándo se agregó. Centralizarlos en un \`PermissionService\` con un método por cada necesidad del usuario hace que el código sea mantenible por años.

Y la regla del JNI: si la API nativa cambia con frecuencia o tiene muchos métodos, usa \`jnigen\` para generar bindings. Si es estática y de 2-3 métodos, MethodChannel manual está bien. La diferencia es cuánto te dolerá cuando cambies la firma de un método.`,
  contentEn: `One of the first things I noticed when I forked Harmony-Music was that the permission and background audio code was from the Android 9 era. The app "worked" on Android 14+ by accident — but there were three time bombs waiting for the first chance to break.

**The problem: three Android eras in the same code**

\`lib/services/permission_service.dart\` had this:

\`\`\`dart
// Original author's code, circa 2019
var status = await Permission.storage.status;
if (status.isDenied) {
  await Permission.storage.request();
}
return status.isGranted;
\`\`\`

This worked on Android 9 (API 28). On Android 10+ (API 29+), Google introduced scoped storage, which changed the meaning of \`Permission.storage\`. On Android 11+ (API 30+), \`Permission.storage\` does not exist at all — you have to use \`Permission.manageExternalStorage\` with a special "All Files Access" flow.

The result: the app could not write song downloads on Android 11+. On Android 13+ (API 33+), media permissions split into \`Permission.audio\`, \`Permission.video\`, \`Permission.images\`. On Android 14+ (API 34+), foreground services require declaring the type (mediaPlayback, microphone, location, etc.) in the manifest.

**The anti-pattern: one code path for all SDKs**

The old code had a single path: \`Permission.storage.request()\`. When it stopped working on some SDK, they "fixed" it by adding a loose if somewhere in the code, without documentation. The bug density increased with each Android release.

\`\`\`dart
// Anti-pattern: scattered SDK checks
if (someCondition && sdkInt > 29 && someOtherCondition) { ... }
// Comment: "fixed this for Pixel 5 with Android 11"
\`\`\`

After 3 years of patches like this, the permission logic was impossible to follow.

**The solution: centralized SDK-version-aware permissions**

I rewrote \`permission_service.dart\` with a single entry point that decides what to ask for based on SDK:

\`\`\`dart
class PermissionService {
  static Future<bool> getExtStoragePermission() async {
    if (GetPlatform.isDesktop) return Future.value(true);

    final sdkInt = SDKInt.Companion.getSDKInt();
    if (sdkInt < 30) {
      // Android 9 and below: Permission.storage works
      var status = await Permission.storage.status;
      if (status.isDenied) {
        await [
          Permission.storage,
          Permission.accessMediaLocation,
          Permission.mediaLibrary,
        ].request();
      }
      return (await Permission.storage.status).isGranted;
    } else {
      // Android 10+: scoped storage
      if (!await Permission.manageExternalStorage.isGranted) {
        final permission = await Permission.manageExternalStorage.request();
        return permission.isGranted;
      }
      return true;
    }
  }
}
\`\`\`

The \`SDKInt.Companion.getSDKInt()\` comes from the JNI bridge (next section). It is the only way to have the Android SDK int in Dart without going through a MethodChannel. Weird, but functional.

**Background audio: AudioServiceConfig for Android 14+**

Android 14+ requires you to declare the foreground service type in AndroidManifest.xml AND that the audio_service config matches:

\`\`\`xml
<!-- android/app/src/main/AndroidManifest.xml -->
<service
    android:name="com.ryanheise.audioservice.AudioService"
    android:foregroundServiceType="mediaPlayback"
    android:exported="true"
    tools:ignore="Instantiatable">
    <intent-filter>
        <action android:name="androidx.media3.session.MediaSessionService"/>
        <action android:name="android.media.browse.MediaBrowserService"/>
    </intent-filter>
</service>
\`\`\`

Without \`foregroundServiceType="mediaPlayback"\`, Android 14 kills the app when it tries to go to background. It is the first line of defense.

Then the \`AudioServiceConfig\` in Dart:

\`\`\`dart
static const _config = AudioServiceConfig(
  androidNotificationIcon: 'mipmap/ic_launcher_monochrome',
  androidNotificationChannelId: 'com.mycompany.myapp.audio',
  androidNotificationChannelName: 'Harmony Music Notification',
  androidNotificationOngoing: true,    // ← not dismissable during playback
  androidStopForegroundOnPause: true,  // ← stops foreground when paused
  androidBrowsableRootExtras: { ... }, // ← for Android Auto browsing
);
AudioService.init<MyAudioHandler>(_builder, config: _config);
\`\`\`

\`androidNotificationOngoing: true\` means the user CANNOT dismiss the notification with a swipe. It is what you expect from a music player: the notification stays until you pause or close the app. If you set \`false\`, the user kills the music by accident.

\`androidStopForegroundOnPause: true\` is the other key decision: when the user pauses, the foreground service stops. This tells Android "I am not doing anything in background, you can kill me if you need memory". It is the correct behavior for battery.

**The JNI bridge: why there is no Dart package for the equalizer**

The Android equalizer lives at \`android.media.audiofx.Equalizer\`. It is a Java class with native methods. There is no Dart package that exposes it. There are two options:

1. Manual MethodChannel — write the Java/Kotlin code, write the Dart code, keep both sides in sync
2. JNI with \`jni\` + \`jnigen\` — generate bindings from the existing Java/Kotlin class

The original author already had an equalizer implemented via MethodChannel. It was 200 lines of Kotlin + 150 lines of Dart, manually synced. When something changed, it broke silently.

I replaced it with a JNI bridge using \`jnigen\`, which reads the Java class and generates the Dart bindings automatically:

\`\`\`dart
// lib/services/equalizer.dart
import 'package:jni/jni.dart';

class EqualizerService {
  static bool openEqualizer(int sessionId) {
    JObject activity = JObject.fromReference(Jni.getCurrentActivity());
    JObject context = JObject.fromReference(Jni.getCachedApplicationContext());
    final success = Equalizer().openEqualizer(sessionId, context, activity);
    return success;
  }
}

// jnigen reads com.mycompany.myapp.Equalizer.kt and generates Dart bindings
// Changes in Kotlin → regenerate bindings → no more drift
\`\`\`

The cost: you add a code generation step to the build. The benefit: zero drift between Kotlin and Dart. If \`Equalizer.openEqualizer\`'s signature changes tomorrow, the build fails immediately, not in production.

**The onTaskRemoved handler: kill or continue?**

When the user swipes the app from the recent apps tray, Android calls \`onTaskRemoved\`. The decision: keep playing or stop? Depends on user preference and battery optimization logic.

\`\`\`dart
// audio_handler.dart
@override
Future<void> onTaskRemoved() async {
  if (await _userPrefs.shouldStopOnTaskRemoved()) {
    await super.onTaskRemoved();  // stops everything
  } else {
    // continue playback (audio_service handles the foreground service)
  }
}
\`\`\`

The default should be "continue" for a music player (the user expects music to keep playing when they clear recents). But some OEMs (Xiaomi, Huawei, OnePlus) aggressively kill background apps — for those users, \`shouldStopOnTaskRemoved = true\` may be the only way to avoid battery drain from music that "should not be playing".

**The impact**

\`\`\`
Permissions: work on Android 9 → 14+
Background audio: stable on all modern versions
Equalizer: no drift between Kotlin and Dart (JNI)
Notification: ongoing, not killed by swipe
\`\`\`

Testing was manual on 5 physical devices (Pixel 3 with Android 12, Pixel 6 with Android 14, Samsung A52 with Android 13, Xiaomi Redmi with Android 11, OnePlus 9 with Android 14). Each with its own battery optimization quirks.

**Lessons learned**

A music app for Android 14+ is not the same app as for Android 9. Three things are mandatory: SDK-version-aware permissions in one place, \`foregroundServiceType="mediaPlayback"\` in the manifest, and a JNI bridge for any native API without a Dart package.

The most common anti-pattern I see: scattered SDK check branches throughout the code, each with a vague comment about when it was added. Centralizing them in a \`PermissionService\` with one method per user need makes the code maintainable for years.

And the JNI rule: if the native API changes frequently or has many methods, use \`jnigen\` to generate bindings. If it is static and 2-3 methods, manual MethodChannel is fine. The difference is how much it will hurt when you change a method signature.`,
  relatedIds: ['inherited-oss-flutter-modernization', 'flutter-cross-platform-audio-architecture', 'flutter-build-modernization-upgrade-mountain'],
}
