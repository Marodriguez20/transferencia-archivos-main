/*
 * Este archivo contiene la configuración de la API.
 * La IP y puerto se configuran ahora en el archivo .env
 * 
 * Para cambiar la IP:
 * 1. Copia .env.example a .env (si no existe)
 * 2. Edita .env y cambia API_HOST por tu IP local
 * 3. Puedes encontrar tu IP con: ipconfig (Windows) o ifconfig (Mac/Linux)
 */

// Valores por defecto si no existe .env
const DEFAULT_HOST = '192.168.1.13';
const DEFAULT_PORT = '3000';

// Intentar leer desde variables de entorno (necesita react-native-dotenv o expo-constants)
// Por ahora usamos valores por defecto - considera instalar react-native-dotenv para producción
const API_HOST = process.env.API_HOST || DEFAULT_HOST;
const API_PORT = process.env.API_PORT || DEFAULT_PORT;

export const API_URL = `http://${API_HOST}:${API_PORT}`;

// Exportar también el host y puerto por separado si se necesitan
export const API_CONFIG = {
  host: API_HOST,
  port: API_PORT,
  baseUrl: API_URL,
};
