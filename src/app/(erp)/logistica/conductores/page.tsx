"use client";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api } from "@/lib/api/client";
import { getApiErrorMessage } from "@/lib/api/errors";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { useSession } from "@/context/session";

type Conductor = { id:number; nombre_completo:string; documento:string; telefono:string|null; placa_vehiculo:string|null; activo:boolean };
const empty = { nombre_completo:"", documento:"", telefono:"", placa_vehiculo:"" };
export default function ConductoresPage() {
  const { can } = useSession();
  const [rows, setRows] = useState<Conductor[]>([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState<number|null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const { data } = await api.get<Conductor[]>("/logistica/conductores");
      setRows(data);
      setError("");
    } catch (cause) {
      setError(getApiErrorMessage(cause));
    }
  }, []);

  useEffect(() => {
    let active = true;
    api.get<Conductor[]>("/logistica/conductores")
      .then(({ data }) => {
        if (active) {
          setRows(data);
          setError("");
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(getApiErrorMessage(cause));
        }
      });
    return () => {
      active = false;
    };
  }, []);
  async function save(e:FormEvent){e.preventDefault();try{if(editing) await api.put(`/logistica/conductores/${editing}`,form); else await api.post("/logistica/conductores",form);setForm(empty);setEditing(null);await load();}catch(cause){setError(getApiErrorMessage(cause));}}
  async function toggle(row:Conductor){try{await api.patch(`/logistica/conductores/${row.id}/estado`,{activo:!row.activo});await load();}catch(cause){setError(getApiErrorMessage(cause));}}
  return <main className="mx-auto w-full max-w-5xl space-y-6"><PageHeader title="Conductores" description="Catálogo logístico por ámbito."/><form onSubmit={save} className="grid gap-3 rounded-xl bg-surface p-5 shadow-sm sm:grid-cols-2"><label>Nombre completo<input required maxLength={180} value={form.nombre_completo} onChange={e=>setForm({...form,nombre_completo:e.target.value})} className="mt-1 w-full rounded border p-2"/></label><label>Documento<input required maxLength={40} value={form.documento} onChange={e=>setForm({...form,documento:e.target.value})} className="mt-1 w-full rounded border p-2"/></label><label>Teléfono<input value={form.telefono} onChange={e=>setForm({...form,telefono:e.target.value})} className="mt-1 w-full rounded border p-2"/></label><label>Placa vehículo<input value={form.placa_vehiculo} onChange={e=>setForm({...form,placa_vehiculo:e.target.value})} className="mt-1 w-full rounded border p-2"/></label><div><Button type="submit" disabled={!can("logistica.ordenes.crear")}>{editing?"Guardar cambios":"Crear conductor"}</Button>{editing&&<button type="button" className="ml-3" onClick={()=>{setEditing(null);setForm(empty);}}>Cancelar</button>}</div></form>{error&&<p role="alert">{error}</p>}<div className="overflow-x-auto rounded-xl bg-surface"><table className="w-full text-left text-sm"><thead><tr><th className="p-3">Nombre</th><th className="p-3">Documento</th><th className="p-3">Teléfono</th><th className="p-3">Placa</th><th className="p-3">Estado</th><th className="p-3">Acciones</th></tr></thead><tbody>{rows.map(r=><tr key={r.id} className="border-t"><td className="p-3">{r.nombre_completo}</td><td className="p-3">{r.documento}</td><td className="p-3">{r.telefono||"—"}</td><td className="p-3">{r.placa_vehiculo||"—"}</td><td className="p-3">{r.activo?"Activo":"Inactivo"}</td><td className="p-3"><button onClick={()=>{setEditing(r.id);setForm({nombre_completo:r.nombre_completo,documento:r.documento,telefono:r.telefono||"",placa_vehiculo:r.placa_vehiculo||""});}}>Editar</button><button disabled={!can("logistica.ordenes.cambiar_estado")} className="ml-3" onClick={()=>void toggle(r)}>{r.activo?"Inactivar":"Activar"}</button></td></tr>)}</tbody></table></div></main>;
}
