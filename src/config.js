import AsyncStorage from '@react-native-async-storage/async-storage';

// Ejemplo de IP local para desarrollo mediante hotspot
export const DEFAULT_LOCAL_IP = '172.18.28.183';
export const DEFAULT_SERVER_URL = 'https://tourlocal.onrender.com';
const PREVIOUS_DEFAULT_LOCAL_IP = '10.191.47.44';

let activeIp = DEFAULT_SERVER_URL;

// Cargar IP personalizada persistente al iniciar
const ipInitialization = AsyncStorage.getItem('CUSTOM_SERVER_IP')
  .then((stored) => {
    if (stored && stored.trim()) {
      const savedIp = stored.trim();
      activeIp =
        savedIp === PREVIOUS_DEFAULT_LOCAL_IP
          ? DEFAULT_SERVER_URL
          : savedIp;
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
  const clean = newIp.trim().replace(/\/+$/, '');
  if (!clean) return;
  activeIp = clean;
  try {
    await AsyncStorage.setItem('CUSTOM_SERVER_IP', clean);
  } catch (error) {
    console.warn('No se pudo guardar la dirección del servidor:', error);
  }
}

/**
 * Restablece la IP a la predeterminada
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
    return activeIp;
  }
  const host = activeIp.replace(/:\d+$/, '');
  return `http://${host}:3000`;
}

export async function getApiBaseUrlAsync() {
  await ipInitialization;
  return getApiBaseUrl();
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
  API_URL,
};
