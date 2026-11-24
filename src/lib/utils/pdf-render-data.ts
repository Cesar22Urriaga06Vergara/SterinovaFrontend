import type { Cotizacion, FormatoCanonicoCotizacion, MetadataFormatoCanonico, TipoServicioCotizacion } from '@/lib/types/cotizacion';
import type { CertificadoEsterilizacion } from '@/lib/types/calidad';
import { canonicalFormatForLegacyType, getCotizacionPdfContent } from '@/lib/domain/cotizacion-pdf-content';

type Snapshot = Record<string, unknown>;

export type PdfFormatMetadata = {
  codigo: string;
  versionLabel: string;
  fechaVersion: string;
  documentControl?: {
    codigo: string;
    versionLabel: string;
    fechaVersion: string;
  };
  title?: string;
  subtitle?: string;
  intro?: string;
  formatCode?: FormatoCanonicoCotizacion;
  quotePrefix?: string;
  formatMetadata?: MetadataFormatoCanonico;
  configuration?: Record<string, unknown>;
};

const canonicalPrefixes: Record<FormatoCanonicoCotizacion, string> = {
  SERV_ETO_FARMA: 'COT-CEMFA',
  SERV_ETO_FAB: 'COT-CMED',
  SERV_ETO_INST: 'COT-CME',
  SERV_VAPOR_INST: 'COT-CME',
  SERV_LAV_FARMA: 'COT-LAV',
  VENTA_INSUMOS: 'COT-CMI',
};

const canonicalCodes = new Set<FormatoCanonicoCotizacion>([
  'SERV_ETO_FARMA', 'SERV_ETO_FAB', 'SERV_ETO_INST', 'SERV_VAPOR_INST', 'SERV_LAV_FARMA', 'VENTA_INSUMOS',
]);

function record(value: unknown): Snapshot {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Snapshot : {};
}

function text(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function signature(value: unknown, fallback?: Snapshot): NonNullable<Cotizacion['firmas']>['realizo'] {
  const raw = record(value);
  const legacy = fallback ?? {};
  if (!Object.keys(raw).length && !Object.keys(legacy).length) return null;
  const pick = (...values: unknown[]) => values.map(text).find(Boolean) ?? null;
  return {
    nombre: pick(raw.nombre, legacy.nombre, legacy.name),
    cargo: pick(raw.cargo, legacy.cargo, legacy.role),
    celular: pick(raw.celular, legacy.celular, legacy.phone),
    correo: pick(raw.correo, raw.email_contacto, legacy.correo, legacy.email_contacto, legacy.email),
  };
}

function versionLabel(value: unknown): string {
  const label = typeof value === 'number' ? String(value) : text(value) ?? '';
  return /^\d+$/.test(label) ? label.padStart(2, '0') : label;
}

function versionDate(value: unknown): string {
  const raw = text(value) ?? '';
  const isoDate = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoDate) return `${isoDate[3]}-${isoDate[2]}-${isoDate[1]}`;
  const slashDate = raw.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (slashDate) return `${slashDate[1]}-${slashDate[2]}-${slashDate[3]}`;
  return raw;
}

