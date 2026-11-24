"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Download, LoaderCircle } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { api, downloadPdfFromBackend } from "@/lib/api/client";
import { getApiErrorMessage, getAsyncApiErrorMessage } from "@/lib/api/errors";
import type { CertificadoEsterilizacion } from "@/lib/types/calidad";
import { CertificadoPDF } from "@/components/pdf/CertificadoPDF";
import { useSession } from "@/context/session";

export default function CertificadoDescargaPage() {
  const { can } = useSession();
  const canDownload = can("certificados.descargar");
  const canCancel = can("certificados.anular");
  const params = useParams<{ id: string }>();
  const certificateId = Number(params.id);
  const pdfRef = useRef<HTMLDivElement>(null);
  const [certificate, setCertificate] =
    useState<CertificadoEsterilizacion | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelPassword, setCancelPassword] = useState("");
  const [cancelError, setCancelError] = useState("");
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    let active = true;
    if (!Number.isInteger(certificateId) || certificateId < 1)
      return () => {
        active = false;
      };
    api
      .get<CertificadoEsterilizacion>(`/certificados/${certificateId}`)
      .then(({ data }) => {
        if (active) setCertificate(data);
      })
      .catch((cause: unknown) => {
        if (active) setError(getApiErrorMessage(cause));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [certificateId]);

  async function downloadPdf() {
    if (!certificate || !canDownload || downloading) return;
    setDownloading(true);
    setError("");
    try {
      await downloadPdfFromBackend(
        `/certificados/${certificate.id}/descargar`,
        `CERTIFICADO-ESTERILIZACION-${certificate.consecutivo}.pdf`,
      );
    } catch (cause) {
      setError(await getAsyncApiErrorMessage(cause));
    } finally {
      setDownloading(false);
    }
  }

  async function cancelCertificate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!certificate || !canCancel || cancelling || !cancelReason.trim() || !cancelPassword) return;
    setCancelling(true);
    setCancelError("");
    try {
      const { data } = await api.patch<CertificadoEsterilizacion>(`/certificados/${certificate.id}/anular`, {
        motivo: cancelReason.trim(),
        password: cancelPassword,
      });
      setCertificate(data);
      setCancelOpen(false);
      setCancelPassword("");
      setCancelReason("");
    } catch (cause) {
      setCancelError(getApiErrorMessage(cause));
    } finally {
      setCancelling(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/calidad"
            className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-secondary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden /> Volver a Calidad
          </Link>
          <h1 className="text-3xl font-bold text-surface-foreground">
            Certificado {certificate?.consecutivo ?? ""}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Documento oficial de esterilización · R-AQ-09 · Versión 05
          </p>
          {certificate ? <p className="mt-2 text-sm font-semibold">Estado: {certificate.estado}{certificate.estado === "Anulado" && certificate.motivo_anulacion ? ` · ${certificate.motivo_anulacion}` : ""}</p> : null}
        </div>
        <div className="flex flex-wrap gap-2">
        {canCancel && certificate?.estado === "Aprobado" ? <button type="button" onClick={() => { setCancelError(""); setCancelOpen(true); }} className="rounded-control border border-error px-4 py-2 text-sm font-semibold text-error-foreground">Anular certificado</button> : null}
        {canDownload ? <button
          type="button"
          onClick={() => void downloadPdf()}
          disabled={loading || downloading || !certificate?.pdf_url}
          className="inline-flex items-center gap-2 rounded-lg bg-secondary px-5 py-3 text-sm font-bold text-secondary-foreground shadow-sm hover:bg-secondary-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {downloading ? (
            <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden />
          ) : (
            <Download className="h-4 w-4" aria-hidden />
          )}
          {downloading ? "Descargando PDF..." : "Descargar PDF Oficial"}
        </button> : null}
        </div>
      </div>

      {error ? (
        <p
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          role="alert"
        >
          {error}
        </p>
      ) : null}
      {!Number.isInteger(certificateId) || certificateId < 1 ? (
        <p
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          role="alert"
        >
          El certificado solicitado no es válido.
        </p>
      ) : null}
      {loading && Number.isInteger(certificateId) ? (
        <div className="rounded-xl bg-surface p-10 text-center text-secondary">
          Cargando certificado...
        </div>
      ) : null}
      {!loading && certificate ? (
        <>
          <div className="overflow-auto rounded-xl bg-slate-200 p-4 shadow-inner print:overflow-visible print:bg-surface print:p-0">
            <div className="pdf-print-root certificate-print-root mx-auto w-fit">
              <CertificadoPDF ref={pdfRef} data={certificate} />
            </div>
          </div>
        </>
      ) : null}
      <Modal open={cancelOpen} title="Anular certificado" description="Registre el motivo y confirme con su contraseña. La anulación quedará auditada." onClose={() => { if (!cancelling) setCancelOpen(false); }}>
        <form onSubmit={(event) => void cancelCertificate(event)} className="space-y-4">
          <label className="block text-sm font-medium">Motivo
            <textarea required maxLength={2000} value={cancelReason} onChange={(event) => setCancelReason(event.target.value)} className="mt-1 w-full rounded-control border border-surface-border p-3" rows={3} />
          </label>
          <label className="block text-sm font-medium">Contraseña actual
            <input required type="password" autoComplete="current-password" value={cancelPassword} onChange={(event) => setCancelPassword(event.target.value)} className="mt-1 w-full rounded-control border border-surface-border p-3" />
          </label>
          {cancelError ? (
            <p role="alert" className="rounded-control border border-error/30 bg-error-light px-3 py-2 text-sm font-medium text-error-foreground">
              {cancelError}
            </p>
          ) : null}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setCancelOpen(false)} disabled={cancelling} className="rounded-control px-3 py-2 text-sm">Cancelar</button>
            <button type="submit" disabled={cancelling || !cancelReason.trim() || !cancelPassword} className="rounded-control bg-error px-3 py-2 text-sm font-semibold text-white disabled:opacity-60">{cancelling ? "Anulando..." : "Confirmar anulación"}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
