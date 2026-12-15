import type { BlogPost } from '../../../types'

export const youtubeInnertubeApiResilience: Omit<BlogPost, 'readingTime'> = {
  id: 'youtube-innertube-api-resilience',
  slug: 'youtube-innertube-api-resiliencia',
  series: 'OSS Maintenance',
  seriesOrder: 3,
  title: 'Cuando tu app depende de una API que no controlas: reverse-engineering YouTube Music',
  titleEn: 'When your app depends on an API you don\'t control: reverse-engineering YouTube Music',
  date: '2026-06-26',
  tags: ['flutter', 'youtube', 'innertube', 'api-resilience', 'debugging', 'logging', 'resilience'],
  category: 'arquitectura',
  featured: false,
  excerpt:
    'Harmony-Music no usa la API oficial de YouTube. Usa InnerTube, la API interna que YouTube Music expone a su propia web app, reverse-engineered desde hace años. Cuando YouTube cambia el formato de respuesta (sin changelog, sin docs, sin warning), 24 de 25 resultados de búsqueda caen en buckets huérfanos. Acá está la historia de reescribir el bucketing, clasificar por pageType, y construir un ResponseRecorder para diff offline.',
  excerptEn:
    'Harmony-Music does not use the official YouTube API. It uses InnerTube, the internal API that YouTube Music exposes to its own web app, reverse-engineered for years. When YouTube changes the response format (no changelog, no docs, no warning), 24 of 25 search results fall into orphan buckets. Here is the story of rewriting the bucketing, classifying by pageType, and building a ResponseRecorder for offline diff.',
  content: `La decisión más controversial de Harmony-Music es que no usa la YouTube Data API oficial. No usa OAuth, no tiene quota, no respeta ninguna TOS. Usa InnerTube: la API interna que YouTube Music expone a su propia web app, documentada a fuerza bruta por la comunidad durante años.

Es frágil por diseño. Pero es lo que permite que la app funcione sin login, sin API key del usuario, y sin pagar.

**El problema: una API que cambia sin avisar**

InnerTube no tiene versión. No tiene changelog. No tiene deprecation policy. YouTube puede cambiar el shape de cualquier respuesta un martes a las 3am, y tu app se entera cuando un usuario reporta "la búsqueda no muestra nada".

El caso concreto: a fines de mayo 2026, YouTube Music cambió el formato de respuesta de búsqueda. La estructura anterior era "shelves" (secciones con título como "Songs", "Albums", "Artists"):

\`\`\`json
{
  "contents": {
    "tabRenderer": {
      "content": {
        "sectionListRenderer": {
          "contents": [
            { "shelfRenderer": { "title": "Songs", ... } },
            { "shelfRenderer": { "title": "Albums", ... } },
            { "shelfRenderer": { "title": "Artists", ... } }
          ]
        }
      }
    }
  }
}
\`\`\`

El nuevo formato es "flat items" — una lista plana donde cada elemento puede ser un \`musicCardShelfRenderer\` (canción), un \`itemSectionRenderer\` (álbum), un \`musicResponsiveListItemRenderer\` (artista), o un wrapper. Sin títulos de sección. Sin grouping.

\`\`\`json
{
  "contents": {
    "tabRenderer": {
      "content": {
        "sectionListRenderer": {
          "contents": [
            { "musicCardShelfRenderer": { ... } },
            { "itemSectionRenderer": { ... } },
            { "musicResponsiveListItemRenderer": { ... } },
            { "musicCardShelfRenderer": { ... } }
          ]
        }
      }
    }
  }
}
\`\`\`

El código viejo esperaba shelves con título. Cuando llegó el formato nuevo, solo 1 de 25 resultados matcheaba el patrón esperado. Los otros 24 caían en un bucket genérico \`_orphan_*\` y la UI mostraba una pantalla casi vacía.

**El anti-patrón: parsear por posición o por título**

El código original tenía algo así:

\`\`\`dart
// FRÁGIL: depende de títulos que YouTube puede cambiar o eliminar
if (shelf.title == "Songs") {
  songs.addAll(shelf.items);
} else if (shelf.title == "Albums") {
  albums.addAll(shelf.items);
} else if (shelf.title == "Artists") {
  artists.addAll(shelf.items);
}
\`\`\`

Esto es frágil por diseño. Depende de:

1. Que YouTube mantenga títulos en inglés
2. Que YouTube mantenga exactamente esos strings
3. Que YouTube mantenga la estructura de shelves
4. Que YouTube no traduzca los títulos

Cualquiera de los 4 cambios rompe el código.

**La solución: clasificación por pageType + ResponseRecorder**

Dos cambios. Uno táctico, otro estratégico.

**Cambio táctico: reescribir bucketing por pageType**

YouTube incluye en cada item un campo \`pageType\` que es un signal estable del TIPO de contenido:

- \`MUSIC_PAGE_TYPE_ALBUM\` → álbum
- \`MUSIC_PAGE_TYPE_ARTIST\` → artista
- \`MUSIC_PAGE_TYPE_PLAYLIST\` → playlist
- canciones: detectables por \`musicResponsiveListItemRenderer\` con \`overlay.musicItemThumbnailOverlayRenderer\`

Reescribí el bucketing para iterar la lista plana y clasificar por \`pageType\` en lugar de por posición de shelf:

\`\`\`dart
void bucketSearchResults(List<dynamic> flatItems) {
  for (final item in flatItems) {
    final pageType = extractPageType(item);
    switch (pageType) {
      case 'MUSIC_PAGE_TYPE_ALBUM':
        albums.add(parseAlbum(item));
        if (albums.length >= 10) break;  // cap por bucket
      case 'MUSIC_PAGE_TYPE_ARTIST':
        artists.add(parseArtist(item));
        if (artists.length >= 10) break;
      case 'MUSIC_PAGE_TYPE_PLAYLIST':
        playlists.add(parsePlaylist(item));
        if (playlists.length >= 10) break;
      default:
        // intentar detectar canciones por shape
        if (looksLikeSong(item)) songs.add(parseSong(item));
    }
  }
}
\`\`\`

El cap de 10 por bucket es deliberado: evita que un solo tipo sature la UI, y limita el costo de parseo si YouTube duplica items.

**Cambio estratégico: ResponseRecorder para diff offline**

El fix táctico resolvió el problema inmediato. Pero sin observabilidad, el próximo cambio de InnerTube me iba a agarrar igual. Construí un \`ResponseRecorder\` que escribe cada respuesta cruda a disco:

\`\`\`dart
class ResponseRecorder {
  final String sessionId;
  final Directory sessionDir;

  void recordResponse(String endpoint, String requestBody, String responseBody) {
    final timestamp = DateTime.now().millisecondsSinceEpoch;
    final file = File('\${sessionDir.path}/\${timestamp}_\${endpoint.replaceAll("/", "_")}.json');
    file.writeAsStringSync(jsonEncode({
      'endpoint': endpoint,
      'request': requestBody,
      'response': responseBody,
      'timestamp': timestamp,
    }));
  }
}
\`\`\`

El recorder se integra como Dio interceptor. Cada request a \`music.youtube.com/youtubei/v1/*\` queda persistido. Cuando un usuario reporta "la búsqueda no anda", puedo pedirle que me envíe su carpeta de recordings, hacer diff contra una sesión que sí funcionaba, y ver exactamente qué cambió.

\`\`\`
session_2026-05-28_works/
  ├── 170000_search.json  ← shape viejo
  └── 170100_album.json

session_2026-06-15_broken/
  ├── 180000_search.json  ← shape nuevo
  └── 180100_album.json

diff:
  search.json → "sectionListRenderer.contents" ahora es flat
                sin "shelfRenderer" en absoluto
                "musicCardShelfRenderer" reemplaza a "shelfRenderer"
\`\`\`

Este recorder fue la pieza que me hizo darme cuenta de la magnitud del cambio. Sin él, habría leído logs con payloads truncados de 200 caracteres y adivinado.

**El impacto**

Antes: 1 de 25 resultados visibles, pantalla casi vacía, sin idea de qué había cambiado.

Después:

- 100% de resultados bucketed correctamente (con cap de 10 por categoría)
- Cambio de shape visible en diff de recordings
- Tiempo de diagnóstico: de "días" a "minutos" (abrir carpeta, diff, ver cambio)
- Recorder permite debuggear sin pedirle al usuario que instale debug builds

**Lecciones aprendidas**

Cuando tu app depende de una API que no controlas, los "fixes" sin observabilidad son temporales. Sí, clasificar por \`pageType\` resolvió el problema inmediato. Pero la inversión que más rindió fue el ResponseRecorder: me dio la capacidad de ver el cambio, no solo de reaccionar a él. Si vas a integrar con una API no documentada (InnerTube, scraping de cualquier web grande, etc.), construí el recorder ANTES del primer fix. La primera vez que InnerTube cambie de nuevo, te va a ahorrar horas.

Y la regla que aplica: nunca parsees por posición o por string de UI (títulos, labels). Siempre por un signal estable del schema (\`pageType\`, \`type\`, enums del backend). Los strings visibles son la primera cosa que cambia cuando alguien i18n el sistema o hace un rename cosmético.`,
  contentEn: `The most controversial decision in Harmony-Music is that it does not use the official YouTube Data API. No OAuth, no quota, no TOS compliance. It uses InnerTube: the internal API that YouTube Music exposes to its own web app, reverse-engineered by the community for years.

It is fragile by design. But it is what allows the app to work without login, without user API keys, and without payment.

**The problem: an API that changes without warning**

InnerTube has no version. No changelog. No deprecation policy. YouTube can change the shape of any response on a Tuesday at 3am, and your app finds out when a user reports "search shows nothing".

The concrete case: in late May 2026, YouTube Music changed the search response format. The previous structure was "shelves" (sections with title like "Songs", "Albums", "Artists"):

\`\`\`json
{
  "contents": {
    "tabRenderer": {
      "content": {
        "sectionListRenderer": {
          "contents": [
            { "shelfRenderer": { "title": "Songs", ... } },
            { "shelfRenderer": { "title": "Albums", ... } },
            { "shelfRenderer": { "title": "Artists", ... } }
          ]
        }
      }
    }
  }
}
\`\`\`

The new format is "flat items" — a flat list where each element can be a \`musicCardShelfRenderer\` (song), an \`itemSectionRenderer\` (album), a \`musicResponsiveListItemRenderer\` (artist), or a wrapper. No section titles. No grouping.

\`\`\`json
{
  "contents": {
    "tabRenderer": {
      "content": {
        "sectionListRenderer": {
          "contents": [
            { "musicCardShelfRenderer": { ... } },
            { "itemSectionRenderer": { ... } },
            { "musicResponsiveListItemRenderer": { ... } },
            { "musicCardShelfRenderer": { ... } }
          ]
        }
      }
    }
  }
}
\`\`\`

The old code expected shelves with title. When the new format arrived, only 1 of 25 results matched the expected pattern. The other 24 fell into a generic \`_orphan_*\` bucket and the UI showed an almost empty screen.

**The anti-pattern: parsing by position or title**

The original code had something like this:

\`\`\`dart
// FRAGILE: depends on titles YouTube can change or remove
if (shelf.title == "Songs") {
  songs.addAll(shelf.items);
} else if (shelf.title == "Albums") {
  albums.addAll(shelf.items);
} else if (shelf.title == "Artists") {
  artists.addAll(shelf.items);
}
\`\`\`

This is fragile by design. It depends on:

1. YouTube keeping titles in English
2. YouTube keeping exactly those strings
3. YouTube keeping the shelves structure
4. YouTube not translating the titles

Any of the 4 changes breaks the code.

**The solution: pageType classification + ResponseRecorder**

Two changes. One tactical, one strategic.

**Tactical change: rewrite bucketing by pageType**

YouTube includes a \`pageType\` field in each item that is a stable signal of the TYPE of content:

- \`MUSIC_PAGE_TYPE_ALBUM\` → album
- \`MUSIC_PAGE_TYPE_ARTIST\` → artist
- \`MUSIC_PAGE_TYPE_PLAYLIST\` → playlist
- songs: detectable by \`musicResponsiveListItemRenderer\` with \`overlay.musicItemThumbnailOverlayRenderer\`

I rewrote the bucketing to iterate the flat list and classify by \`pageType\` instead of by shelf position:

\`\`\`dart
void bucketSearchResults(List<dynamic> flatItems) {
  for (final item in flatItems) {
    final pageType = extractPageType(item);
    switch (pageType) {
      case 'MUSIC_PAGE_TYPE_ALBUM':
        albums.add(parseAlbum(item));
        if (albums.length >= 10) break;  // cap per bucket
      case 'MUSIC_PAGE_TYPE_ARTIST':
        artists.add(parseArtist(item));
        if (artists.length >= 10) break;
      case 'MUSIC_PAGE_TYPE_PLAYLIST':
        playlists.add(parsePlaylist(item));
        if (playlists.length >= 10) break;
      default:
        // try to detect songs by shape
        if (looksLikeSong(item)) songs.add(parseSong(item));
    }
  }
}
\`\`\`

The cap of 10 per bucket is deliberate: it prevents a single type from saturating the UI, and limits parsing cost if YouTube duplicates items.

**Strategic change: ResponseRecorder for offline diff**

The tactical fix solved the immediate problem. But without observability, the next InnerTube change would have caught me the same way. I built a \`ResponseRecorder\` that writes every raw response to disk:

\`\`\`dart
class ResponseRecorder {
  final String sessionId;
  final Directory sessionDir;

  void recordResponse(String endpoint, String requestBody, String responseBody) {
    final timestamp = DateTime.now().millisecondsSinceEpoch;
    final file = File('\${sessionDir.path}/\${timestamp}_\${endpoint.replaceAll("/", "_")}.json');
    file.writeAsStringSync(jsonEncode({
      'endpoint': endpoint,
      'request': requestBody,
      'response': responseBody,
      'timestamp': timestamp,
    }));
  }
}
\`\`\`

The recorder integrates as a Dio interceptor. Every request to \`music.youtube.com/youtubei/v1/*\` gets persisted. When a user reports "search is broken", I can ask them to send me their recordings folder, diff it against a working session, and see exactly what changed.

\`\`\`
session_2026-05-28_works/
  ├── 170000_search.json  ← old shape
  └── 170100_album.json

session_2026-06-15_broken/
  ├── 180000_search.json  ← new shape
  └── 180100_album.json

diff:
  search.json → "sectionListRenderer.contents" is now flat
                no "shelfRenderer" at all
                "musicCardShelfRenderer" replaces "shelfRenderer"
\`\`\`

This recorder was the piece that made me realize the magnitude of the change. Without it, I would have read logs with 200-character truncated payloads and guessed.

**The impact**

Before: 1 of 25 visible results, almost empty screen, no idea what had changed.

After:

- 100% of results bucketed correctly (with cap of 10 per category)
- Shape changes visible in recordings diff
- Diagnosis time: from "days" to "minutes" (open folder, diff, see change)
- Recorder enables debugging without asking the user to install debug builds

**Lessons learned**

When your app depends on an API you do not control, "fixes" without observability are temporary. Yes, classifying by \`pageType\` solved the immediate problem. But the best-returning investment was the ResponseRecorder: it gave me the ability to SEE the change, not just react to it. If you are going to integrate with an undocumented API (InnerTube, scraping any large web, etc.), build the recorder BEFORE the first fix. The first time InnerTube changes again, it will save you hours.

And the rule that applies: never parse by position or by UI string (titles, labels). Always by a stable schema signal (\`pageType\`, \`type\`, backend enums). Visible strings are the first thing that changes when someone i18n's the system or makes a cosmetic rename.`,
  relatedIds: ['inherited-oss-flutter-modernization', 'flutter-cross-platform-audio-architecture'],
}
