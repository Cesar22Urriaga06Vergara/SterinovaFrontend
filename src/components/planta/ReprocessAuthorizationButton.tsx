"use client";

import { FormEvent, useState } from "react";
import { api } from "@/lib/api/client";
import { Modal } from "@/components/ui/Modal";

export function ReprocessAuthorizationButton({ cycleId, area, onSuccess }: {
  cycleId: number;
  area: "calidad" | "planta";
  onSuccess: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [motivo, setMotivo] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const label = area === "calidad" ? "Autorizar en Calidad" : "Autorizar en Planta";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!motivo.trim() || saving) return;
    setSaving(true);
    setError("");
    try {
      await api.patch(`/${area}/ciclos/${cycleId}/autorizar-reproceso`, { motivo: motivo.trim() });
      setOpen(false);
      setMotivo("");
      onSuccess();
    } catch (cause) {
      const message = (cause as { response?: { data?: { message?: string | string[] } } }).response?.data?.message;
      setError(Array.isArray(message) ? message.join(". ") : message || "No se pudo autorizar el reproceso.");
    } finally {
      setSaving(false);
    }
  }

  return <>
    <button type="button" onClick={() => { setError(""); setOpen(true); }} className="rounded-control border border-secondary px-3 py-2 text-xs font-semibold text-secondary">
      {label}
    </button>
    <Modal open={open} title={label} description={`Ciclo #${cycleId}. Registre el motivo antes de autorizar el reproceso.`} onClose={() => { if (!saving) setOpen(false); }}>
      <form onSubmit={submit} className="space-y-4">
        <label className="block text-sm font-medium">Motivo
          <textarea required maxLength={2000} value={motivo} onChange={(event) => setMotivo(event.target.value)} className="mt-1 w-full rounded-control border border-surface-border p-3" rows={3} />
        </label>
        {error ? <p role="alert" className="text-sm text-error-foreground">{error}</p> : null}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={() => setOpen(false)} disabled={saving} className="rounded-control px-3 py-2 text-sm">Cancelar</button>
          <button type="submit" disabled={saving || !motivo.trim()} className="rounded-control bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-60">{saving ? "Guardando..." : "Autorizar"}</button>
        </div>
      </form>
    </Modal>
  </>;
}
