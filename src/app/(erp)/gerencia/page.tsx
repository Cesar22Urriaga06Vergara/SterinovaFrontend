"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, RefreshCw } from "lucide-react";
import { api } from "@/lib/api/client";
import { getApiErrorMessage } from "@/lib/api/errors";
import { formatCurrency } from "@/lib/types/cotizacion";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { ErrorState } from "@/components/ui/states/ErrorState";
import { useSession } from "@/context/session";
import type {
  ResumenGerencia,
  IndicadorActividad,
  IndicadorPendiente,
} from "@/lib/types/gerencia";

const ACTIVIDAD_LABELS: { key: IndicadorActividad; label: string; hasMoney?: boolean }[] = [
  { key: "cotizaciones_creadas", label: "Cotizaciones creadas", hasMoney: true },
  { key: "cotizaciones_emitidas", label: "Cotizaciones emitidas", hasMoney: true },
  { key: "ordenes_creadas", label: "Órdenes creadas" },
  { key: "ciclos_realizados", label: "Ciclos realizados" },
  { key: "ciclos_aprobados", label: "Ciclos aprobados" },
  { key: "ciclos_rechazados", label: "Ciclos rechazados" },
  { key: "certificados_emitidos", label: "Certificados emitidos" },
  { key: "entregas", label: "Entregas" },
];

const PENDIENTES_LABELS: { key: IndicadorPendiente; label: string }[] = [
  { key: "cotizaciones_borrador", label: "Cotizaciones borrador" },
  { key: "cotizaciones_por_emitir", label: "Cotizaciones por emitir" },
  { key: "ordenes_abiertas", label: "Órdenes abiertas" },
  { key: "calidad_por_revisar", label: "Calidad por revisar" },
];

export default function GerenciaPage() {
  const { can, current_scope } = useSession();
  const canView = can("gerencia.metricas.ver");
  const [resumen, setResumen] = useState<ResumenGerencia | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadResumen = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (current_scope?.kind !== "GLOBAL" && current_scope?.id) {
        params.set("scope_id", String(current_scope.id));
      }
      const { data } = await api.get<ResumenGerencia>("/gerencia/resumen", { params });
      setResumen(data);
    } catch (cause) {
      setError(getApiErrorMessage(cause));
    } finally {
      setLoading(false);
    }
  }, [current_scope]);

  useEffect(() => {
    if (canView) {
      const id = setTimeout(() => void loadResumen(), 0);
      return () => clearTimeout(id);
    }
  }, [canView, loadResumen]);

  if (!canView) {
    return null;
  }

  const periodoQuery = resumen?.periodo
    ? `&desde=${encodeURIComponent(resumen.periodo.desde)}&hasta=${encodeURIComponent(resumen.periodo.hasta)}`
    : "";

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <PageHeader
        title="Métricas Gerenciales"
        description="Resumen de indicadores del negocio por período y ámbito."
        actions={
          <Button
            variant="ghost"
            onClick={() => void loadResumen()}
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} aria-hidden />
            Actualizar
          </Button>
        }
      />

      {error ? (
        <ErrorState message={error} onRetry={() => void loadResumen()} />
      ) : resumen ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Cotizaciones creadas</CardTitle>
                <CardDescription className="text-2xl font-bold text-surface-foreground">
                  {resumen.totales?.cotizaciones_creadas?.cantidad ?? 0}
                </CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Cotizaciones emitidas</CardTitle>
                <CardDescription className="text-2xl font-bold text-surface-foreground">
                  {resumen.totales?.cotizaciones_emitidas?.cantidad ?? 0}
                </CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Órdenes creadas</CardTitle>
                <CardDescription className="text-2xl font-bold text-surface-foreground">
                  {resumen.totales?.ordenes_creadas?.cantidad ?? 0}
                </CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Certificados emitidos</CardTitle>
                <CardDescription className="text-2xl font-bold text-surface-foreground">
                  {resumen.totales?.certificados_emitidos?.cantidad ?? 0}
                </CardDescription>
              </CardHeader>
            </Card>
          </div>

          <Card className="overflow-hidden">
            <div className="border-b border-surface-border px-4 py-3">
              <h2 className="text-sm font-semibold text-surface-foreground">
                Actividad del período ({resumen.periodo?.desde} → {resumen.periodo?.hasta})
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-surface-border text-left text-sm">
                <thead className="bg-background text-surface-foreground">
                  <tr>
                    <th className="px-4 py-3 font-semibold text-surface-subtle text-xs uppercase">Indicador</th>
                    <th className="px-4 py-3 font-semibold text-surface-subtle text-xs uppercase">Cantidad</th>
                    <th className="px-4 py-3 font-semibold text-surface-subtle text-xs uppercase">Importe cotizado</th>
                    <th className="px-4 py-3 font-semibold text-surface-subtle text-xs uppercase">Detalle</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-border/60 bg-surface">
                  {ACTIVIDAD_LABELS.map(({ key, label, hasMoney }) => {
                    const total = resumen.totales?.[key];
                    return (
                      <tr key={key} className="text-surface-foreground hover:bg-background/60 transition-colors">
                        <td className="px-4 py-3 font-medium">{label}</td>
                        <td className="px-4 py-3 font-mono text-sm font-semibold">
                          {total?.cantidad ?? 0}
                        </td>
                        <td className="px-4 py-3 text-surface-subtle text-sm">
                          {hasMoney ? formatCurrency(Number(total?.importe ?? 0)) : "—"}
                        </td>
                        <td className="px-4 py-3">
                          <Link
                            href={`/gerencia/detalle?indicador=${key}${periodoQuery}`}
                            className="inline-flex items-center gap-1 text-sm text-secondary hover:underline"
                          >
                            Ver detalle <ArrowRight className="h-3 w-3" aria-hidden />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          <Card className="overflow-hidden">
            <div className="border-b border-surface-border px-4 py-3">
              <h2 className="text-sm font-semibold text-surface-foreground">
                Pendientes actuales
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-surface-border text-left text-sm">
                <thead className="bg-background text-surface-foreground">
                  <tr>
                    <th className="px-4 py-3 font-semibold text-surface-subtle text-xs uppercase">Indicador</th>
                    <th className="px-4 py-3 font-semibold text-surface-subtle text-xs uppercase">Pendientes</th>
                    <th className="px-4 py-3 font-semibold text-surface-subtle text-xs uppercase">Detalle</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-border/60 bg-surface">
                  {PENDIENTES_LABELS.map(({ key, label }) => (
                    <tr key={key} className="text-surface-foreground hover:bg-background/60 transition-colors">
                      <td className="px-4 py-3 font-medium">{label}</td>
                      <td className="px-4 py-3 font-mono text-sm font-semibold">
                        {resumen.pendientes_actuales?.[key] ?? 0}
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          href={`/gerencia/detalle?indicador=${key}`}
                          className="inline-flex items-center gap-1 text-sm text-secondary hover:underline"
                        >
                          Ver detalle <ArrowRight className="h-3 w-3" aria-hidden />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-4 py-3 text-xs text-surface-subtle border-t border-surface-border">
              Período: {resumen.periodo?.desde} → {resumen.periodo?.hasta}
              {current_scope ? ` · Ámbito: ${current_scope.name}` : ""}
            </div>
          </Card>
        </>
      ) : (
        <div className="rounded-xl bg-surface p-8 text-center text-sm text-surface-subtle">
          Cargando métricas gerenciales...
        </div>
      )}
    </div>
  );
}
