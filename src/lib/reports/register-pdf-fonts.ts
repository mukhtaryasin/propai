import { Font } from "@react-pdf/renderer";
import { OUTFIT_FONT_FILES, REPORT_FONT_FAMILY } from "@/lib/reports/report-brand";

let registered = false;

export function registerReportPdfFonts() {
  if (registered) return;

  Font.register({
    family: REPORT_FONT_FAMILY,
    fonts: [
      { src: OUTFIT_FONT_FILES.regular, fontWeight: 400 },
      { src: OUTFIT_FONT_FILES.medium, fontWeight: 500 },
      { src: OUTFIT_FONT_FILES.semibold, fontWeight: 600 },
      { src: OUTFIT_FONT_FILES.bold, fontWeight: 700 },
    ],
  });

  registered = true;
}
