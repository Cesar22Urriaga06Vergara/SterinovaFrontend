"use client";

import { FormEvent, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { api } from "@/lib/api/client";
import { getApiErrorMessage } from "@/lib/api/errors";
import { useSession } from "@/context/session";
import type { ProtocoloVersion } from "@/lib/types/operational";
import type { OrdenServicio } from "@/lib/types/logistica";
import type { CicloEsterilizacion, MetodoEsterilizacion } from "@/lib/types/planta";

const initialForm = {
  fecha_esterilizacion: "",
  tiempo_secado: "",
  equipo: "",
  metodo: "ETO" as MetodoEsterilizacion,
  temperatura: "",
  humedad: "",
  presion: "",
  tiempo_exposicion: "",
  tiempo_aireacion: "",
  control_biologico: "",
  control_quimico: "",
};

const numberFields = [
  ["temperatura", "Temperatura"],
  ["humedad", "Humedad"],
  ["presion", "Presión"],
  ["tiempo_exposicion", "Tiempo de Exposición"],
  ["tiempo_aireacion", "Tiempo de Aireación"],
  ["tiempo_secado", "Tiempo de Secado (min)"],
] as const;

export default function NuevoCicloPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const ordenId = searchParams.get("orden_id");
  const { can } = useSession();
  const canViewCycles = can("planta.ciclos.ver");
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [protocolos, setProtocolos] = useState<ProtocoloVersion[]>([]);
  const [orden, setOrden] = useState<OrdenServicio | null>(null);
  const [ciclosRechazadosPendientes, setCiclosRechazadosPendientes] = useState<
    CicloEsterilizacion[]
  >([]);
  const [cicloCorreccionDeId, setCicloCorreccionDeId] = useState("");
  const [cantidadesProcesadas, setCantidadesProcesadas] = useState<
    Record<number, string>
  >({});
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    let active = true;
    Promise.all([
      api.get<ProtocoloVersion[]>("/planta/protocolos"),
      api.get<OrdenServicio[]>("/planta/ordenes"),
      canViewCycles
        ? api.get<CicloEsterilizacion[]>("/planta/ciclos").catch(() => ({ data: [] as CicloEsterilizacion[] }))
        : Promise.resolve({ data: [] as CicloEsterilizacion[] }),
    ])
      .then(([p, o, c]) => {
        if (!active) return;
        setProtocolos(p.data);
        const current = o.data.find((v) => v.id === Number(ordenId));
        setOrden(current ?? null);
        const orderCycles = c.data.filter((item) => item.orden_id === Number(ordenId));
        const pendingReprocess = orderCycles.filter(
          (item) =>
            item.estado === "RECHAZADO" &&
            !orderCycles.some((next) => next.ciclo_correccion_de_id === item.id),
        );
        setCiclosRechazadosPendientes(pendingReprocess);
        setCicloCorreccionDeId(
          pendingReprocess.length === 1 ? String(pendingReprocess[0].id) : "",
        );
        setCantidadesProcesadas(
          Object.fromEntries(
            (current?.materiales ?? [])
              .filter(
                (material): material is typeof material & { id: number } =>
                  typeof material.id === "number",
              )
              .map((material) => [material.id, ""]),
          ),
        );
        if (current?.metodo_esterilizacion)
          setForm((f) => ({ ...f, metodo: current.metodo_esterilizacion! }));
        setLoaded(true);
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(getApiErrorMessage(cause));
          setLoaded(true);
        }
      });
    return () => {
      active = false;
    };
  }, [ordenId, canViewCycles]);
  const protocolo = protocolos.find((p) => p.metodo === form.metodo);
  const activeFields = numberFields.filter(([key]) =>
    form.metodo === "ETO"
      ? key !== "tiempo_secado"
      : ["temperatura", "tiempo_exposicion", "tiempo_secado"].includes(key),
  );
  const cantidadesCompletas = Boolean(
    orden?.materiales?.length &&
      orden.materiales.every(
        (material) =>
          typeof material.id === "number" &&
          cantidadesProcesadas[material.id] !== undefined &&
          cantidadesProcesadas[material.id] !== "",
      ),
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ordenId || !Number.isInteger(Number(ordenId)) || Number(ordenId) < 1) {
      setError("No se recibió una orden válida para registrar el ciclo.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      await api.post("/planta/ciclos", {
        fecha_esterilizacion: form.fecha_esterilizacion,
        ...(cicloCorreccionDeId
          ? { ciclo_correccion_de_id: Number(cicloCorreccionDeId) }
          : {}),
        materiales_procesados: (orden?.materiales ?? []).map((material) => ({
          material_id: material.id,
          cantidad: Number(cantidadesProcesadas[material.id ?? -1]),
        })),
        protocolo_version_id: protocolo?.id,
        tiempo_secado:
          form.metodo === "VAPOR" ? Number(form.tiempo_secado) : null,
        orden_id: Number(ordenId),
        equipo: form.equipo,
        metodo: form.metodo,
        temperatura: Number(form.temperatura),
        humedad: form.metodo === "ETO" ? Number(form.humedad) : null,
        presion: form.metodo === "ETO" ? Number(form.presion) : null,
        tiempo_exposicion: Number(form.tiempo_exposicion),
        tiempo_aireacion:
          form.metodo === "ETO" ? Number(form.tiempo_aireacion) : null,
        control_biologico: form.control_biologico,
        control_quimico: form.control_quimico,
      });
      setSuccess("Ciclo registrado correctamente.");
      window.setTimeout(() => router.push("/planta?ciclo=registrado"), 700);
    } catch (cause) {
      setError(getApiErrorMessage(cause));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <div>
        <Link
          href="/planta"
          className="text-sm font-medium text-secondary hover:underline"
        >
          ← Volver a Planta
        </Link>
        <h1 className="mt-3 text-3xl font-bold text-surface-foreground">
          Registrar Ciclo de Esterilización
        </h1>
        <p className="mt-1 text-secondary">Orden #{ordenId ?? "—"}</p>
      </div>

      {success ? (
        <p className="text-sm font-medium text-green-700" role="status">
          {success}
        </p>
      ) : null}
      {error ? (
        <p className="text-sm font-medium text-error" role="alert">
          {error}
        </p>
      ) : null}

      {loaded && !orden?.materiales?.length ? (
        <p role="alert" className="text-sm text-amber-900">
          La orden requiere material recibido antes de registrar el ciclo.
        </p>
      ) : null}
      <form
        onSubmit={handleSubmit}
        className="grid gap-5 rounded-xl bg-surface p-6 shadow-sm ring-1 ring-surface-border sm:grid-cols-2"
      >
        {ciclosRechazadosPendientes.length > 0 ? (
          <label
            htmlFor="ciclo_correccion_de_id"
            className="space-y-1 text-sm font-medium text-surface-foreground sm:col-span-2"
          >
            Ciclo rechazado a corregir (reproceso)
            <select
              id="ciclo_correccion_de_id"
              required={ciclosRechazadosPendientes.length > 1}
              value={cicloCorreccionDeId}
              onChange={(event) => setCicloCorreccionDeId(event.target.value)}
              className="w-full rounded-lg border border-surface-border bg-background px-3 py-2 font-normal outline-none focus:border-secondary"
            >
              {ciclosRechazadosPendientes.length > 1 ? (
                <option value="">Seleccione el ciclo rechazado...</option>
              ) : null}
              {ciclosRechazadosPendientes.map((cycle) => (
                <option key={cycle.id} value={cycle.id}>
                  Ciclo #{cycle.id} — {cycle.equipo}
                  {cycle.motivo_rechazo ? ` (${cycle.motivo_rechazo})` : ""}
                </option>
              ))}
            </select>
          </label>
        ) : null}

        <label
          htmlFor="equipo"
          className="space-y-1 text-sm font-medium text-surface-foreground sm:col-span-2"
        >
          Equipo
          <input
            id="equipo"
            name="equipo"
            required
            value={form.equipo}
            onChange={(event) =>
              setForm((current) => ({ ...current, equipo: event.target.value }))
            }
            placeholder="CICLO 10M68"
            className="w-full rounded-lg border border-surface-border bg-background px-3 py-2 font-normal outline-none focus:border-secondary"
          />
        </label>

        <label
          htmlFor="metodo"
          className="space-y-1 text-sm font-medium text-surface-foreground"
        >
          Método
          <select
            id="metodo"
            name="metodo"
            aria-label="Método"
            disabled={!!orden?.metodo_esterilizacion}
            value={form.metodo}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                metodo: event.target.value as MetodoEsterilizacion,
              }))
            }
            className="w-full rounded-lg border border-surface-border bg-background px-3 py-2 font-normal outline-none focus:border-secondary"
          >
            <option value="ETO">EtO</option>
            <option value="VAPOR">Vapor</option>
          </select>
        </label>

        <label className="space-y-1 text-sm font-medium text-surface-foreground">
          Fecha de esterilización
          <input
            required
            aria-label="Fecha de esterilización"
            type="date"
            max={new Intl.DateTimeFormat("en-CA", {
              timeZone: "America/Bogota",
            }).format(new Date())}
            value={form.fecha_esterilizacion}
            onChange={(e) =>
              setForm((f) => ({ ...f, fecha_esterilizacion: e.target.value }))
            }
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </label>
        {protocolo ? (
          <p className="text-sm text-slate-600 sm:col-span-2">
            Protocolo {protocolo.metodo}, version {protocolo.version}. Se
            conserva esta version con el ciclo.
          </p>
        ) : loaded ? (
          <p role="alert">No hay protocolo compatible disponible.</p>
        ) : null}
        <fieldset className="space-y-3 sm:col-span-2">
          <legend className="text-sm font-semibold text-surface-foreground">
            Cantidad procesada por material
          </legend>
          {(orden?.materiales ?? []).map((material) => {
            const cantidadRecibida = Number(
              material.cantidad_recibida ?? material.cantidad,
            );
            return (
              <label
                key={material.id}
                className="grid gap-1 text-sm font-medium text-surface-foreground sm:grid-cols-[1fr_180px]"
              >
                <span>
                  {material.descripcion}
                  <span className="ml-1 font-normal text-slate-500">
                    (recibido: {cantidadRecibida})
                  </span>
                </span>
                <input
                  aria-label={`Cantidad procesada: ${material.descripcion}`}
                  required
                  type="number"
                  min={0}
                  max={cantidadRecibida}
                  step="0.001"
                  value={
                    material.id === undefined
                      ? ""
                      : cantidadesProcesadas[material.id] ?? ""
                  }
                  onChange={(event) => {
                    if (material.id === undefined) return;
                    setCantidadesProcesadas((current) => ({
                      ...current,
                      [material.id!]: event.target.value,
                    }));
                  }}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-normal"
                />
              </label>
            );
          })}
        </fieldset>
        {activeFields.map(([key, label]) => (
          <label
            key={key}
            htmlFor={key}
            className="space-y-1 text-sm font-medium text-surface-foreground"
          >
            {label}
            <input
              id={key}
              name={key}
              required
              type="number"
              min={key === "presion" ? undefined : 0}
              step="any"
              value={form[key]}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  [key]: event.target.value,
                }))
              }
              className="w-full rounded-lg border border-surface-border bg-background px-3 py-2 font-normal outline-none focus:border-secondary"
            />
          </label>
        ))}

        <label
          htmlFor="control_biologico"
          className="space-y-1 text-sm font-medium text-surface-foreground"
        >
          Control Biológico
          <input
            id="control_biologico"
            name="control_biologico"
            required
            value={form.control_biologico}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                control_biologico: event.target.value,
              }))
            }
            placeholder="Negativo"
            className="w-full rounded-lg border border-surface-border bg-background px-3 py-2 font-normal outline-none focus:border-secondary"
          />
        </label>

        <label
          htmlFor="control_quimico"
          className="space-y-1 text-sm font-medium text-surface-foreground"
        >
          Control Químico
          <input
            id="control_quimico"
            name="control_quimico"
            required
            value={form.control_quimico}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                control_quimico: event.target.value,
              }))
            }
            placeholder="Cambio de color"
            className="w-full rounded-lg border border-surface-border bg-background px-3 py-2 font-normal outline-none focus:border-secondary"
          />
        </label>

        <div className="flex justify-end gap-3 sm:col-span-2">
          <Link
            href="/planta"
            className="rounded-lg px-4 py-2 text-sm font-medium text-surface-foreground hover:bg-background"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            disabled={
              saving ||
              !loaded ||
              !protocolo ||
              !cantidadesCompletas ||
              !orden?.materiales?.length
            }
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-70"
          >
            {saving ? "Guardando..." : "Registrar Ciclo"}
          </button>
        </div>
      </form>
    </div>
  );
}
