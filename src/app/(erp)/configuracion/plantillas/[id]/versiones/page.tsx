"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Pencil, Plus, Send } from "lucide-react";
import { api } from "@/lib/api/client";
import { getApiErrorMessage } from "@/lib/api/errors";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { ErrorState } from "@/components/ui/states/ErrorState";
import { TableState } from "@/components/ui/states/TableState";
import { useSession } from "@/context/session";

type VersionStatus = "BORRADOR" | "EN_REVISION" | "APROBADA" | "PUBLICADA" | "OBSOLETA";

type FormatoVersion = {
  id: number;
  version: number;
  estado: VersionStatus;
  responsable: string | null;
  fecha_version: string | null;
  es_vigente?: boolean;
  configuracion_json?: {
    document_code?: string;
    title?: string;
    version_label?: string;
  } | null;
};

function availableTransitions(state: VersionStatus, esVigente?: boolean): VersionStatus[] {
  const transitions: Record<VersionStatus, VersionStatus[]> = {
    BORRADOR: ["EN_REVISION"],
    EN_REVISION: ["BORRADOR", "APROBADA"],
    APROBADA: ["EN_REVISION", "PUBLICADA"],
    PUBLICADA: esVigente ? [] : ["OBSOLETA"],
    OBSOLETA: [],
  };
  return transitions[state] ?? [];
}

function transitionActionLabel(target: VersionStatus): string {
  return {
    BORRADOR: "Devolver a borrador",
    EN_REVISION: "Enviar a revisión",
    APROBADA: "Aprobar",
    PUBLICADA: "Publicar",
    OBSOLETA: "Obsoletar",
  }[target];
}

type FormatoDocumental = {
  id: number;
  clave: string;
  nombre: string;
  tipo_documento: string;
};

type VersionForm = {
  fecha_version: string;
  responsable: string;
  codigo: string;
  nombre: string;
  version_label: string;
};

const emptyVersionForm = (): VersionForm => ({
  fecha_version: new Date().toISOString().slice(0, 10),
  responsable: "",
  codigo: "",
  nombre: "",
  version_label: "",
});

