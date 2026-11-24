"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, RefreshCw } from "lucide-react";
import { api } from "@/lib/api/client";
import { getApiErrorMessage } from "@/lib/api/errors";
import { formatDateTime } from "@/lib/utils/format";
import { formatCurrency } from "@/lib/types/cotizacion";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ErrorState } from "@/components/ui/states/ErrorState";
import { TableState } from "@/components/ui/states/TableState";
import { useSession } from "@/context/session";
import type {
  IndicadorGerencia,
  DetalleIndicadorResponse,
  DetalleIndicadorRow,
} from "@/lib/types/gerencia";

const PENDING_INDICATORS = new Set<IndicadorGerencia>([
  "cotizaciones_borrador",
  "cotizaciones_por_emitir",
  "ordenes_abiertas",
  "calidad_por_revisar",
]);

const INDICADOR_OPTIONS: { value: IndicadorGerencia; label: string }[] = [
  { value: "cotizaciones_creadas", label: "Cotizaciones creadas" },
  { value: "cotizaciones_emitidas", label: "Cotizaciones emitidas" },
  { value: "ordenes_creadas", label: "Órdenes creadas" },
  { value: "ciclos_realizados", label: "Ciclos realizados" },
  { value: "ciclos_aprobados", label: "Ciclos aprobados" },
  { value: "ciclos_rechazados", label: "Ciclos rechazados" },
  { value: "certificados_emitidos", label: "Certificados emitidos" },
  { value: "entregas", label: "Entregas" },
  { value: "cotizaciones_borrador", label: "Cotizaciones borrador" },
  { value: "cotizaciones_por_emitir", label: "Cotizaciones por emitir" },
  { value: "ordenes_abiertas", label: "Órdenes abiertas" },
  { value: "calidad_por_revisar", label: "Calidad por revisar" },
];

const INDICADOR_LABELS = Object.fromEntries(
  INDICADOR_OPTIONS.map((o) => [o.value, o.label]),
) as Record<IndicadorGerencia, string>;

