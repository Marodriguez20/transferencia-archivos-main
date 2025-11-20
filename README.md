COMO EJECUTAR EL PROYECTO

REQUISITOS
- Node.js version 18 o superior
- npm
- Dispositivo movil con Expo Go instalado
- Computadora y movil en la misma red WiFi

INSTALACION

1. Instalar dependencias del servidor
cd server
npm install

2. Instalar dependencias de la aplicacion
cd react-native-app
npm install

CONFIGURACION

1. Crear archivo .env en carpeta server con este contenido:
PORT=3000
HOST=0.0.0.0
MAX_FILE_SIZE=104857600
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

2. Obtener tu IP local
En Windows ejecutar: ipconfig
Buscar la IP en "Adaptador de Ethernet" o "Adaptador de LAN inalambrica WiFi"
Ejemplo: 192.168.1.13

3. Crear archivo .env en carpeta react-native-app con este contenido:
API_URL=http://TU_IP_LOCAL:3000

Reemplazar TU_IP_LOCAL con la IP que obtuviste en el paso anterior
Ejemplo: API_URL=http://192.168.1.13:3000

EJECUCION

1. Iniciar el servidor
Abrir una terminal PowerShell
cd server
npm start

Debe aparecer: Server running on http://0.0.0.0:3000

2. Iniciar la aplicacion movil
Abrir otra terminal PowerShell
cd react-native-app
npx expo start

Se mostrara un codigo QR

3. Conectar desde el movil
Abrir Expo Go en tu dispositivo
Escanear el codigo QR que aparece en la terminal
La aplicacion se cargara automaticamente

FUNCIONALIDADES
- Subir archivos hasta 100MB
- Ver archivos en lista o cuadricula
- Buscar archivos por nombre
- Ordenar archivos por nombre, fecha o tamano
- Descargar archivos
- Eliminar archivos

SOLUCION DE PROBLEMAS

Si el servidor no inicia:
Get-Process -Name node | Stop-Process -Force
Luego volver a ejecutar npm start

Si la app no se conecta al servidor:
- Verificar que ambos dispositivos esten en la misma red WiFi
- Verificar que la IP en el archivo .env sea correcta
- Verificar que el servidor este ejecutandose

Si falla la subida de archivos:
- Verificar que el archivo no supere los 100MB
- Verificar conexion de red estable
