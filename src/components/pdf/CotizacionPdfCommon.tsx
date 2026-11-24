import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import type { Cotizacion } from "@/lib/types/cotizacion";
import type { PdfFormatMetadata } from "@/lib/utils/pdf-render-data";

export type PdfPalette = {
  accent: string;
  secondary: string;
  light: string;
  border: string;
};

const borderStyle = (palette: PdfPalette): CSSProperties => ({ borderColor: palette.border });

function issuedDate(value?: string | null): string {
  if (!value) return "";
  const civilDate = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (civilDate) return `${civilDate[3]}/${civilDate[2]}/${civilDate[1]}`;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return new Intl.DateTimeFormat("es-CO", {
    timeZone: "America/Bogota",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(parsed);
}

function displayNumber(prefix: string | undefined, consecutive: string): string {
  if (!prefix) return consecutive;
  const normalizedPrefix = prefix.replace(/-+$/, "");
  return consecutive.startsWith(`${normalizedPrefix}-`)
    ? consecutive
    : `${normalizedPrefix}-${consecutive.replace(/^(?:COT-[A-Z]+-)+/, "")}`;
}

export function PdfDocumentHeader({
  data,
  metadata,
  palette,
}: {
  data: Cotizacion;
  metadata?: PdfFormatMetadata;
  palette: PdfPalette;
}) {
  const seals = data.sellos?.certificaciones?.length
    ? data.sellos.certificaciones
    : data.sellos?.icontec
      ? [data.sellos.icontec]
      : [];
  const canonical = metadata?.formatMetadata ?? data.format_metadata;
  const title = canonical?.title || metadata?.title || "COTIZACIÓN STERINOVA";
  const subtitle = canonical?.subtitle || metadata?.subtitle || "Cotización de Servicios";
  const number = displayNumber(metadata?.quotePrefix ?? data.quote_prefix, data.consecutivo);
  const control = metadata?.documentControl ?? {
    codigo: metadata?.codigo ?? "",
    versionLabel: metadata?.versionLabel ?? "",
    fechaVersion: metadata?.fechaVersion ?? "",
  };

  return (
    <>
      <header className="grid grid-cols-[1fr_1fr_0.8fr] items-center gap-3 border-b-2 pb-[4mm]" style={{ borderColor: palette.accent }}>
        <Image src="/Logo1.png" alt="Sterinova — Aseguramiento en esterilización" width={440} height={180} unoptimized className="h-auto w-[43mm] object-contain" />
        {seals.length ? (
          <div className="flex flex-wrap items-center justify-center gap-1">
            {seals.map((seal) => <Image key={`${seal.sello_id}-${seal.version_id}`} src={seal.imagen_src} alt={seal.nombre_norma || "Sello de certificación"} width={442} height={110} unoptimized className="h-auto max-h-[18mm] w-[32mm] object-contain" />)}
          </div>
        ) : <div aria-label="Sellos de certificación" />}
        <div className="text-right text-[7.5pt] leading-[1.5]" style={{ color: palette.accent }}>
          {control.codigo ? <p className="font-bold">{control.codigo}</p> : null}
          {control.versionLabel ? <p>VERSIÓN: {control.versionLabel}</p> : null}
          {control.fechaVersion ? <p>{control.fechaVersion}</p> : null}
        </div>
      </header>
      <table className="mt-[3mm] w-full table-fixed border-collapse text-[8pt]">
        <tbody>
          <tr>
            <th className="w-[36%] border px-[3mm] py-[1.4mm] text-left font-bold text-white" style={{ backgroundColor: palette.accent, borderColor: palette.accent }}>Cotización No.</th>
            <td className="w-[64%] border px-[3mm] py-[1.4mm] font-semibold" style={borderStyle(palette)}>{number}</td>
          </tr>
          <tr>
            <th className="border px-[3mm] py-[1.4mm] text-left font-bold text-white" style={{ backgroundColor: palette.accent, borderColor: palette.accent }}>FECHA</th>
            <td className="border px-[3mm] py-[1.4mm]" style={borderStyle(palette)}>{issuedDate(data.fecha_emision ?? data.fecha)}</td>
          </tr>
        </tbody>
      </table>
      <section className="mb-[3mm] mt-[3mm] text-center">
        <h1 className="text-[16pt] font-bold leading-tight" style={{ color: palette.accent }}>{title}</h1>
        <h2 className="mt-[1mm] text-[10pt] font-semibold" style={{ color: palette.secondary }}>{subtitle}</h2>
      </section>
      {canonical?.intro || metadata?.intro ? (
        <section className="my-[3mm] text-justify text-[8.5pt] leading-[1.35]">
          <p>{canonical?.intro || metadata?.intro}</p>
        </section>
      ) : null}
    </>
  );
}

const clientFields = [
  ["CLIENTE", (data: Cotizacion) => data.cliente?.razon_social],
  ["NIT / C.C. / C.E. / OTRO", (data: Cotizacion) => data.cliente?.nit],
  ["CONTACTO", (data: Cotizacion) => data.cliente?.contacto],
  ["CARGO", (data: Cotizacion) => data.cliente?.cargo],
  ["TELÉFONO", (data: Cotizacion) => data.cliente?.telefono],
  ["E-MAIL", (data: Cotizacion) => data.cliente?.email],
  ["DIRECCIÓN", (data: Cotizacion) => data.cliente?.direccion],
  ["CIUDAD", (data: Cotizacion) => data.cliente?.ciudad],
] as const;

export function PdfCustomerGrid({ data, palette }: { data: Cotizacion; palette: PdfPalette }) {
  return (
    <table className="w-full table-fixed border-collapse text-[8pt]"><tbody>
      {clientFields.map(([label, getValue]) => (
        <tr key={label} className="break-inside-avoid">
          <th scope="row" className="w-[38%] border px-[2.5mm] py-[0.9mm] text-left font-bold" style={{ backgroundColor: palette.light, borderColor: palette.border, color: palette.accent }}>{label}</th>
          <td className="whitespace-pre-line break-words border px-[2.5mm] py-[0.9mm]" style={borderStyle(palette)}>{getValue(data)?.trim() || ""}</td>
        </tr>
      ))}
    </tbody></table>
  );
}

const commercialTerms = [
  ["TIEMPO DE DESPACHO", (data: Cotizacion) => data.tiempo_despacho],
  ["TRANSPORTE", (data: Cotizacion) => data.transporte],
  ["FORMA DE PAGO", (data: Cotizacion) => data.forma_pago],
  ["VALIDEZ DE LA OFERTA", (data: Cotizacion) => data.validez_oferta],
  ["EL PRECIO INCLUYE", (data: Cotizacion) => data.precio_incluye],
  ["EL PRECIO NO INCLUYE", (data: Cotizacion) => data.precio_no_incluye],
] as const;

export function PdfCommercialTerms({ data, palette }: { data: Cotizacion; palette: PdfPalette }) {
  return (
    <section className="mt-[2.5mm]">
      <h2 className="mb-[1.5mm] text-[9pt] font-bold tracking-wide" style={{ color: palette.accent }}>CONDICIONES COMERCIALES</h2>
      <table className="w-full table-fixed border-collapse text-[7.5pt]"><tbody>
        {commercialTerms.map(([label, getValue]) => (
          <tr key={label} className="break-inside-avoid">
            <th scope="row" className="w-[38%] border px-[2mm] py-[0.8mm] text-left font-bold" style={{ backgroundColor: palette.light, borderColor: palette.border, color: palette.accent }}>{label}</th>
            <td className="whitespace-pre-line break-words border px-[2mm] py-[0.8mm]" style={borderStyle(palette)}>{getValue(data)?.trim() || ""}</td>
          </tr>
        ))}
        {data.condiciones_comerciales?.trim() ? <tr><th className="border px-[2mm] py-[0.8mm] text-left" style={{ backgroundColor: palette.light, borderColor: palette.border }}>CONDICIONES ADICIONALES</th><td className="whitespace-pre-line break-words border px-[2mm] py-[0.8mm]" style={borderStyle(palette)}>{data.condiciones_comerciales}</td></tr> : null}
      </tbody></table>
    </section>
  );
}

export function PdfDetailHeading({ children, palette }: { children: ReactNode; palette: PdfPalette }) {
  return <h2 className="mb-[2mm] border-b pb-[1.5mm] text-[9pt] font-bold tracking-wide" style={{ borderColor: palette.border, color: palette.accent }}>{children}</h2>;
}
