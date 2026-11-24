export type IndicadorActividad =
  | "cotizaciones_creadas"
  | "cotizaciones_emitidas"
  | "ordenes_creadas"
  | "ciclos_realizados"
  | "ciclos_aprobados"
  | "ciclos_rechazados"
  | "certificados_emitidos"
  | "entregas";

export type IndicadorPendiente =
  | "cotizaciones_borrador"
  | "cotizaciones_por_emitir"
  | "ordenes_abiertas"
  | "calidad_por_revisar";

export type IndicadorGerencia = IndicadorActividad | IndicadorPendiente;

export type TotalIndicador = {
  cantidad: number;
  importe: string;
};

export type ResumenGerencia = {
  periodo: { desde: string; hasta: string };
  zona_horaria?: string;
  scope_ids?: number[];
  generado_at?: string;
  totales: Record<IndicadorActividad, TotalIndicador>;
  pendientes_actuales: Record<IndicadorPendiente, number>;
};

export type DetalleIndicadorRow = {
  id: number;
  consecutivo?: string | null;
  estado?: string | null;
  importe?: string | number | null;
  equipo?: string | null;
  metodo?: string | null;
  orden_id?: number | null;
  ciclo_id?: number | null;
  scope_id?: number | null;
  fecha?: string | null;
};

export type DetalleIndicadorResponse = {
  data: DetalleIndicadorRow[];
  total: number;
  page: number;
  limit: number;
};

export type AdministradorArea = {
  assignment_id: number;
  user_id: number;
  role_id: number;
  scope_id: number;
  active: number | boolean;
  nombre: string;
  apellido?: string | null;
  email: string;
  usuario_activo: number | boolean;
  perfil: string;
  area: string;
};

export type CrearAdministradorDto = {
  email: string;
  nombre: string;
  apellido?: string;
  cargo?: string;
  celular?: string;
  email_contacto?: string;
  password: string;
  role_id: number;
  scope_id: number;
};
