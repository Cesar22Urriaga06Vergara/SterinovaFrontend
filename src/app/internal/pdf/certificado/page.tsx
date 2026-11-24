import { Suspense } from 'react';
import { headers } from 'next/headers';
import { connection } from 'next/server';
import { notFound } from 'next/navigation';
import { CertificadoPdfRenderer } from '@/components/pdf/CertificadoPdfRenderer';
import { certificadoFromPdfSnapshot } from '@/lib/utils/pdf-render-data';
import { readPdfRenderToken } from '@/lib/utils/pdf-render-token';

export default function RenderCertificadoPage() {
  return <Suspense fallback={<main className="pdf-render-page" />}><RenderCertificadoDocument /></Suspense>;
}

function decodeSnapshot(token: string, secret: string) {
  try {
    return readPdfRenderToken(token, 'certificado', secret);
  } catch {
    notFound();
  }
}

async function RenderCertificadoDocument() {
  await connection();
  const requestHeaders = await headers();
  const token = requestHeaders.get('x-pdf-render-token');
  const secret = process.env.PDF_RENDER_SECRET ?? '';
  if (!token || !secret) notFound();

  const snapshot = decodeSnapshot(token, secret);
  return (
    <main className="pdf-print-root pdf-render-page">
      <CertificadoPdfRenderer
        schemaVersion={snapshot.schema_version as number | undefined}
        data={certificadoFromPdfSnapshot(snapshot)}
      />
    </main>
  );
}
