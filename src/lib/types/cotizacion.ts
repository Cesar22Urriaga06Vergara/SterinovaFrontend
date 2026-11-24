import type { FrozenSeal } from './operational';
import type { ClienteDatosDocumento } from "./cliente";
import type {
  CategoriaProducto,
  TipoItemCatalogo,
} from "./producto";

export type { Cliente } from "./cliente";

export type TipoServicioCotizacion =
  | "INDUSTRIAL_ETO"
  | "INSTITUCIONAL_ETO"
  | "INSTITUCIONAL_VAPOR"
  | "INSUMOS"
  | "LAVANDERIA"
  | "FARMACEUTICO"
  | "FABRICANTE";

export type FormatoCanonicoCotizacion =
  | "SERV_ETO_FARMA"
  | "SERV_ETO_FAB"
  | "SERV_ETO_INST"
  | "SERV_VAPOR_INST"
  | "SERV_LAV_FARMA"
  | "VENTA_INSUMOS";

export type MetadataFormatoCanonico = {
  prefix: string;
  title: string;
  subtitle: string;
  intro: string;
};

export type CotizacionPdfFirma = {
  nombre?: string | null;
  cargo?: string | null;
  celular?: string | null;
  correo?: string | null;
} | null;

export type CotizacionPdfFirmas = {
  realizo?: CotizacionPdfFirma;
  aprobo?: CotizacionPdfFirma;
};

export const TIPOS_SERVICIO: {
  value: TipoServicioCotizacion;
  label: string;
  prefix: string;
}[] = [
  { value: "INDUSTRIAL_ETO", label: "Industrial EtO", prefix: "COT-IND-" },
  {
    value: "INSTITUCIONAL_ETO",
    label: "Institucional EtO",
    prefix: "COT-CME-",
  },
  {
    value: "INSTITUCIONAL_VAPOR",
    label: "Institucional Vapor",
    prefix: "COT-CME-",
  },
  { value: "INSUMOS", label: "Insumos", prefix: "COT-CMI-" },
  { value: "LAVANDERIA", label: "Lavandería", prefix: "COT-LAV-" },
  {
    value: "FARMACEUTICO",
    label: "Farmacéutico",
    prefix: "COT-CEMFA-",
  },
  { value: "FABRICANTE", label: "Fabricante", prefix: "COT-CMED-" },
];

export type CotizacionItem = {
  id?: number;
  producto_id?: number | null;
  tipo_item?: TipoItemCatalogo | null;
  categoria?: CategoriaProducto | null;
  codigo?: string | null;
  referencia?: string | null;
  metodo?: string | null;
  presentacion?: string | null;
  marca?: string | null;
  descripcion: string;
  unidad?: string | null;
  precision_cantidad?: number | null;
  imagen_key?: string | null;
  imagen_sha256?: string | null;
  imagen_mime_type?: string | null;
  imagen_tamano_bytes?: number | null;
  imagen_src?: string | null;
  cantidad: number;
  valor_unitario: number;
  valor_total: number;
};

export type Cotizacion = {
  firmas?: CotizacionPdfFirmas;
  format_code?: FormatoCanonicoCotizacion;
  quote_prefix?: string;
  format_metadata?: Partial<MetadataFormatoCanonico>;
  reconstruido?: boolean;
  sellos?: { icontec?: FrozenSeal | null; certificaciones?: FrozenSeal[] };
  version?: number;
  id: number;
  consecutivo: string;
  fecha: string;
  tipo_servicio: TipoServicioCotizacion;
  metodo_esterilizacion?: 'EtO' | 'VAPOR' | 'NO_APLICA';
  aplica_esterilizacion?: boolean;
  aplica_empaque?: boolean;
  aplica_transporte?: boolean;
  valor_transporte?: number | string;
  estado: string;
  aprobador_interno_id?: number | null;
  aprobado_internamente_at?: string | null;
  fecha_emision?: string | null;
  pdf_url?: string | null;
  hash_pdf?: string | null;
  subtotal: string | number;
  iva: string | number;
  iva_tasa?: string | null;
  iva_version_id?: number | null;
  total: string | number;
  condiciones_comerciales?: string | null;
  tiempo_despacho?: string | null;
  transporte?: string | null;
  forma_pago?: string | null;
  validez_oferta?: string | null;
  precio_incluye?: string | null;
  precio_no_incluye?: string | null;
  cliente_id: number;
  creador_id?: number | null;
  creador?: {
    id?: number;
    nombre: string;
    apellido?: string | null;
    cargo?: string | null;
    celular?: string | null;
    email_contacto?: string | null;
  } | null;
  cliente?: ClienteDatosDocumento;
  items?: CotizacionItem[];
};

export type CotizacionPdfSnapshotV2 = {
  schema_version: 2;
  documento: {
    tipo: "COTIZACION";
    consecutivo: string;
    fecha_emision?: string;
  };
  formato: {
    format_code?: FormatoCanonicoCotizacion;
    quote_prefix?: string;
    format_metadata?: Partial<MetadataFormatoCanonico>;
    codigo?: string;
    version?: number;
    fecha_version?: string | null;
    configuracion_json?: Record<string, unknown>;
  };
  cliente?: ClienteDatosDocumento;
  firmas?: CotizacionPdfFirmas;
  cotizacion: Partial<Cotizacion> & { items?: CotizacionItem[] };
  sellos?: Cotizacion["sellos"];
  reconstruido?: boolean;
};

export function labelTipoServicio(tipo: TipoServicioCotizacion): string {
  return TIPOS_SERVICIO.find((t) => t.value === tipo)?.label ?? tipo;
}

export function formatearMoneda(value: string | number): string {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Number(value));
}

export function formatCurrency(value: string | number): string {
  return formatearMoneda(value);
}

export function isEditableDraft(quote: Cotizacion): boolean {
  return quote.estado?.toUpperCase() === "BORRADOR" && !quote.fecha_emision;
}

export function isInternallyApproved(quote: Cotizacion): boolean {
  return (
    quote.estado?.toUpperCase() === "APROBADA" &&
    quote.creador_id != null &&
    quote.aprobador_interno_id != null &&
    quote.aprobado_internamente_at != null &&
    quote.aprobador_interno_id !== quote.creador_id
  );
}

export function canRecordAcceptance(quote: Pick<Cotizacion, "estado" | "fecha_emision">): boolean {
  return quote.estado?.toUpperCase() === "EMITIDA" && Boolean(quote.fecha_emision);
}
