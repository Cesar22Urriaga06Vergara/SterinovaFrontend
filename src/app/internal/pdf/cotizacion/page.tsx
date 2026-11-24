import { Suspense } from 'react';
import { headers } from 'next/headers';
import { connection } from 'next/server';
import { notFound } from 'next/navigation';
import { CotizacionPdfRenderer } from '@/components/pdf/CotizacionPdfRenderer';
import { cotizacionFromPdfSnapshot, formatMetadataFromSnapshot } from '@/lib/utils/pdf-render-data';
import { readPdfRenderToken } from '@/lib/utils/pdf-render-token';
import type { TipoServicioCotizacion } from '@/lib/types/cotizacion';

export default function RenderCotizacionPage() {
  return <Suspense fallback={<main className="pdf-render-page" />}><RenderCotizacionDocument /></Suspense>;
}

function decodeSnapshot(token: string, secret: string) {
  try {
    return readPdfRenderToken(token, 'cotizacion', secret);
  } catch {
    notFound();
  }
}

async function RenderCotizacionDocument() {
  await connection();
  const requestHeaders = await headers();
  const token = requestHeaders.get('x-pdf-render-token');
  const secret = process.env.PDF_RENDER_SECRET ?? '';
  if (!token || !secret) notFound();

  const snapshot = decodeSnapshot(token, secret);
  const formato = snapshot.formato as Record<string, unknown>;
  return (
    <main className="pdf-print-root pdf-render-page">
      <CotizacionPdfRenderer
        schemaVersion={snapshot.schema_version as number | undefined}
        data={cotizacionFromPdfSnapshot(snapshot)}
        metadata={formatMetadataFromSnapshot(
          formato,
          (snapshot.cotizacion as Record<string, unknown> | undefined)?.tipo_servicio as TipoServicioCotizacion | undefined,
        )}
      />
    </main>
  );
}