export default function DetalleGerenciaPage() {
  const { can, current_scope } = useSession();
  const canView = can("gerencia.metricas.ver");
  const router = useRouter();
  const searchParams = useSearchParams();
  const [indicador, setIndicador] = useState<IndicadorGerencia | null>(null);
  const [rows, setRows] = useState<DetalleIndicadorRow[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const limit = 25;

  const loadDetalle = useCallback(async () => {
    if (!indicador) return;
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      params.set("indicador", indicador);
      params.set("page", String(page));
      params.set("limit", String(limit));
      if (current_scope?.kind !== "GLOBAL" && current_scope?.id) {
        params.set("scope_id", String(current_scope.id));
      }
      if (!PENDING_INDICATORS.has(indicador)) {
        const desde = searchParams.get("desde");
        const hasta = searchParams.get("hasta");
        if (desde) params.set("desde", desde);
        if (hasta) params.set("hasta", hasta);
      }
      const { data } = await api.get<DetalleIndicadorResponse>("/gerencia/detalle", {
        params,
      });
      setRows(Array.isArray(data?.data) ? data.data : []);
      setTotal(Number(data?.total ?? 0));
    } catch (cause) {
      setError(getApiErrorMessage(cause));
    } finally {
      setLoading(false);
    }
  }, [indicador, current_scope, searchParams, page]);

  useEffect(() => {
    const param = searchParams.get("indicador");
    if (param && INDICADOR_OPTIONS.some((o) => o.value === param)) {
      const id = setTimeout(() => {
        setIndicador(param as IndicadorGerencia);
        setPage(1);
      }, 0);
      return () => clearTimeout(id);
    }
  }, [searchParams]);

  useEffect(() => {
    if (canView && indicador) {
      const id = setTimeout(() => void loadDetalle(), 0);
      return () => clearTimeout(id);
    }
  }, [canView, indicador, loadDetalle]);

  if (!canView) {
    return null;
  }

  if (!indicador) {
    return (
      <div className="mx-auto w-full max-w-3xl space-y-6">
        <PageHeader title="Detalle de Indicador" description="Selecciona un indicador para ver su detalle." />
        <Card>
          <div className="p-6 text-center space-y-4">
            <p className="text-surface-subtle text-sm">
              No se especificó un indicador válido. Vuelve al resumen de métricas para seleccionar uno.
            </p>
            <Button type="button" onClick={() => router.replace("/gerencia")}>
              <ArrowLeft className="h-4 w-4" aria-hidden /> Volver a Métricas
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <PageHeader
        title={`Detalle — ${INDICADOR_LABELS[indicador]}`}
        description={
          <>
            Registros del indicador {current_scope ? `· Ámbito: ${current_scope.name}` : ""}
          </>
        }
        actions={
          <Link href="/gerencia">
            <Button variant="ghost">
              <ArrowLeft className="h-4 w-4" aria-hidden /> Volver a Métricas
            </Button>
          </Link>
        }
      />

      {error ? (
        <ErrorState message={error} onRetry={() => void loadDetalle()} />
      ) : (
        <>
          <div className="flex flex-wrap items-end gap-4">
            <Select
              label="Indicador"
              options={INDICADOR_OPTIONS}
              value={indicador}
              onChange={(e) => {
                const val = e.target.value as IndicadorGerencia;
                setIndicador(val);
                setPage(1);
                const nextParams = new URLSearchParams({ indicador: val });
                if (!PENDING_INDICATORS.has(val)) {
                  const desde = searchParams.get("desde");
                  const hasta = searchParams.get("hasta");
                  if (desde) nextParams.set("desde", desde);
                  if (hasta) nextParams.set("hasta", hasta);
                }
                router.replace(`/gerencia/detalle?${nextParams.toString()}`);
              }}
            />
            <Button
              type="button"
              variant="ghost"
              onClick={() => void loadDetalle()}
              disabled={loading}
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} aria-hidden />
              Actualizar
            </Button>
          </div>

          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-surface-border text-left text-sm">
                <thead className="bg-background text-surface-foreground">
                  <tr>
                    <th className="px-4 py-3 font-semibold text-surface-subtle text-xs uppercase">Registro</th>
                    <th className="px-4 py-3 font-semibold text-surface-subtle text-xs uppercase">Estado</th>
                    <th className="px-4 py-3 font-semibold text-surface-subtle text-xs uppercase">Detalle</th>
                    <th className="px-4 py-3 font-semibold text-surface-subtle text-xs uppercase">Fecha</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-border/60 bg-surface">
                  {loading ? (
                    <TableState colSpan={4} message="Cargando registros..." loading />
                  ) : rows.length === 0 ? (
                    <TableState colSpan={4} message="No hay registros para este indicador." />
                  ) : (
                    rows.map((row) => (
                      <tr key={row.id} className="text-surface-foreground hover:bg-background/60 transition-colors">
                        <td className="px-4 py-3 font-medium">
                          {row.consecutivo ?? `#${row.id}`}
                        </td>
                        <td className="px-4 py-3">
                          {row.estado ? <Badge variant="info">{row.estado}</Badge> : "—"}
                        </td>
                        <td className="px-4 py-3 text-surface-subtle text-sm">
                          {row.importe != null
                            ? formatCurrency(Number(row.importe))
                            : [row.equipo, row.metodo, row.orden_id ? `Orden #${row.orden_id}` : null]
                                .filter(Boolean)
                                .join(" · ") || "—"}
                        </td>
                        <td className="px-4 py-3 text-surface-subtle text-sm">
                          {row.fecha ? formatDateTime(row.fecha) : "—"}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-surface-border px-4 py-3 text-sm text-surface-subtle">
              <span>
                Página {page} de {totalPages} · {total} registros
              </span>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={loading || page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Anterior
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={loading || page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Siguiente
                </Button>
              </div>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
