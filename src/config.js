import AsyncStorage from '@react-native-async-storage/async-storage';

// Ejemplo de IP local para desarrollo mediante hotspot
export const DEFAULT_LOCAL_IP = '172.18.28.183';
export const DEFAULT_SERVER_URL = 'https://tourlocal.onrender.com';
const LEGACY_LOCAL_IPS = new Set([
  '10.191.47.44',
  '172.18.28.183',
  '192.168.0.37',
]);

let activeIp = DEFAULT_SERVER_URL;

// Cargar IP personalizada persistente al iniciar (migrando IPs locales antiguas a Render)
const ipInitialization = AsyncStorage.getItem('CUSTOM_SERVER_IP')
  .then(async (stored) => {
    if (stored && stored.trim()) {
      const savedIp = stored.trim().replace(/\/+$/, '');
      if (LEGACY_LOCAL_IPS.has(savedIp)) {
        activeIp = DEFAULT_SERVER_URL;
        await AsyncStorage.removeItem('CUSTOM_SERVER_IP').catch(() => {});
      } else {
        activeIp = savedIp;
      }
    }
  })
  .catch((error) => {
    console.warn('No se pudo cargar la IP del servidor guardada:', error);
  });

/**
 * Obtiene la dirección del servidor configurado
 */
export function getCurrentIp() {
  return activeIp;
}

/**
 * Guarda una URL completa o una IP local en memoria y almacenamiento persistente
 */
export async function setCustomIp(newIp) {
  if (!newIp) return;
  let clean = newIp.trim().replace(/\/+$/, '');
  if (!clean) return;
  if (/onrender\.com$/i.test(clean) && !/^https?:\/\//i.test(clean)) {
    clean = `https://${clean}`;
  }
  activeIp = clean;
  try {
    await AsyncStorage.setItem('CUSTOM_SERVER_IP', clean);
  } catch (error) {
    console.warn('No se pudo guardar la dirección del servidor:', error);
  }
}

/**
 * Restablece la IP a la predeterminada (Render)
 */
export async function resetToDefaultIp() {
  activeIp = DEFAULT_SERVER_URL;
  try {
    await AsyncStorage.removeItem('CUSTOM_SERVER_IP');
  } catch (error) {
    console.warn('No se pudo restablecer la dirección del servidor:', error);
  }
}

/**
 * Resuelve la URL base de la API según la dirección activa
 */
export function getApiBaseUrl() {
  if (/^https?:\/\//i.test(activeIp)) {
    return activeIp.replace(/\/+$/, '');
  }
  if (/\.onrender\.com/i.test(activeIp)) {
    return `https://${activeIp.replace(/^https?:\/\//i, '').replace(/:\d+$/, '').replace(/\/+$/, '')}`;
  }
  const host = activeIp.replace(/:\d+$/, '');
  return `http://${host}:3000`;
}

export async function getApiBaseUrlAsync() {
  await ipInitialization;
  return getApiBaseUrl();
}

/**
 * Despierta el servidor en Render de forma silenciosa al abrir la app
 */
export async function wakeUpServer() {
  try {
    const baseUrl = await getApiBaseUrlAsync();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 75000);
    await fetch(`${baseUrl}/api/health`, { signal: controller.signal });
    clearTimeout(timer);
  } catch {
    // Silencioso: solo sirve para ir despertando la instancia de Render
  }
}

export const API_URL = getApiBaseUrl();

export default {
  DEFAULT_LOCAL_IP,
  DEFAULT_SERVER_URL,
  getCurrentIp,
  setCustomIp,
  resetToDefaultIp,
  getApiBaseUrl,
  getApiBaseUrlAsync,
  wakeUpServer,
  API_URL,
};
