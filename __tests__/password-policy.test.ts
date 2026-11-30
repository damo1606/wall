import { validateNewPassword, PASSWORD_MIN_LENGTH } from "@/lib/password-policy"

describe("validateNewPassword", () => {
  it("acepta una contraseña válida y distinta de la actual", () => {
    expect(validateNewPassword("vieja-clave-1", "nueva-clave-2")).toBeNull()
  })
  it(`rechaza menos de ${PASSWORD_MIN_LENGTH} caracteres`, () => {
    expect(validateNewPassword("vieja-clave-1", "corta")).toMatch(/al menos 8/)
  })
  it("rechaza repetir la contraseña actual", () => {
    expect(validateNewPassword("misma-clave", "misma-clave")).toMatch(/distinta/)
  })
  it("rechaza espacios al inicio o al final", () => {
    expect(validateNewPassword("vieja-clave-1", " nueva-clave")).toMatch(/espacios/)
  })
  it("rechaza más de 72 bytes (límite de bcrypt), contando acentos como 2 bytes", () => {
    expect(validateNewPassword("x", "a".repeat(72))).toBeNull()
    expect(validateNewPassword("x", "a".repeat(73))).toMatch(/72 bytes/)
    expect(validateNewPassword("x", "ñ".repeat(37))).toMatch(/72 bytes/)
  })
  it("el PATCH de admin (actual vacía) solo aplica longitud y espacios", () => {
    expect(validateNewPassword("", "clave-segura-1")).toBeNull()
  })
})
