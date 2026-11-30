"use client";

import { useState } from "react";
import { PASSWORD_MIN_LENGTH } from "@/lib/password-policy";

const inputClass =
  "bg-bg border border-border text-text px-3 py-2 text-sm tracking-widest focus:outline-none focus:border-accent transition-colors";

export default function CuentaPage() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setDone(false);
    if (next !== confirm) {
      setError("La confirmación no coincide con la contraseña nueva");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: current, newPassword: next }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        setDone(true);
        setCurrent(""); setNext(""); setConfirm("");
      } else {
        setError(json.error ?? "No se pudo cambiar la contraseña");
      }
    } catch {
      setError("Error de red. Inténtalo de nuevo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-bg px-4 py-10">
      <div className="w-full max-w-sm mx-auto">
        <div className="mb-6">
          <div className="text-accent font-bold text-xl tracking-[0.3em] mb-1">CUENTA</div>
          <div className="text-muted text-xs tracking-widest">CAMBIAR CONTRASEÑA</div>
        </div>

        <form onSubmit={handleSubmit} className="border border-border bg-surface p-8 flex flex-col gap-5">
          <div className="flex flex-col gap-1">
            <label htmlFor="current" className="text-[10px] text-muted tracking-widest font-bold">CONTRASEÑA ACTUAL</label>
            <input id="current" type="password" value={current} onChange={(e) => setCurrent(e.target.value)}
              className={inputClass} autoComplete="current-password" required />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="next" className="text-[10px] text-muted tracking-widest font-bold">CONTRASEÑA NUEVA</label>
            <input id="next" type="password" value={next} onChange={(e) => setNext(e.target.value)}
              className={inputClass} autoComplete="new-password" minLength={PASSWORD_MIN_LENGTH} required />
            <span className="text-[10px] text-muted tracking-wide">Mínimo {PASSWORD_MIN_LENGTH} caracteres.</span>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="confirm" className="text-[10px] text-muted tracking-widest font-bold">CONFIRMAR CONTRASEÑA NUEVA</label>
            <input id="confirm" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)}
              className={inputClass} autoComplete="new-password" minLength={PASSWORD_MIN_LENGTH} required />
          </div>

          {error && <div role="alert" className="text-red-500 text-xs tracking-widest text-center">{error}</div>}
          {done && <div role="status" className="text-emerald-500 text-xs tracking-widest text-center">Contraseña actualizada.</div>}

          <button type="submit" disabled={loading}
            className="bg-accent text-white py-2 text-sm font-bold tracking-widest hover:opacity-80 disabled:opacity-40 transition-opacity mt-1">
            {loading ? "..." : "GUARDAR"}
          </button>
        </form>
      </div>
    </div>
  );
}
