// Reglas de contraseña compartidas por el cambio de contraseña (usuario) y el
// PATCH administrativo. Sin I/O para poder testearlas.

export const PASSWORD_MIN_LENGTH = 8
/** bcrypt ignora todo lo que pase de 72 bytes: más largo daría falsa seguridad. */
export const PASSWORD_MAX_BYTES = 72

/** Devuelve el mensaje de error, o null si la contraseña nueva es válida. */
export function validateNewPassword(current: string, next: string): string | null {
  if (typeof next !== "string" || next.length < PASSWORD_MIN_LENGTH) {
    return `La contraseña nueva debe tener al menos ${PASSWORD_MIN_LENGTH} caracteres`
  }
  if (new TextEncoder().encode(next).length > PASSWORD_MAX_BYTES) {
    return `La contraseña nueva no puede pasar de ${PASSWORD_MAX_BYTES} bytes`
  }
  if (next.trim() !== next) {
    return "La contraseña nueva no puede empezar ni terminar con espacios"
  }
  if (next === current) {
    return "La contraseña nueva debe ser distinta de la actual"
  }
  return null
}
