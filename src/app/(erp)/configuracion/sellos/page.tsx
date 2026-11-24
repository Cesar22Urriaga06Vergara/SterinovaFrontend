"use client";

import { type FormEvent, useCallback, useEffect, useState } from "react";
import axios from "axios";
import { Plus } from "lucide-react";
import { api } from "@/lib/api/client";
import { useSession } from "@/context/session";
import { SealsTable, type SealRecord } from "./_components/SealsTable";
import { UploadSealDialog } from "./_components/UploadSealDialog";

function errorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const message: unknown = error.response?.data?.message;
    if (Array.isArray(message)) return message.join(" ");
    if (typeof message === "string") return message;
  }
  return fallback;
}

async function fetchSeals(): Promise<SealRecord[]> {
  const { data } = await api.get<SealRecord[]>("/sellos");
  return data;
}

export default function CertificationSealsPage() {
  const { can } = useSession();
  const [seals, setSeals] = useState<SealRecord[]>([]);
  const [imageUrls, setImageUrls] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingSeal, setEditingSeal] = useState<SealRecord | null>(null);
  const [name, setName] = useState("");
  const [license, setLicense] = useState("");
  const [appliesTo, setAppliesTo] = useState<string[]>([
    "COTIZACION:INDUSTRIAL_ETO", "COTIZACION:INSTITUCIONAL_ETO", "COTIZACION:INSTITUCIONAL_VAPOR",
    "COTIZACION:INSUMOS", "COTIZACION:LAVANDERIA", "COTIZACION:FARMACEUTICO", "COTIZACION:FABRICANTE",
  ]);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadSeals = useCallback(async () => {
    try {
      const data = await fetchSeals();
      setError("");
      setSeals(data);
    } catch (loadError) {
      setError(errorMessage(loadError, "No se pudieron cargar los sellos."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchSeals()
      .then((data) => {
        if (!active) return;
        setError("");
        setSeals(data);
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(errorMessage(loadError, "No se pudieron cargar los sellos."));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const createdUrls: string[] = [];
    Promise.all(seals.map(async (seal) => {
      try {
        const { data } = await api.get<Blob>(`/sellos/${seal.id}/imagen`, { responseType: "blob" });
        const objectUrl = URL.createObjectURL(data);
        createdUrls.push(objectUrl);
        return [seal.id, objectUrl] as const;
      } catch {
        return [seal.id, ""] as const;
      }
    })).then((entries) => {
      if (active) setImageUrls(Object.fromEntries(entries.filter(([, url]) => Boolean(url))));
    });
    return () => {
      active = false;
      createdUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [seals]);

  function openUpload() {
    setEditingSeal(null);
    setName("");
    setLicense("");
    setAppliesTo(["COTIZACION:INDUSTRIAL_ETO", "COTIZACION:INSTITUCIONAL_ETO", "COTIZACION:INSTITUCIONAL_VAPOR", "COTIZACION:INSUMOS", "COTIZACION:LAVANDERIA", "COTIZACION:FARMACEUTICO", "COTIZACION:FABRICANTE"]);
    setFile(null);
    setError("");
    setFormOpen(true);
  }

  function openEdit(seal: SealRecord) {
    setEditingSeal(seal);
    setName(seal.nombre_norma);
    setLicense(seal.numero_licencia);
    setAppliesTo(seal.aplica_a ?? []);
    setFile(null);
    setError("");
    setFormOpen(true);
  }

  async function uploadSeal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file && !editingSeal) {
      setError("Selecciona una imagen PNG, JPG o WEBP.");
      return;
    }
    if (!appliesTo.length) { setError("Selecciona al menos un tipo de documento."); return; }
    const formData = new FormData();
    formData.append("nombre_norma", name.trim());
    formData.append("numero_licencia", license.trim());
    formData.append("aplica_a", JSON.stringify(appliesTo));
    if (file) formData.append("imagen", file);

    setSaving(true);
    setError("");
    try {
      if (editingSeal) await api.patch(`/sellos/${editingSeal.id}`, formData);
      else {
        formData.append("orden", String(seals.length + 1));
        await api.post("/sellos", formData);
      }
      setNotice(editingSeal ? `Se actualizó el sello ${name.trim()}.` : `Se agregó el sello ${name.trim()}.`);
      setFormOpen(false);
      await loadSeals();
    } catch (uploadError) {
      setError(errorMessage(uploadError, "No se pudo cargar el sello."));
    } finally {
      setSaving(false);
    }
  }

  async function toggleSeal(seal: SealRecord) {
    setError("");
    setNotice("");
    try {
      await api.patch(`/sellos/${seal.id}`, { activo: !seal.activo });
      setNotice(`${seal.nombre_norma} quedó ${seal.activo ? "inactivo" : "activo"}.`);
      await loadSeals();
    } catch (toggleError) {
      setError(errorMessage(toggleError, "No se pudo cambiar el estado del sello."));
    }
  }

  async function moveSeal(sealId: number, direction: -1 | 1) {
    const ordered = [...seals].sort((a, b) => a.orden - b.orden || a.id - b.id);
    const currentIndex = ordered.findIndex((seal) => seal.id === sealId);
    const targetIndex = currentIndex + direction;
    if (currentIndex < 0 || targetIndex < 0 || targetIndex >= ordered.length) return;
    [ordered[currentIndex], ordered[targetIndex]] = [ordered[targetIndex], ordered[currentIndex]];
    setSaving(true);
    setError("");
    try {
      await Promise.all(ordered.map((seal, index) => api.patch(`/sellos/${seal.id}`, { orden: index + 1 })));
      setNotice(`Se actualizó el orden de ${ordered[targetIndex].nombre_norma}.`);
      await loadSeals();
    } catch (moveError) {
      setError(errorMessage(moveError, "No se pudo actualizar el orden."));
    } finally {
      setSaving(false);
    }
  }

  if (!can("sellos.ver")) {
    return <section className="mx-auto max-w-3xl rounded-xl border border-red-200 bg-white p-6 text-sm text-red-700 shadow-sm">Solo un administrador puede gestionar los sellos.</section>;
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-secondary">Administración</p>
          <h1 className="mt-1 text-3xl font-bold text-surface-foreground">Sellos de certificación</h1>
          <p className="mt-2 text-sm text-slate-600">Gestiona las imágenes, licencias y orden de los sellos documentales.</p>
        </div>
        <button type="button" onClick={openUpload} className="inline-flex items-center gap-2 rounded-lg bg-secondary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-secondary-hover">
          <Plus className="h-4 w-4" aria-hidden /> Subir Sello
        </button>
      </header>

      {error ? <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p> : null}
      {notice ? <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</p> : null}

      <SealsTable
        seals={seals}
        imageUrls={imageUrls}
        loading={loading}
        saving={saving}
        onMove={(id, direction) => void moveSeal(id, direction)}
        onToggle={(seal) => void toggleSeal(seal)}
        onEdit={openEdit}
      />

      {formOpen ? (
        <UploadSealDialog
          name={name}
          license={license}
          appliesTo={appliesTo}
          editing={Boolean(editingSeal)}
          currentImageUrl={editingSeal ? imageUrls[editingSeal.id] : undefined}
          file={file}
          saving={saving}
          error={error}
          onNameChange={setName}
          onLicenseChange={setLicense}
          onAppliesToChange={setAppliesTo}
          onFileChange={setFile}
          onSubmit={(event) => void uploadSeal(event)}
          onClose={() => setFormOpen(false)}
        />
      ) : null}
    </div>
  );
}