export function formatMetadataFromSnapshot(formatoValue: Snapshot, tipoServicio?: TipoServicioCotizacion): PdfFormatMetadata {
  const formato = record(formatoValue);
  const config = record(formato.configuracion_json);
  const code = text(config.document_code) ?? text(formato.codigo) ?? '';
  const label = versionLabel(config.version_label ?? config.version ?? formato.version);
  const date = versionDate(config.version_date ?? config.fecha_version ?? formato.fecha_version);
  const rawFormatCode = text(formato.format_code);
  const formatCode = rawFormatCode && canonicalCodes.has(rawFormatCode as FormatoCanonicoCotizacion)
    ? rawFormatCode as FormatoCanonicoCotizacion
    : tipoServicio ? canonicalFormatForLegacyType(tipoServicio) : undefined;
  const legacyContent = tipoServicio ? getCotizacionPdfContent(tipoServicio) : undefined;
  const rawCanonicalMetadata = record(formato.format_metadata);
  const formatMetadata: MetadataFormatoCanonico | undefined = formatCode ? {
    prefix: text(rawCanonicalMetadata.prefix) ?? text(formato.quote_prefix) ?? canonicalPrefixes[formatCode],
    title: text(rawCanonicalMetadata.title) ?? text(formato.title) ?? legacyContent?.title ?? 'COTIZACIÓN STERINOVA',
    subtitle: text(rawCanonicalMetadata.subtitle) ?? legacyContent?.subtitle ?? 'Cotización de Servicios',
    intro: text(rawCanonicalMetadata.intro) ?? text(Array.isArray(config.paragraphs) ? config.paragraphs[0] : undefined) ?? legacyContent?.paragraphs[0] ?? '',
  } : undefined;
  return {
    codigo: code,
    versionLabel: label,
    fechaVersion: date,
    documentControl: { codigo: code, versionLabel: label, fechaVersion: date },
    title: text(rawCanonicalMetadata.title) ?? text(config.title) ?? formatMetadata?.title,
    subtitle: text(rawCanonicalMetadata.subtitle) ?? text(config.subtitle) ?? formatMetadata?.subtitle,
    intro: text(rawCanonicalMetadata.intro) ?? formatMetadata?.intro,
    formatCode,
    quotePrefix: text(formato.quote_prefix) ?? formatMetadata?.prefix,
    formatMetadata,
    configuration: config,
  };
}

export function cotizacionFromPdfSnapshot(snapshot: Snapshot): Cotizacion {
  const quote = (snapshot.cotizacion ?? {}) as Record<string, unknown>;
  const items = (quote.items ?? []) as Cotizacion['items'];
  const snapshotSubtotal = Number(quote.subtotal ?? 0);
  const itemsSubtotal = (items ?? []).reduce((sum, item) => sum + Number(item.valor_total ?? 0), 0);
  // Older running API instances and persisted preview snapshots may not include
  // valor_transporte even though subtotal already contains it. Recover the
  // distinct amount from the frozen line totals so the PDF still reconciles.
  const transporte = quote.valor_transporte == null
    ? Math.max(0, Number((snapshotSubtotal - itemsSubtotal).toFixed(2)))
    : Number(quote.valor_transporte);
  const document = (snapshot.documento ?? {}) as Record<string, unknown>;
  const format = record(snapshot.formato);
  const metadata = formatMetadataFromSnapshot(format, quote.tipo_servicio as TipoServicioCotizacion | undefined);
  const cliente = snapshot.cliente as Cotizacion['cliente'];
  const frozenSignatures = record(snapshot.firmas ?? quote.firmas);
  const creator = record(snapshot.creador ?? quote.creador);
  const approver = record(snapshot.aprobador_interno ?? quote.aprobador_interno);
  return {
    id: Number(document.id ?? 0),
    consecutivo: String(document.consecutivo ?? ''),
    fecha: String(quote.fecha ?? ''),
    tipo_servicio: quote.tipo_servicio as TipoServicioCotizacion,
    metodo_esterilizacion: quote.metodo_esterilizacion as Cotizacion['metodo_esterilizacion'],
    aplica_esterilizacion: Boolean(quote.aplica_esterilizacion),
    aplica_empaque: Boolean(quote.aplica_empaque),
    aplica_transporte: Boolean(quote.aplica_transporte) || transporte > 0,
    valor_transporte: transporte,
    estado: 'EMITIDA',
    sellos:snapshot.sellos as Cotizacion['sellos'],
    fecha_emision: typeof document.fecha_emision === 'string' ? document.fecha_emision : null,
    format_code: metadata.formatCode,
    quote_prefix: metadata.quotePrefix,
    format_metadata: metadata.formatMetadata,
    reconstruido: snapshot.reconstruido === true,
    firmas: {
      realizo: signature(frozenSignatures.realizo, creator),
      aprobo: signature(frozenSignatures.aprobo, approver),
    },
    cliente_id: Number(cliente?.id ?? 0),
    cliente,
    items,
    subtotal: (quote.subtotal ?? 0) as Cotizacion['subtotal'],
    iva: (quote.iva ?? 0) as Cotizacion['iva'],
    iva_tasa: quote.iva_tasa as Cotizacion['iva_tasa'],
    iva_version_id: quote.iva_version_id as Cotizacion['iva_version_id'],
    total: (quote.total ?? 0) as Cotizacion['total'],
    condiciones_comerciales: typeof quote.condiciones_comerciales === 'string' ? quote.condiciones_comerciales : null,
    tiempo_despacho: typeof quote.tiempo_despacho === 'string' ? quote.tiempo_despacho : null,
    transporte: typeof quote.transporte === 'string' ? quote.transporte : null,
    forma_pago: typeof quote.forma_pago === 'string' ? quote.forma_pago : null,
    validez_oferta: typeof quote.validez_oferta === 'string' ? quote.validez_oferta : null,
    precio_incluye: typeof quote.precio_incluye === 'string' ? quote.precio_incluye : null,
    precio_no_incluye: typeof quote.precio_no_incluye === 'string' ? quote.precio_no_incluye : null,
  };
}