export default function VersionesFormatoPage() {
  const { can } = useSession();
  const canView = can("formatos.ver");
  const canCreate = can("formatos.versiones.crear");
  const canEditar = can("formatos.versiones.editar");
  const canPublicar = can("formatos.versiones.publicar");
  const params = useParams<{ id: string }>();
  const formatoId = Number(params.id);
  const [formato, setFormato] = useState<FormatoDocumental | null>(null);
  const [versiones, setVersiones] = useState<FormatoVersion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingVersion, setEditingVersion] = useState<FormatoVersion | null>(null);
  const [saving, setSaving] = useState(false);
  const [publishingId, setPublishingId] = useState<number | null>(null);
  const [formError, setFormError] = useState("");
  const [form, setForm] = useState<VersionForm>(emptyVersionForm);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [fmtRes, verRes] = await Promise.all([
        api.get<FormatoDocumental>(`/formatos-documentales/${formatoId}`),
        api.get<FormatoVersion[]>(`/formatos-documentales/${formatoId}/versiones`),
      ]);
      setFormato(fmtRes.data);
      setVersiones(verRes.data);
    } catch (cause) {
      setError(getApiErrorMessage(cause));
    } finally {
      setLoading(false);
    }
  }, [formatoId]);

  useEffect(() => {
    if (canView && Number.isInteger(formatoId)) {
      const id = setTimeout(() => void loadData(), 0);
      return () => clearTimeout(id);
    }
  }, [canView, formatoId, loadData]);

  if (!canView) {
    return null;
  }

  if (!Number.isInteger(formatoId) || formatoId < 1) {
    return (
      <div className="mx-auto max-w-3xl rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700 shadow-sm">
        El formato solicitado no es válido.
      </div>
    );
  }

  function openCreate() {
    setEditingVersion(null);
    setForm(emptyVersionForm());
    setFormError("");
    setFormOpen(true);
  }

  function openEdit(version: FormatoVersion) {
    setEditingVersion(version);
    setForm({
      fecha_version: version.fecha_version ? version.fecha_version.slice(0, 10) : "",
      responsable: version.responsable ?? "",
      codigo: version.configuracion_json?.document_code ?? "",
      nombre: version.configuracion_json?.title ?? "",
      version_label: version.configuracion_json?.version_label ?? "",
    });
    setFormError("");
    setFormOpen(true);
  }

  async function handleSaveVersion(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    if (!form.fecha_version || !form.responsable.trim()) {
      setFormError("Fecha de versión y responsable son obligatorios.");
      return;
    }
    const payload = {
      fecha_version: form.fecha_version,
      responsable: form.responsable.trim(),
      ...(form.codigo.trim() ? { codigo: form.codigo.trim() } : {}),
      ...(form.nombre.trim() ? { nombre: form.nombre.trim() } : {}),
      ...(form.version_label.trim() ? { version_label: form.version_label.trim() } : {}),
    };
    setSaving(true);
    try {
      if (editingVersion) {
        await api.put(
          `/formatos-documentales/${formatoId}/versiones/${editingVersion.id}`,
          payload,
        );
        setNotice(`Versión v${editingVersion.version} actualizada correctamente.`);
      } else {
        await api.post(`/formatos-documentales/${formatoId}/versiones`, payload);
        setNotice("Nueva versión creada en borrador.");
      }
      setFormOpen(false);
      setEditingVersion(null);
      setForm(emptyVersionForm());
      await loadData();
    } catch (cause) {
      setFormError(getApiErrorMessage(cause));
    } finally {
      setSaving(false);
    }
  }

  async function handleTransition(version: FormatoVersion, nextState: VersionStatus) {
    if (!canPublicar || publishingId !== null) return;
    setPublishingId(version.id);
    setActionError("");
    setNotice("");
    try {
      await api.post(
        `/formatos-documentales/${formatoId}/versiones/${version.id}/estado`,
        { estado: nextState },
      );
      setNotice(`Versión v${version.version} actualizada a ${nextState}.`);
      await loadData();
    } catch (cause) {
      setActionError(getApiErrorMessage(cause));
    } finally {
      setPublishingId(null);
    }
  }

  const estadoVariant = (estado: string): "success" | "warning" | "info" | "neutral" => {
    switch (estado) {
      case "PUBLICADA": return "success";
      case "BORRADOR": return "warning";
      case "OBSOLETA": return "neutral";
      default: return "info";
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <PageHeader
        title={`Versiones — ${formato?.nombre ?? "Formato"}`}
        description={
          <>
            Versiones del formato <code className="font-mono">{formato?.clave}</code> ({formato?.tipo_documento})
          </>
        }
        actions={
          <div className="flex flex-wrap gap-2">
            {canCreate ? (
              <Button type="button" onClick={openCreate}>
                <Plus className="h-4 w-4" aria-hidden /> Nueva versión
              </Button>
            ) : null}
            <Link href="/configuracion/plantillas">
              <Button variant="ghost">
                <ArrowLeft className="h-4 w-4" aria-hidden /> Volver a Plantillas
              </Button>
            </Link>
          </div>
        }
      />

      {notice ? (
        <p role="status" className="rounded-control bg-success-light px-4 py-3 text-sm font-medium text-success-foreground">
          {notice}
        </p>
      ) : null}
      {actionError ? (
        <p role="alert" className="rounded-control bg-error-light px-4 py-3 text-sm font-medium text-error-foreground">
          {actionError}
        </p>
      ) : null}

      {error ? (
        <ErrorState message={error} onRetry={() => void loadData()} />
      ) : formato ? (
        <>
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-surface-border text-left text-sm">
                <thead className="bg-background text-surface-foreground">
                  <tr>
                    <th className="px-4 py-3 font-semibold text-surface-subtle text-xs uppercase">Versión</th>
                    <th className="px-4 py-3 font-semibold text-surface-subtle text-xs uppercase">Estado</th>
                    <th className="px-4 py-3 font-semibold text-surface-subtle text-xs uppercase">Responsable</th>
                    <th className="px-4 py-3 font-semibold text-surface-subtle text-xs uppercase">Código / Etiqueta</th>
                    <th className="px-4 py-3 font-semibold text-surface-subtle text-xs uppercase">Fecha versión</th>
                    <th className="px-4 py-3 font-semibold text-surface-subtle text-xs uppercase">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-border/60 bg-surface">
                  {loading ? (
                    <TableState colSpan={6} message="Cargando versiones..." loading />
                  ) : versiones.length === 0 ? (
                    <TableState colSpan={6} message="No hay versiones registradas para este formato." />
                  ) : (
                    versiones.map((v) => (
                      <tr key={v.id} className="text-surface-foreground hover:bg-background/60 transition-colors">
                        <td className="px-4 py-3 font-mono text-sm font-semibold">v{v.version}</td>
                        <td className="px-4 py-3">
                          <Badge variant={estadoVariant(v.estado)}>{v.estado}</Badge>
                        </td>
                        <td className="px-4 py-3">{v.responsable ?? "—"}</td>
                        <td className="px-4 py-3 text-xs text-surface-subtle">
                          {[v.configuracion_json?.document_code, v.configuracion_json?.version_label]
                            .filter(Boolean)
                            .join(" · ") || "—"}
                        </td>
                        <td className="px-4 py-3 text-surface-subtle text-sm">
                          {v.fecha_version ?? "—"}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-2">
                            {canEditar && v.estado === "BORRADOR" ? (
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                disabled={saving || publishingId !== null}
                                onClick={() => openEdit(v)}
                              >
                                <Pencil className="h-3.5 w-3.5" aria-hidden /> Editar
                              </Button>
                            ) : null}
                            {canPublicar
                              ? availableTransitions(v.estado, v.es_vigente).map((nextState) => (
                                  <Button
                                    key={nextState}
                                    type="button"
                                    variant={nextState === "PUBLICADA" ? "secondary" : "ghost"}
                                    size="sm"
                                    disabled={saving || publishingId !== null}
                                    onClick={() => void handleTransition(v, nextState)}
                                  >
                                    <Send className="h-3.5 w-3.5" aria-hidden />
                                    {publishingId === v.id
                                      ? "Actualizando..."
                                      : transitionActionLabel(nextState)}
                                  </Button>
                                ))
                              : null}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>

          {formOpen && (canCreate || canEditar) ? (
            <Modal
              open={formOpen}
              title={editingVersion ? `Editar versión v${editingVersion.version}` : "Nueva versión de formato"}
              onClose={() => { if (!saving) { setFormOpen(false); setEditingVersion(null); } }}
              size="lg"
            >
              <form onSubmit={handleSaveVersion} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Fecha de versión"
                    type="date"
                    required
                    value={form.fecha_version}
                    onChange={(e) => setForm((c) => ({ ...c, fecha_version: e.target.value }))}
                    error={formError && !form.fecha_version ? "Requerido" : undefined}
                  />
                  <Input
                    label="Responsable"
                    required
                    maxLength={255}
                    value={form.responsable}
                    onChange={(e) => setForm((c) => ({ ...c, responsable: e.target.value }))}
                    placeholder="Nombre del responsable"
                    error={formError && !form.responsable.trim() ? "Requerido" : undefined}
                  />
                  <Input
                    label="Código documental (opcional)"
                    maxLength={80}
                    value={form.codigo}
                    onChange={(e) => setForm((c) => ({ ...c, codigo: e.target.value }))}
                    placeholder="Ej. R-CM-07-2"
                  />
                  <Input
                    label="Etiqueta de versión (opcional)"
                    maxLength={20}
                    value={form.version_label}
                    onChange={(e) => setForm((c) => ({ ...c, version_label: e.target.value }))}
                    placeholder="Ej. 05"
                  />
                </div>
                <Input
                  label="Título del documento (opcional)"
                  maxLength={255}
                  value={form.nombre}
                  onChange={(e) => setForm((c) => ({ ...c, nombre: e.target.value }))}
                />
                {formError ? (
                  <p role="alert" className="text-sm text-error">{formError}</p>
                ) : null}
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="ghost" onClick={() => { setFormOpen(false); setEditingVersion(null); }} disabled={saving}>
                    Cancelar
                  </Button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-70"
                  >
                    {saving ? "Guardando..." : editingVersion ? "Guardar cambios" : "Crear versión"}
                  </button>
                </div>
              </form>
            </Modal>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
