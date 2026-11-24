import type { ComponentProps } from 'react';
import { CertificadoPDF } from './CertificadoPDF';
import { LegacyCertificadoPDF } from './LegacyCertificadoPDF';

type CertificadoPdfProps = ComponentProps<typeof CertificadoPDF>;
type LegacyCertificadoPdfProps = ComponentProps<typeof LegacyCertificadoPDF>;

export type CertificadoPdfRendererProps = {
  schemaVersion?: number;
  data: CertificadoPdfProps['data'] | LegacyCertificadoPdfProps['data'];
};

export function CertificadoPdfRenderer({
  schemaVersion = 2,
  data,
}: CertificadoPdfRendererProps) {
  if (schemaVersion === 2) {
    return <CertificadoPDF data={data as CertificadoPdfProps['data']} />;
  }

  return (
    <LegacyCertificadoPDF
      data={data as LegacyCertificadoPdfProps['data']}
    />
  );
}
