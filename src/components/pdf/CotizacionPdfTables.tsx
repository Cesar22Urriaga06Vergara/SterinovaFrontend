import Image from "next/image";
import type { ReactNode } from "react";
import type { Cotizacion, CotizacionItem } from "@/lib/types/cotizacion";
import { formatearMoneda } from "@/lib/types/cotizacion";
import type { PdfPalette } from "./CotizacionPdfCommon";

function cellClass(align: "left" | "center" | "right" = "left") {
  const alignment = { left: "text-left", center: "text-center", right: "text-right" }[align];
  return `whitespace-pre-line break-words border px-[1.5mm] py-[1.1mm] ${alignment}`;
}

function headerRow(labels: string[], palette: PdfPalette) {
  return <tr className="break-inside-avoid">{labels.map((label) => <th key={label} className="border px-[1.5mm] py-[1.6mm] text-center font-bold text-white" style={{ backgroundColor: palette.secondary, borderColor: palette.secondary }}>{label}</th>)}</tr>;
}

function ServiceRows({ items, palette }: { items: CotizacionItem[]; palette: PdfPalette }) {
  return <>
    {items.map((item, index) => <tr key={item.id ?? `${item.descripcion}-${index}`} className="break-inside-avoid">
      <td className={cellClass()} style={{ borderColor: palette.border }}>{item.descripcion}</td>
      <td className={cellClass("center")} style={{ borderColor: palette.border }}>{item.cantidad}{item.unidad ? ` ${item.unidad}` : ""}</td>
      <td className={cellClass("right")} style={{ borderColor: palette.border }}>{formatearMoneda(item.valor_unitario)}</td>
      <td className={cellClass("right")} style={{ borderColor: palette.border }}>{formatearMoneda(item.valor_total)}</td>
    </tr>)}
  </>;
}

type InsumoGroup = { category: "EMPAQUES" | "MONITOREO" | "EQUIPOS" | "GENERAL"; title: string; items: CotizacionItem[]; columns: string[] };

function splitInsumos(items: CotizacionItem[]): InsumoGroup[] {
  const definitions: Omit<InsumoGroup, "items">[] = [
    { category: "EMPAQUES", title: "EMPAQUES PARA ESTERILIZACIÓN", columns: ["REFERENCIA", "CANTIDAD", "PRECIO UNITARIO", "VALOR TOTAL", "MARCA"] },
    { category: "MONITOREO", title: "MONITOREO ESTERILIZACIÓN", columns: ["CÓDIGO", "REFERENCIA", "MÉTODO DE ESTERILIZACIÓN", "PRESENTACIÓN", "CANTIDAD", "PRECIO PRESENTACIÓN", "VALOR TOTAL"] },
    { category: "EQUIPOS", title: "EQUIPOS APOYO TECNOLÓGICO", columns: ["CÓDIGO", "IMAGEN", "DESCRIPCIÓN DEL EQUIPO", "CANTIDAD", "PRECIO DE VENTA", "VALOR TOTAL"] },
    { category: "GENERAL", title: "OTROS INSUMOS / GENERAL", columns: ["CÓDIGO", "REFERENCIA", "CANTIDAD", "PRECIO UNITARIO", "VALOR TOTAL", "MARCA"] },
  ];
  return definitions.map((definition) => ({
    ...definition,
    items: items.filter((item) => (item.categoria === "EMPAQUES" || item.categoria === "MONITOREO" || item.categoria === "EQUIPOS" ? item.categoria : "GENERAL") === definition.category),
  })).filter((group) => group.items.length > 0);
}

function InsumoCells({ group, item, palette }: { group: InsumoGroup; item: CotizacionItem; palette: PdfPalette }) {
  const price = formatearMoneda(item.valor_unitario);
  const total = formatearMoneda(item.valor_total);
  let values: ReactNode[];
  if (group.category === "EMPAQUES") {
    values = [item.referencia || item.descripcion, item.cantidad, price, total, item.marca || ""];
  } else if (group.category === "MONITOREO") {
    values = [item.codigo || "", item.referencia || "", item.metodo || "", item.presentacion || "", item.cantidad, price, total];
  } else if (group.category === "EQUIPOS") {
    values = [item.codigo || "", item.imagen_src ? <Image src={item.imagen_src} alt={`Imagen de ${item.descripcion}`} width={100} height={70} unoptimized className="mx-auto h-[16mm] w-[22mm] object-contain" /> : "", item.descripcion, item.cantidad, price, total];
  } else {
    values = [item.codigo || "", item.referencia || item.descripcion, item.cantidad, price, total, item.marca || ""];
  }
  return <tr className="break-inside-avoid">{values.map((value, index) => <td key={`${item.id ?? item.descripcion}-${index}`} className={cellClass(index === 1 && group.category === "EQUIPOS" ? "center" : index >= group.columns.length - 2 ? "right" : "left")} style={{ borderColor: palette.border }}>{value}</td>)}</tr>;
}

export function CotizacionServicesTable({ items, palette }: { items: CotizacionItem[]; palette: PdfPalette }) {
  return <table className="w-full table-fixed border-collapse text-[8pt]"><thead className="table-header-group">{headerRow(["DESCRIPCIÓN", "CANTIDAD", "VALOR UNITARIO", "VALOR TOTAL"], palette)}</thead><tbody>
    {items.length ? <ServiceRows items={items} palette={palette} /> : <tr><td colSpan={4} className="border px-2 py-2 text-center" style={{ borderColor: palette.border }}>No hay ítems registrados.</td></tr>}
  </tbody></table>;
}

export function CotizacionInsumosTables({ items, palette }: { items: CotizacionItem[]; palette: PdfPalette }) {
  const groups = splitInsumos(items);
  if (!groups.length) return <p className="border px-2 py-2 text-center text-[8pt]" style={{ borderColor: palette.border }}>No hay ítems registrados.</p>;
  return <div className="space-y-[2.5mm]">{groups.map((group) => <section key={group.category} className="break-inside-avoid">
    <h3 className="border px-[2mm] py-[1.2mm] text-[8pt] font-bold" style={{ backgroundColor: palette.light, borderColor: palette.border, color: palette.secondary }}>{group.title}</h3>
    <table className="w-full table-fixed border-collapse text-[7.5pt]"><thead className="table-header-group">{headerRow(group.columns, palette)}</thead><tbody>
      {group.items.map((item, index) => <InsumoCells key={item.id ?? `${item.descripcion}-${index}`} group={group} item={item} palette={palette} />)}
    </tbody></table>
  </section>)}</div>;
}

export function CotizacionPdfTotal({ data, palette }: { data: Cotizacion; palette: PdfPalette }) {
  return <table className="ml-auto mt-[2mm] w-[48%] table-fixed border-collapse text-[8pt]"><tbody>
    <tr className="break-inside-avoid font-bold" style={{ backgroundColor: palette.light }}>
      <th className="w-[55%] border px-[2mm] py-[1.5mm] text-right" style={{ borderColor: palette.border, color: palette.accent }}>TOTAL (IVA INCLUIDO)</th>
      <td className="border px-[2mm] py-[1.5mm] text-right" style={{ borderColor: palette.border, color: palette.accent }}>{formatearMoneda(data.total)}</td>
    </tr>
  </tbody></table>;
}
