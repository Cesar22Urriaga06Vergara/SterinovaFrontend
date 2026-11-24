import type { ProtocoloVersion,DocumentPerson } from './operational';
import { OrdenServicio } from "./logistica";

export type MetodoEsterilizacion = "ETO" | "VAPOR";

export type CicloEsterilizacion = {
  id: number;
  orden_id: number;
  orden: OrdenServicio;
  equipo: string;
  metodo: MetodoEsterilizacion;
  operador_id: number;
  operador: DocumentPerson;
  fecha_esterilizacion?: string|null;
  protocolo_version_id?:number|null;
  protocolo_version?:ProtocoloVersion|null;
  tiempo_secado?:number|string|null;
  temperatura: number;
  humedad: number|null;
  presion: number|null;
  tiempo_exposicion: number;
  tiempo_aireacion: number|null;
  control_biologico: string;
  control_quimico: string;
  fecha_proceso: string;
  estado: "EN_PROCESO" | "PENDIENTE_CALIDAD" | "APROBADO" | "RECHAZADO";
  ciclo_correccion_de_id?: number | null;
  motivo_rechazo?: string | null;
  reproceso_calidad_autorizado_por_id?: number | null;
  reproceso_calidad_autorizado_at?: string | null;
  reproceso_planta_autorizado_por_id?: number | null;
  reproceso_planta_autorizado_at?: string | null;
};

export type ReprocessCycleSummary = Pick<CicloEsterilizacion,
  "id" | "orden_id" | "estado" | "motivo_rechazo" |
  "reproceso_calidad_autorizado_por_id" | "reproceso_calidad_autorizado_at" |
  "reproceso_planta_autorizado_por_id" | "reproceso_planta_autorizado_at"
> & { orden: { id: number; consecutivo: string } };
