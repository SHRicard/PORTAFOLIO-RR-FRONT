import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'rr.admin.token';
// Marca sin huella: permite saber si hay sesión guardada sin abrir el sensor.
const SESSION_FLAG_KEY = 'rr.admin.session';

// El token se cifra con una llave del Keystore de Android que solo se libera con la huella.
// Si se agrega una huella nueva al celular, Android invalida la llave y la sesión se pierde.
const FINGERPRINT_OPTIONS: SecureStore.SecureStoreOptions = {
  requireAuthentication: true,
  authenticationPrompt: 'Confirmá con tu huella para entrar al panel',
};

export function canUseFingerprint(): boolean {
  return SecureStore.canUseBiometricAuthentication();
}

export async function hasStoredSession(): Promise<boolean> {
  return (await SecureStore.getItemAsync(SESSION_FLAG_KEY)) === '1';
}

/** Guarda el JWT con huella. Abre el sensor; si se cancela, lanza error. */
export async function storeSession(token: string): Promise<void> {
  await SecureStore.setItemAsync(TOKEN_KEY, token, FINGERPRINT_OPTIONS);
  await SecureStore.setItemAsync(SESSION_FLAG_KEY, '1');
}

/**
 * Abre el sensor y devuelve el JWT. `null` = no hay sesión o la llave se invalidó.
 * `prompt` cambia el texto del sensor (ej. para confirmar una acción en vez de entrar).
 */
export async function readSession(prompt?: string): Promise<string | null> {
  return SecureStore.getItemAsync(TOKEN_KEY, prompt ? { ...FINGERPRINT_OPTIONS, authenticationPrompt: prompt } : FINGERPRINT_OPTIONS);
}

export type FingerprintCheck = 'ok' | 'unavailable' | 'failed';

/**
 * Pide la huella para confirmar una acción (ej. borrar). Reusa el token guardado:
 * si el sensor no lo libera (cancelado, huella incorrecta o llave invalidada), no se confirma.
 */
export async function confirmWithFingerprint(prompt: string): Promise<FingerprintCheck> {
  if (!canUseFingerprint()) return 'unavailable';
  try {
    return (await readSession(prompt)) ? 'ok' : 'failed';
  } catch {
    return 'failed';
  }
}

export async function clearSession(): Promise<void> {
  await SecureStore.deleteItemAsync(TOKEN_KEY, FINGERPRINT_OPTIONS);
  await SecureStore.deleteItemAsync(SESSION_FLAG_KEY);
}

/** Lee `exp` del JWT sin verificar la firma (la firma la verifica el back en cada pedido). */
export function isTokenExpired(token: string): boolean {
  const payload = token.split('.')[1];
  if (!payload) return true;

  try {
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
    const claims: unknown = JSON.parse(atob(padded));
    if (typeof claims === 'object' && claims !== null && 'exp' in claims && typeof claims.exp === 'number') {
      return claims.exp * 1000 <= Date.now();
    }
    return false;
  } catch {
    return true;
  }
}
