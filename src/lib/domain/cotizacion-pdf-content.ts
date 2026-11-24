import type { FormatoCanonicoCotizacion, TipoServicioCotizacion } from "@/lib/types/cotizacion";

export type CotizacionPdfContent = {
  documentCode: string;
  title: string;
  subtitle: string;
  nitLabel: string;
  paragraphs: [string, string];
};

const commonInstitutionalIntroduction =
  "En atención a su solicitud, nos permitimos presentar nuestra cotización correspondiente al servicio de esterilización institucional con vapor de Sterinova, orientado a atender requerimientos de esterilización de productos compatibles con este método, especialmente en situaciones de contingencia. Nuestro servicio busca brindar una solución oportuna y confiable, de acuerdo con las necesidades y condiciones particulares de cada cliente.";

const serviceContent: Record<TipoServicioCotizacion, CotizacionPdfContent> = {
  INDUSTRIAL_ETO: {
    documentCode: "R-CM-07-1",
    title: "ESTERILIZACIÓN INDUSTRIAL",
    subtitle: "Cotización de Servicios",
    nitLabel: "NIT / C.C. / C.E. / OTRO",
    paragraphs: [
      "En atención a su solicitud, nos permitimos presentar nuestra cotización correspondiente al servicio de esterilización industrial con Óxido de Etileno (EtO) de Sterinova, dirigido al procesamiento de productos que requieren este método de esterilización. Nuestro servicio está orientado a brindar soluciones confiables y adaptadas a las características y necesidades de cada producto y proceso.",
      "A continuación, presentamos el alcance del servicio y las condiciones comerciales correspondientes a su solicitud.",
    ],
  },
  INSTITUCIONAL_ETO: {
    documentCode: "R-CM-07-2",
    title: "ESTERILIZACIÓN INSTITUCIONAL EtO",
    subtitle: "Cotización de Servicios",
    nitLabel: "NIT / C.C. / C.E. / OTRO:",
    paragraphs: [
      "En atención a su solicitud, nos permitimos presentar nuestra cotización correspondiente al servicio de esterilización institucional con Óxido de Etileno (EtO) de Sterinova, orientado a atender requerimientos de esterilización de productos compatibles con este método. Nuestro servicio brinda una solución oportuna y confiable de acuerdo con las necesidades y condiciones particulares de cada cliente.",
      "A continuación, presentamos el alcance del servicio y las condiciones comerciales correspondientes a su solicitud.",
    ],
  },
  INSTITUCIONAL_VAPOR: {
    documentCode: "R-CM-07-3",
    title: "ESTERILIZACIÓN INSTITUCIONAL VAPOR",
    subtitle: "Cotización de Servicios",
    nitLabel: "NIT / C.C. / C.E. / OTRO:",
    paragraphs: [
      commonInstitutionalIntroduction,
      "A continuación, presentamos el alcance del servicio y las condiciones comerciales correspondientes a su solicitud.",
    ],
  },
  INSUMOS: {
    documentCode: "R-CM-07-4",
    title: "VENTA DE INSUMOS",
    subtitle: "Cotización de insumos",
    nitLabel: "NIT / C.C. / C.E. / OTRO:",
    paragraphs: [
      "En atención a su solicitud, nos permitimos presentar nuestra cotización correspondiente a la línea de venta de insumos de Sterinova, especializada en soluciones para procesos de esterilización y monitoreo.",
      "A continuación, presentamos los productos y condiciones comerciales correspondientes a su solicitud.",
    ],
  },
  LAVANDERIA: {
    documentCode: "R-CM-07-5",
    title: "LAVANDERIA DOTACIÓN FARMACÉUTICA",
    subtitle: "Cotización de Servicios",
    nitLabel: "NIT / C.C. / C.E. / OTRO:",
    paragraphs: [
      "En atención a su solicitud, nos permitimos presentar nuestra cotización correspondiente al servicio de lavandería de dotación farmacéutica de Sterinova, orientado al lavado y acondicionamiento de prendas y elementos utilizados en ambientes farmacéuticos y áreas que requieren condiciones especiales de procesamiento.",
      "A continuación, presentamos el alcance del servicio y las condiciones comerciales correspondientes a su solicitud.",
    ],
  },
  FARMACEUTICO: {
    documentCode: "R-CM-07-1",
    title: "ESTERILIZACIÓN INDUSTRIAL",
    subtitle: "Cotización de Servicios",
    nitLabel: "NIT / C.C. / C.E. / OTRO:",
    paragraphs: [
      "En atención a su solicitud, nos permitimos presentar nuestra cotización correspondiente al servicio de esterilización industrial con Óxido de Etileno (EtO) de Sterinova, dirigido al procesamiento de productos que requieren este método de esterilización. Nuestro servicio está orientado a brindar soluciones confiables y adaptadas a las características y necesidades de cada producto y proceso.",
      "A continuación, presentamos el alcance del servicio y las condiciones comerciales correspondientes a su solicitud.",
    ],
  },
  FABRICANTE: {
    documentCode: "R-CM-07-1",
    title: "ESTERILIZACIÓN INDUSTRIAL",
    subtitle: "Cotización de Servicios",
    nitLabel: "NIT / C.C. / C.E. / OTRO:",
    paragraphs: [
      "En atención a su solicitud, nos permitimos presentar nuestra cotización correspondiente al servicio de esterilización industrial con Óxido de Etileno (EtO) de Sterinova, dirigido al procesamiento de productos que requieren este método de esterilización. Nuestro servicio está orientado a brindar soluciones confiables y adaptadas a las características y necesidades de cada producto y proceso.",
      "A continuación, presentamos el alcance del servicio y las condiciones comerciales correspondientes a su solicitud.",
    ],
  },
};

export function getCotizacionPdfContent(tipoServicio: TipoServicioCotizacion): CotizacionPdfContent {
  return serviceContent[tipoServicio];
}

const legacyFormatCode: Record<TipoServicioCotizacion, FormatoCanonicoCotizacion> = {
  INDUSTRIAL_ETO: "SERV_ETO_FARMA",
  INSTITUCIONAL_ETO: "SERV_ETO_INST",
  INSTITUCIONAL_VAPOR: "SERV_VAPOR_INST",
  INSUMOS: "VENTA_INSUMOS",
  LAVANDERIA: "SERV_LAV_FARMA",
  FARMACEUTICO: "SERV_ETO_FARMA",
  FABRICANTE: "SERV_ETO_FAB",
};

export function canonicalFormatForLegacyType(tipoServicio: TipoServicioCotizacion): FormatoCanonicoCotizacion {
  return legacyFormatCode[tipoServicio] ?? "SERV_ETO_FARMA";
}
