"use client";

import { forwardRef } from "react";
import type { CSSProperties } from "react";
import { canonicalFormatForLegacyType } from "@/lib/domain/cotizacion-pdf-content";
import type { Cotizacion } from "@/lib/types/cotizacion";
import type { PdfFormatMetadata } from "@/lib/utils/pdf-render-data";
import {
  CotizacionInsumosTables,
  CotizacionPdfTotal,
  CotizacionServicesTable,
} from "./CotizacionPdfTables";
import {
  PdfCommercialTerms,
  PdfCustomerGrid,
  PdfDetailHeading,
  PdfDocumentHeader,
  type PdfPalette,
} from "./CotizacionPdfCommon";
import { PdfSignatureBlock } from "./CotizacionPdfSignatures";

type Props = {
  data: Cotizacion;
  metadata?: PdfFormatMetadata;
  creatorMode?: "document" | "preview";
};

const templateStyles: Record<Cotizacion["tipo_servicio"], PdfPalette & {
  horizontalPadding: string;
  topPadding: string;
  bottomPadding: string;
}> = {
  INDUSTRIAL_ETO: { accent: "#008000", secondary: "#008000", light: "#FFFFFF", border: "#A6C9A6", horizontalPadding: "20mm", topPadding: "12mm", bottomPadding: "10mm" },
  INSTITUCIONAL_ETO: { accent: "#365F91", secondary: "#365F91", light: "#FFFFFF", border: "#A9B9D0", horizontalPadding: "19mm", topPadding: "12mm", bottomPadding: "10mm" },
  INSTITUCIONAL_VAPOR: { accent: "#00B0F0", secondary: "#00B0F0", light: "#FFFFFF", border: "#9CCFE3", horizontalPadding: "19mm", topPadding: "12mm", bottomPadding: "10mm" },
  INSUMOS: { accent: "#000000", secondary: "#4472C4", light: "#D9E1F2", border: "#B4C7E7", horizontalPadding: "12mm", topPadding: "12mm", bottomPadding: "10mm" },
  LAVANDERIA: { accent: "#980098", secondary: "#990099", light: "#FFFFFF", border: "#D0A6D0", horizontalPadding: "20mm", topPadding: "12mm", bottomPadding: "10mm" },
  FARMACEUTICO: { accent: "#008000", secondary: "#008000", light: "#FFFFFF", border: "#A6C9A6", horizontalPadding: "20mm", topPadding: "12mm", bottomPadding: "10mm" },
  FABRICANTE: { accent: "#365F91", secondary: "#365F91", light: "#FFFFFF", border: "#A9B9D0", horizontalPadding: "19mm", topPadding: "12mm", bottomPadding: "10mm" },
};

export const CotizacionPDF = forwardRef<HTMLDivElement, Props>(
  function CotizacionPDF({ data, metadata }, ref) {
    const baseTemplate = templateStyles[data.tipo_servicio] ?? templateStyles.INDUSTRIAL_ETO;
    const template = {
      ...baseTemplate,
      horizontalPadding: data.format_code === "VENTA_INSUMOS" ? "12mm" : baseTemplate.horizontalPadding,
    };
    const documentStyle = {
      padding: `${template.topPadding} ${template.horizontalPadding} ${template.bottomPadding}`,
    } satisfies CSSProperties;
    const formatCode = metadata?.formatCode ?? data.format_code ?? canonicalFormatForLegacyType(data.tipo_servicio);
    const isSupplies = formatCode === "VENTA_INSUMOS";
    const items = data.items ?? [];

    return (
      <article
        ref={ref}
        className="cotizacion-pdf pdf-document box-border bg-white text-[9pt] leading-[1.25] text-[#222222]"
        data-pdf-accent={template.accent}
        data-pdf-document="cotizacion"
        data-pdf-schema-version="2"
        data-pdf-format-code={formatCode}
        data-pdf-reconstruido={data.reconstruido ? "true" : "false"}
      >
        <div className="min-h-[267mm]" style={documentStyle}>
          <PdfDocumentHeader data={data} metadata={metadata} palette={template} />
          <PdfCustomerGrid data={data} palette={template} />

          <PdfDetailHeading palette={template}>DETALLE DE COTIZACIÓN</PdfDetailHeading>
          {isSupplies
            ? <CotizacionInsumosTables items={items} palette={template} />
            : <CotizacionServicesTable items={items} palette={template} />}
          <CotizacionPdfTotal data={data} palette={template} />

          <PdfCommercialTerms data={data} palette={template} />
          <PdfSignatureBlock data={data} palette={template} />
          <footer className="mt-[2mm] flex flex-wrap items-center justify-between gap-2 border-t pt-[1mm] text-[6.5pt] text-slate-600 break-inside-avoid" style={{ borderColor: template.border }}>
            <span>{metadata?.documentControl?.codigo || metadata?.codigo || ""}{metadata?.documentControl?.versionLabel ? ` | VERSIÓN: ${metadata.documentControl.versionLabel}` : metadata?.versionLabel ? ` | VERSIÓN: ${metadata.versionLabel}` : ""}{metadata?.documentControl?.fechaVersion ? ` | ${metadata.documentControl.fechaVersion}` : metadata?.fechaVersion ? ` | ${metadata.fechaVersion}` : ""}</span>
            <span>STERINOVA | Documento controlado</span>
          </footer>
        </div>
      </article>
    );
  },
);

export default CotizacionPDF;
