# Preparar y compilar KTBFX con Expo

KTBFX está configurado como proyecto Expo con EAS Build. La configuración conserva estos identificadores:

- Expo owner: `freddiv1117`
- Expo slug: `ktbfx`
- EAS project ID: `6435b9cd-e388-49dc-9b59-eb75517f0036`
- Android application ID: `com.ktbfx.app`
- iOS bundle ID: `com.ktbfx.app`

## 1. Requisitos

- Node.js 22 recomendado.
- npm.
- Cuenta Expo con acceso al proyecto KTBFX.
- Expo Go para pruebas compatibles o un development build para probar el cliente nativo.

## 2. Instalar y validar

Desde la raíz del repositorio:

```bash
npm install
npm run check:expo
npx expo config --json
```

Si Expo Doctor informa errores, corrige primero esos errores antes de compilar.

## 3. Probar en un teléfono

Para iniciar Metro:

```bash
npm start
```

Escanea el QR con Expo Go si la versión instalada de Expo Go admite el SDK del proyecto.

Para iniciar con Development Client:

```bash
npm run start:dev
```

El perfil development requiere que primero se compile e instale el development build en el teléfono.

## 4. Compilar Android

APK de pruebas para instalar directamente:

```bash
npm run build:android:apk
```

Android App Bundle para el flujo de Google Play:

```bash
npm run build:android:aab
```

## 5. Compilar iPhone

Build de producción para iOS:

```bash
npm run build:ios
```

Build para simulador iOS:

```bash
npm run build:ios:simulator
```

La instalación en un iPhone físico requiere las credenciales y el programa de Apple correspondientes. El simulador no produce una aplicación instalable en un iPhone real.

## 6. Cuenta y credenciales EAS

Inicia sesión antes de compilar:

```bash
npx eas-cli login
npx eas-cli whoami
```

EAS puede solicitar configurar las credenciales de firma la primera vez. No guardes contraseñas, tokens, keystores ni certificados privados en GitHub.

## 7. Perfiles disponibles

- `development`: cliente de desarrollo interno.
- `preview`: APK Android para pruebas internas.
- `ios-simulator`: aplicación para simulador iOS.
- `ios-device`: distribución interna para dispositivo iOS.
- `production`: Android AAB e iOS de producción.

Una compilación completada en EAS no publica automáticamente la app en Google Play ni en App Store. La publicación es un paso separado y requiere aprobación.

## Nota sobre versiones

El proyecto declara Expo SDK 58, React 19.3 y React Native 0.88. Comprueba las dependencias con `npm run check:expo` después de instalar. La configuración de EAS ya contiene el identificador del proyecto; no ejecutes `eas init` ni reemplaces ese ID salvo que vayas a vincular deliberadamente otro proyecto.
