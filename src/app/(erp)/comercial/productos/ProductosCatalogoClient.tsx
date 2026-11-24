"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { Pencil, Plus, ShieldCheck, ShieldOff } from "lucide-react";
import { api } from "@/lib/api/client";
import { getApiErrorMessage } from "@/lib/api/errors";
import { useQuoteHeaders, useSession } from "@/context/session";
import type { CategoriaProducto, ProductoCatalogo, TipoItemCatalogo } from "@/lib/types/producto";
import {
  TIPOS_SERVICIO,
  type TipoServicioCotizacion,
} from "@/lib/types/cotizacion";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { Select } from "@/components/ui/Select";
import { Skeleton } from "@/components/ui/Skeleton";
import { Modal } from "@/components/ui/Modal";

const OPCIONES_TIPO_ITEM = [
  { value: "PRODUCTO", label: "Producto" },
  { value: "SERVICIO", label: "Servicio" },
];

type ProductoForm = {
  tipo_servicio: TipoServicioCotizacion;
  tipo_item: TipoItemCatalogo;
  descripcion: string;
  categoria: CategoriaProducto | "";
  codigo: string;
  referencia: string;
  metodo: string;
  presentacion: string;
  marca: string;
};

const CATEGORIAS: { value: CategoriaProducto | ""; label: string }[] = [
  { value: "", label: "Selecciona una categoría" },
  { value: "EMPAQUES", label: "Empaques" }, { value: "MONITOREO", label: "Monitoreo" },
  { value: "EQUIPOS", label: "Equipos" }, { value: "GENERAL", label: "General" },
];

const emptyForm = (): ProductoForm => ({
  tipo_servicio: "INDUSTRIAL_ETO",
  tipo_item: "PRODUCTO",
  descripcion: "",
  categoria: "", codigo: "", referencia: "", metodo: "", presentacion: "", marca: "",
});