export function certificadoFromPdfSnapshot(snapshot: Snapshot): CertificadoEsterilizacion {
  const cycle = (snapshot.ciclo_esterilizacion ?? {}) as Record<string, unknown>;
  const certificate = (snapshot.certificado ?? {}) as Record<string, unknown>;
  const document = (snapshot.documento ?? {}) as Record<string, unknown>;
  const order = (cycle.orden ?? {}) as Record<string, unknown>;
  const orderCotizacion = (order.cotizacion ?? null) as Record<string, unknown> | null;
  const legacyOrder = (snapshot.orden_servicio ?? {}) as Record<string, unknown>;
  const legacyCotizacion = (snapshot.cotizacion ?? null) as Record<string, unknown> | null;
  const cliente = snapshot.cliente ?? null;
  const resolvedOrderCotizacion = orderCotizacion ?? (
    legacyCotizacion ? { ...legacyCotizacion, cliente } : null
  );
  const resolvedOrder = Object.keys(order).length ? order : legacyOrder;
  const approver = snapshot.aprobador ?? (
    typeof document.aprobador === 'string' ? { nombre: document.aprobador } : null
  );
  const cycleWithOrder = {
    ...cycle,
    id: Number(cycle.id ?? 0),
    orden: {
      ...resolvedOrder,
      consecutivo: resolvedOrder.consecutivo ?? '',
      cotizacion: resolvedOrderCotizacion,
    },
  } as unknown as CertificadoEsterilizacion['cicloEsterilizacion'];
  return {
    id: Number(document.id ?? 0),
    consecutivo: String(document.consecutivo ?? certificate.consecutivo ?? ''),
    token_publico: String(certificate.token_publico ?? document.token_publico ?? ''),
    ciclo_id: Number(cycle.id ?? 0),
    ciclo: String(certificate.ciclo ?? cycle.id ?? ''),
    equipo: String(cycle.equipo ?? ''),
    estado: 'Aprobado',
    created_at: String(document.fecha_emision ?? ''),
    aprobado_at: String(document.fecha_emision ?? ''),
    fecha_emision: String(document.fecha_emision ?? ''),
    fecha_vencimiento: String(document.fecha_vencimiento ?? ''),
    fecha_esterilizacion:String(document.fecha_esterilizacion??''),
    parametros_tecnicos: cycle,
    controles_biologicos: String(certificate.controles_biologicos ?? ''),
    aprobador: approver as CertificadoEsterilizacion['aprobador'],
    snapshot_datos: snapshot,
    cicloEsterilizacion: cycleWithOrder,
  };
}
