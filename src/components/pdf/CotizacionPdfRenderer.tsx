import type { ComponentProps } from 'react';
import { CotizacionPDF } from './CotizacionPDF';
import { LegacyCotizacionPDF } from './LegacyCotizacionPDF';

type CotizacionPdfProps = ComponentProps<typeof CotizacionPDF>;

export type CotizacionPdfRendererProps = {
  schemaVersion?: number;
  data: CotizacionPdfProps['data'];
  metadata?: CotizacionPdfProps['metadata'];
  creatorMode?: CotizacionPdfProps['creatorMode'];
};

export function CotizacionPdfRenderer({
  schemaVersion = 2,
  data,
  metadata,
  creatorMode,
}: CotizacionPdfRendererProps) {
  if (schemaVersion === 2) {
    return (
      <CotizacionPDF
        data={data}
        metadata={metadata}
        creatorMode={creatorMode}
      />
    );
  }

  return (
    <LegacyCotizacionPDF
      data={data}
      metadata={metadata}
      creatorMode={creatorMode}
    />
  );
}
