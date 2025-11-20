# App React Native - Transferencia de Archivos

Cliente móvil para transferir archivos a tu servidor local.

## Instalación

```bash
npm install
```

## Configuración

### Importante: Configurar IP del Servidor

Edita `constants/Api.ts` y cambia la IP por la de tu computadora:

```typescript
const YOUR_COMPUTER_IP = '192.168.1.13'; // ⬅️ CAMBIA ESTO
```

**Cómo encontrar tu IP:**
- Windows: Abre CMD y ejecuta `ipconfig` (busca IPv4 Address)
- Mac: Abre Terminal y ejecuta `ifconfig | grep inet`
- Linux: Ejecuta `ip addr`

## Ejecutar la App

```bash
npm start
```

Luego:
1. Instala "Expo Go" en tu móvil desde la App Store o Play Store
2. Escanea el código QR que aparece en la terminal
3. ¡Listo!

## Requisitos

- Node.js 20.15.1 o superior
- Expo CLI (se instala automáticamente con las dependencias)
- Móvil con iOS o Android
- App "Expo Go" instalada en el móvil
- Servidor corriendo en tu red local

## Pantallas

### Files Screen
- Ver todos los archivos subidos
- Descargar archivos
- Eliminar archivos
- Refrescar lista

### Upload Screen
- Seleccionar archivos del dispositivo
- Subir archivos al servidor
- Ver progreso de subida

## Solución de Problemas

### "No se pudieron cargar los archivos"
- Verifica que el servidor esté corriendo
- Confirma que la IP en `Api.ts` sea correcta
- Asegúrate de estar en la misma red WiFi

### Error al subir archivos
- Verifica permisos de almacenamiento en tu móvil
- Confirma que el archivo no sea mayor a 50MB
- Verifica conexión a internet/WiFi

## Dependencias Principales

- Expo ~54.0
- React Native 0.81.5
- React Navigation
- Expo Document Picker

## Scripts Disponibles

- `npm start` - Iniciar servidor de desarrollo
- `npm run android` - Abrir en emulador Android
- `npm run ios` - Abrir en simulador iOS
- `npm run web` - Abrir en navegador