export default function ProductosCatalogoClient() {
  const { can, loading: sessionLoading, current_scope, available_scopes, capabilities } = useSession();
  const headers = useQuoteHeaders();
  const allowed = can("productos.gestionar");
  const hasActiveCatalogScope = capabilities.some((capability) =>
    capability.permission === "productos.gestionar" && capability.scope_ids.some((scopeId) => {
      const scope = available_scopes.find((item) => item.id === scopeId);
      return Boolean(scope && scope.kind !== "GLOBAL");
    }),
  );
  const scopeContextReady = current_scope?.kind === "GLOBAL"
    ? false
    : current_scope
      ? hasActiveCatalogScope && available_scopes.some((scope) => scope.id === current_scope.id)
      : hasActiveCatalogScope;
  const [products, setProducts] = useState<ProductoCatalogo[]>([]);
  const [segment, setSegment] = useState<TipoItemCatalogo | "">("");
  const [form, setForm] = useState<ProductoForm>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [error, setError] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [importing, setImporting] = useState(false);
  const [importMessage, setImportMessage] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);
  const tableColumnCount = segment === "SERVICIO" ? 6 : 11;

  useEffect(() => {
    if (sessionLoading) return;
    if (!allowed || !scopeContextReady) {
      return;
    }
    let active = true;
    async function loadProducts() {
      setLoading(true);
      setError("");
      try {
        const params = segment ? `?tipo_item=${segment}` : "";
        const { data } = await api.get<ProductoCatalogo[]>(`/productos${params}`, { headers });
        if (active) setProducts(data);
      } catch (cause) {
        if (active) setError(getApiErrorMessage(cause));
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadProducts();
    return () => {
      active = false;
    };
  }, [allowed, headers, scopeContextReady, sessionLoading, segment]);

  function updateForm<K extends keyof ProductoForm>(
    field: K,
    value: ProductoForm[K],
  ) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function resetForm() {
    setForm(emptyForm());
    setEditingId(null);
    setFormOpen(false);
  }

  function editProduct(product: ProductoCatalogo) {
    setSegment(product.tipo_item);
    setForm({
      tipo_servicio: product.tipo_servicio,
      tipo_item: product.tipo_item,
      descripcion: product.descripcion,
      categoria: product.categoria ?? "", codigo: product.codigo ?? "",
      referencia: product.referencia ?? "", metodo: product.metodo ?? "",
      presentacion: product.presentacion ?? "", marca: product.marca ?? "",
    });
    setEditingId(product.id);
    setFormOpen(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!allowed || saving) return;
    setSaving(true);
    setError("");
    const payload = { tipo_servicio: form.tipo_servicio, tipo_item: form.tipo_item, descripcion: form.descripcion.trim(), ...(form.tipo_item === "PRODUCTO" ? { ...(form.tipo_servicio === "INSUMOS" && form.categoria ? { categoria: form.categoria } : {}), codigo: form.codigo, referencia: form.referencia, metodo: form.metodo, presentacion: form.presentacion, marca: form.marca } : { metodo: form.metodo }) };
    try {
      if (editingId) {
        const { data } = await api.put<ProductoCatalogo>(
          `/productos/${editingId}`,
          payload,
          { headers },
        );
        setProducts((current) => current.map((product) => (product.id === data.id ? data : product)).filter((product) => !segment || product.tipo_item === segment));
      } else {
        const { data } = await api.post<ProductoCatalogo>(
          "/productos",
          payload,
          { headers },
        );
        setProducts((current) => !segment || data.tipo_item === segment ? [...current, data] : current);
      }
      resetForm();
    } catch (cause) {
      setError(getApiErrorMessage(cause));
    } finally {
      setSaving(false);
    }
  }

  async function importExcel(file?: File) {
    if (!file) return;
    setImporting(true); setImportMessage(""); setError("");
    try {
      const formData = new FormData(); formData.append("archivo", file);
      const { data } = await api.post<{ created: number; updated: number; errors: { row: number; message: string }[] }>("/productos/importar-excel", formData, { headers });
      setImportMessage(`Importación completa: ${data.created} creadas, ${data.updated} actualizadas, ${data.errors.length} errores${data.errors.length ? ` (filas ${data.errors.map((item) => item.row).join(", ")})` : ""}.`);
      const params = segment ? `?tipo_item=${segment}` : "";
      const refreshed = await api.get<ProductoCatalogo[]>(`/productos${params}`, { headers }); setProducts(refreshed.data);
    } catch (cause) { setError(getApiErrorMessage(cause)); }
    finally { setImporting(false); if (fileInput.current) fileInput.current.value = ""; }
  }

  async function toggleActive(product: ProductoCatalogo) {
    setSaving(true);
    setError("");
    try {
      const { data } = await api.patch<ProductoCatalogo>(
        `/productos/${product.id}/estado`,
        { activo: !product.activo },
        { headers },
      );
      setProducts((current) =>
        current.map((item) => (item.id === data.id ? data : item)),
      );
    } catch (cause) {
      setError(getApiErrorMessage(cause));
    } finally {
      setSaving(false);
    }
  }

  if (sessionLoading) {
    return <p role="status" className="mx-auto max-w-6xl py-8 text-sm text-surface-subtle">Validando sesión y permisos…</p>;
  }
  if (!allowed || !scopeContextReady) {
    return (
      <section role="alert" className="mx-auto max-w-3xl rounded-card border border-error/30 bg-error-light p-6 text-body text-error">
        {!allowed
          ? "No tienes permiso para consultar el catálogo de productos."
          : "Selecciona un ámbito de área autorizado para consultar el catálogo de productos."}
      </section>
    );
  }

  return (
    <section className="mx-auto w-full max-w-6xl space-y-6">
      <PageHeader
        title={segment === "PRODUCTO" ? "Productos e insumos" : segment === "SERVICIO" ? "Servicios" : "Catálogo comercial"}
        description="Gestiona referencias reutilizables. Los precios se definen en cada cotización."
        actions={<div className="flex flex-wrap gap-2">{segment !== "SERVICIO" ? <><input ref={fileInput} type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" className="hidden" onChange={(event) => void importExcel(event.target.files?.[0])} /><Button variant="ghost" disabled={importing} onClick={() => fileInput.current?.click()}>{importing ? "Importando insumos…" : "Importar Excel"}</Button></> : null}<Button onClick={() => { const next = emptyForm(); if (segment) next.tipo_item = segment; setForm(next); setEditingId(null); setError(""); setFormOpen(true); }}><Plus className="h-4 w-4" aria-hidden />Nuevo {segment === "SERVICIO" ? "servicio" : segment === "PRODUCTO" ? "producto o insumo" : "ítem"}</Button></div>}
      />

      <div role="tablist" aria-label="Segmento del catálogo" className="flex flex-wrap gap-2">
        {[{ value: "", label: "Vista general" }, { value: "PRODUCTO", label: "Productos e Insumos" }, { value: "SERVICIO", label: "Servicios" }].map((option) => <Button key={option.value || "all"} type="button" variant={segment === option.value ? "primary" : "ghost"} role="tab" aria-selected={segment === option.value} onClick={() => { setSegment(option.value as TipoItemCatalogo | ""); setCategoryFilter(""); }}>{option.label}</Button>)}
      </div>

      {importMessage ? <p role="status" className="rounded-card border border-success/30 bg-success-light px-4 py-3 text-sm">{importMessage}</p> : null}

      {error ? (
        <p
          role="alert"
          className="rounded-card border border-error/30 bg-error-light px-4 py-3 text-body text-error"
        >
          {error}
        </p>
      ) : null}

      <Modal open={formOpen} title={editingId ? "Editar referencia" : "Nueva referencia"} onClose={() => { if (!saving) resetForm(); }}>
        {error ? <p role="alert" className="mb-4 text-sm text-error">{error}</p> : null}
        <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
          <Select
            label="Tipo de cotización"
            required
            options={TIPOS_SERVICIO}
            value={form.tipo_servicio}
            onChange={(event) => {
              const tipo_servicio = event.target.value as TipoServicioCotizacion;
              setForm((current) => ({
                ...current,
                tipo_servicio,
                ...(tipo_servicio === "INSUMOS" ? {} : { categoria: "" }),
              }));
            }}
          />
          <Select
            label="Tipo de ítem"
            required
            options={OPCIONES_TIPO_ITEM}
            value={form.tipo_item}
            onChange={(event) => {
              const tipo_item = event.target.value as TipoItemCatalogo;
              setForm((current) => ({ ...current, tipo_item, ...(tipo_item === "SERVICIO" ? { categoria: "", codigo: "", referencia: "", presentacion: "", marca: "" } : {}) }));
            }}
          />
          <Input
            label="Descripción"
            required
            maxLength={500}
            value={form.descripcion}
            onChange={(event) => updateForm("descripcion", event.target.value)}
          />
          {form.tipo_item === "PRODUCTO" ? <>
            {form.tipo_servicio === "INSUMOS" ? <Select label="Categoría" options={CATEGORIAS} value={form.categoria} onChange={(event) => updateForm("categoria", event.target.value as ProductoForm["categoria"])} /> : null}
            <Input label="Código" maxLength={80} value={form.codigo} onChange={(event) => updateForm("codigo", event.target.value)} />
            <Input label="Referencia" maxLength={160} value={form.referencia} onChange={(event) => updateForm("referencia", event.target.value)} />
            <Input label="Presentación" maxLength={160} value={form.presentacion} onChange={(event) => updateForm("presentacion", event.target.value)} />
            <Input label="Marca" maxLength={120} value={form.marca} onChange={(event) => updateForm("marca", event.target.value)} />
          </> : null}
          <Input label="Método" maxLength={120} value={form.metodo} onChange={(event) => updateForm("metodo", event.target.value)} />
          <div className="flex flex-wrap justify-end gap-2 md:col-span-2">
              <Button type="button" variant="ghost" onClick={resetForm} disabled={saving}>
                Cancelar
              </Button>
            <Button
              type="submit"
              loading={saving}
              loadingLabel="Guardando..."
              disabled={saving}
            >
              {editingId ? <Pencil className="h-4 w-4" aria-hidden /> : <Plus className="h-4 w-4" aria-hidden />}
              {editingId ? "Guardar cambios" : "Agregar al catálogo"}
            </Button>
          </div>
        </form>
      </Modal>

      <Card className="overflow-hidden">
        <CardHeader>
          <div>
            <CardTitle>Referencias del catálogo</CardTitle>
            <CardDescription>
            {products.length} {segment === "SERVICIO" ? "servicios" : segment === "PRODUCTO" ? "productos e insumos" : "ítems"} · Las desactivadas se conservan en borradores históricos.
            </CardDescription>
          </div>
        </CardHeader>
        {segment !== "SERVICIO" ? <div className="px-4 pb-3"><Select label="Filtrar por categoría" options={CATEGORIAS} value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} /></div> : null}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-body">
            <thead className="bg-background text-surface-foreground">
              <tr>
                <th className="px-4 py-3 font-semibold">Tipo de cotización</th>
                <th className="px-4 py-3 font-semibold">Tipo de ítem</th>
                <th className="px-4 py-3 font-semibold">Descripción</th>
                {segment !== "SERVICIO" ? <><th className="px-4 py-3 font-semibold">Categoría</th><th className="px-4 py-3 font-semibold">Código</th><th className="px-4 py-3 font-semibold">Referencia</th><th className="px-4 py-3 font-semibold">Método</th><th className="px-4 py-3 font-semibold">Presentación</th><th className="px-4 py-3 font-semibold">Marca</th></> : <th className="px-4 py-3 font-semibold">Método</th>}
                <th className="px-4 py-3 font-semibold">Estado</th>
                <th className="px-4 py-3 text-right font-semibold">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {loading ? (
                <tr>
                  <td colSpan={tableColumnCount} className="px-4 py-8">
                    <span role="status" aria-live="polite" className="sr-only">
                      Cargando catálogo...
                    </span>
                    <div className="space-y-3" aria-hidden="true">
                      <Skeleton className="h-4 w-full max-w-xs" />
                      <Skeleton className="h-4 w-full max-w-sm" />
                      <Skeleton className="h-4 w-full max-w-md" />
                      <Skeleton className="h-4 w-full max-w-xs" />
                    </div>
                  </td>
                </tr>
              ) : products.filter((product) => !categoryFilter || product.categoria === categoryFilter).length === 0 ? (
                <tr><td colSpan={tableColumnCount} className="px-4 py-10 text-center text-surface-subtle">Aún no hay referencias en el catálogo.</td></tr>
              ) : products.filter((product) => !categoryFilter || product.categoria === categoryFilter).map((product) => (
                <tr key={product.id} className="hover:bg-background/60">
                  <td className="px-4 py-3">{TIPOS_SERVICIO.find((type) => type.value === product.tipo_servicio)?.label ?? product.tipo_servicio}</td>
                  <td className="px-4 py-3">{product.tipo_item === "PRODUCTO" ? "Producto" : "Servicio"}</td>
                  <td className="px-4 py-3">
                    <span className="block font-medium text-surface-foreground">{product.descripcion}</span>
                  </td>
                  {segment !== "SERVICIO" ? <><td className="px-4 py-3">{product.categoria ?? "—"}</td><td className="px-4 py-3">{product.codigo ?? "—"}</td><td className="px-4 py-3">{product.referencia ?? "—"}</td><td className="px-4 py-3">{product.metodo ?? "—"}</td><td className="px-4 py-3">{product.presentacion ?? "—"}</td><td className="px-4 py-3">{product.marca ?? "—"}</td></> : <td className="px-4 py-3">{product.metodo ?? "—"}</td>}
                  <td className="px-4 py-3">
                    <Badge variant={product.activo ? "success" : "neutral"}>
                      {product.activo ? "Activo" : "Inactivo"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Button type="button" variant="ghost" size="sm" onClick={() => editProduct(product)} disabled={saving}>
                        <Pencil className="h-3.5 w-3.5" aria-hidden /> Editar
                      </Button>
                      <Button type="button" variant="ghost" size="sm" onClick={() => void toggleActive(product)} disabled={saving}>
                        {product.activo ? <ShieldOff className="h-3.5 w-3.5" aria-hidden /> : <ShieldCheck className="h-3.5 w-3.5" aria-hidden />}
                        {product.activo ? "Desactivar" : "Activar"}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </section>
  );
}
