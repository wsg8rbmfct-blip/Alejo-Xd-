# ALIAN ULTRA — Proyecto Android Nativo (Kotlin + Jetpack Compose)

Proyecto Android nativo completo, listo para abrir en **Android Studio** o compilar con **Gradle / GitHub Actions** y generar la APK instalable (`app-debug.apk`).

## Especificaciones
- **Plataforma:** Android 10+ (`minSdk = 29`, `targetSdk = 35`, `compileSdk = 35`)
- **Lenguaje:** Kotlin 2.0.21
- **Interfaz:** Jetpack Compose + Material 3 (tema negro puro OLED `#000000` + rojo `#E11D2E`)
- **Almacenamiento local:** Jetpack DataStore + `kotlinx.serialization`
- **Shizuku real:** `dev.rikka.shizuku:api:13.1.5` y `dev.rikka.shizuku:provider:13.1.5`
- **Superposición real sobre otras apps:** `FloatingOverlayService` con `WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY`
- **Selector real de Free Fire:** `AppSelectorManager` usando `PackageManager` (`com.dts.freefireth`, `com.dts.freefiremax` y juegos instalados)
- **Icono personalizado:** Adaptive icon en `res/mipmap-anydpi-v26/` + vectores en `res/drawable/`

## Estructura principal
- `app/src/main/AndroidManifest.xml` — Permisos, `<queries>` para Free Fire/Shizuku, `ShizukuProvider` y `FloatingOverlayService`.
- `app/src/main/java/com/alianultra/app/MainActivity.kt` — Ciclo de vida, listeners reales de Shizuku y navegación Compose.
- `app/src/main/java/com/alianultra/app/model/Models.kt` — Perfiles, retícula, zonas táctiles y estados reales.
- `app/src/main/java/com/alianultra/app/data/` — `LocalProfileStore.kt` (DataStore) y `SensitivityProfileCodec.kt` (códigos `ALIAN-...`).
- `app/src/main/java/com/alianultra/app/system/` — `ShizukuManager.kt`, `WirelessAdbManager.kt`, `AppSelectorManager.kt`.
- `app/src/main/java/com/alianultra/app/overlay/FloatingOverlayService.kt` — Menú flotante arrastrable y retícula visual.
- `app/src/main/java/com/alianultra/app/ui/screens/` — Pantallas Compose: Panel, Sensibilidad X/Y, Overlay, Perfiles, Shizuku/ADB y Ajustes.
- `app/src/test/java/com/alianultra/app/SensitivityProfileCodecTest.kt` — Pruebas unitarias JUnit.

## Cómo compilar la APK

### Opción 1: Android Studio (Recomendado)
1. Descomprime `ALIAN-ULTRA-Android-Kotlin.zip`.
2. Abre Android Studio y selecciona **Open** → carpeta `ALIAN-ULTRA`.
3. Espera a que termine la sincronización de Gradle (JDK 17).
4. Ve a **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
5. La APK instalable aparecerá en:
   `app/build/outputs/apk/debug/app-debug.apk`

### Opción 2: Línea de comandos (Gradle)
```bash
gradle testDebugUnitTest
gradle assembleDebug
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

### Opción 3: GitHub Actions (sin instalar Android Studio)
1. Sube el contenido de esta carpeta a un repositorio de GitHub.
2. El workflow `.github/workflows/build-apk.yml` ejecutará las pruebas y generará el artefacto descargable `ALIAN-ULTRA-debug-apk`.

## Lista de verificación en teléfono Android real
1. Instalar `app-debug.apk` y abrir **ALIAN ULTRA**.
2. Comprobar que el **Panel** muestra fabricante, modelo y versión real de Android.
3. Verificar **Selector de juegos**: muestra si Free Fire / Free Fire MAX están instalados y permite abrirlos.
4. Ajustar **Eje X / Eje Y**, cerrar y reabrir la app → confirmar persistencia local (DataStore).
5. Ir a **Overlay → Conceder permiso** → aceptar *Mostrar sobre otras aplicaciones* → iniciar menú flotante y confirmar que aparece encima de Free Fire.
6. Ir a **Shizuku** → comprobar estado real (`Instalado`, `Servicio iniciado`, `Permiso concedido`) y abrir Shizuku.
7. Ir a **Depuración inalámbrica** → verificar lectura real y botón *Opciones de desarrollador*.

## Integridad
ALIAN ULTRA no incluye autoaim, macros de disparo, trampas ni modificaciones no autorizadas de Free Fire.
