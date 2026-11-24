import type { Cotizacion, CotizacionPdfFirma } from "@/lib/types/cotizacion";
import type { PdfPalette } from "./CotizacionPdfCommon";

const defaults = {
  realizo: { nombre: "Juan José Hernández", cargo: "Analista Comercial", celular: "317 718 3115", correo: "comercial1@sterinova.co" },
  aprobo: { nombre: "Ing. Daniel Riveros", cargo: "Subgerente Comercial", celular: "318 338 8210", correo: "daniel.riveros@sterinova.co" },
};

function value(actual: string | null | undefined, fallback: string): string {
  return actual?.trim() || fallback;
}

function signatureBlock(label: string, signature: CotizacionPdfFirma | undefined, fallback: typeof defaults.realizo) {
  return {
    label,
    name: value(signature?.nombre, fallback.nombre),
    role: value(signature?.cargo, fallback.cargo),
    phone: value(signature?.celular, fallback.celular),
    email: value(signature?.correo, fallback.correo),
  };
}

export function PdfSignatureBlock({ data, palette }: { data: Cotizacion; palette: PdfPalette }) {
  const signatures = [
    signatureBlock("Realizó", data.firmas?.realizo, defaults.realizo),
    signatureBlock("Aprobó", data.firmas?.aprobo, defaults.aprobo),
  ];

  return (
    <section className="mt-[4mm] grid grid-cols-2 gap-[12mm] break-inside-avoid text-center text-[7.5pt]">
      {signatures.map((signature) => (
        <div key={signature.label} className="flex flex-col items-center">
          <div className="mb-[1.5mm] h-[8mm] w-full border-b" style={{ borderColor: palette.accent }} />
          <strong className="text-[8pt]" style={{ color: palette.accent }}>{signature.label}:</strong>
          <strong>{signature.name}</strong><span>{signature.role}</span>
          {signature.phone ? <span>Cel: {signature.phone}</span> : null}
          {signature.email ? <span>Email: {signature.email}</span> : null}
        </div>
      ))}
    </section>
  );
}
