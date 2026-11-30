export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { supabaseServer } from "@/lib/supabase";
import { verifyToken, SESSION_COOKIE } from "@/lib/auth";
import { comprobarLimite, registrarFallo, limpiarLimite } from "@/lib/rate-limit";
import { validateNewPassword } from "@/lib/password-policy";

const BCRYPT_ROUNDS = 12;

// Cambio de contraseña del usuario con sesión iniciada.
// Exige la contraseña actual (una cookie robada no basta para cambiarla) y
// aplica el mismo limitador que el login, por usuario, contra fuerza bruta de
// la contraseña actual. La sesión sigue válida tras el cambio.
export async function POST(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  let userId: string;
  try {
    if (!token) throw new Error("sin cookie");
    userId = (await verifyToken(token)).sub;
  } catch {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const { currentPassword, newPassword } = await request.json().catch(() => ({}));
  if (typeof currentPassword !== "string" || typeof newPassword !== "string" || !currentPassword || !newPassword) {
    return NextResponse.json({ error: "Faltan la contraseña actual o la nueva" }, { status: 400 });
  }

  const invalid = validateNewPassword(currentPassword, newPassword);
  if (invalid) return NextResponse.json({ error: invalid }, { status: 400 });

  const clave = `password-change|${userId}`;
  const limite = comprobarLimite(clave);
  if (!limite.permitido) {
    return NextResponse.json(
      { error: `Demasiados intentos fallidos. Reinténtalo en ${limite.esperaSegundos} s.` },
      { status: 429, headers: { "Retry-After": String(limite.esperaSegundos) } },
    );
  }

  const db = supabaseServer();
  const { data: user, error } = await db
    .from("app_users")
    .select("id, password_hash")
    .eq("id", userId)
    .maybeSingle();
  if (error || !user) {
    return NextResponse.json({ error: "No se encontró el usuario" }, { status: 404 });
  }

  if (!(await bcrypt.compare(currentPassword, user.password_hash))) {
    registrarFallo(clave);
    return NextResponse.json({ error: "La contraseña actual no es correcta" }, { status: 400 });
  }

  const password_hash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
  const { error: upErr } = await db.from("app_users").update({ password_hash }).eq("id", userId);
  if (upErr) {
    return NextResponse.json({ error: "No se pudo guardar la contraseña" }, { status: 500 });
  }

  limpiarLimite(clave);
  return NextResponse.json({ ok: true });
}
