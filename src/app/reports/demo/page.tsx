import { ReportView } from "@/components/reports/report-view";

const demoContent = {
  rating: "Good" as const,
  summary:
    "This Parramatta investment property shows solid rental demand with moderate cash-flow negative gearing typical for Sydney metro areas. The gross yield of 4.5% is above the metro average.",
  strengths: [
    "Strong rental demand in Parramatta CBD corridor",
    "Proximity to Westmead Hospital and university precinct",
    "Infrastructure investment including Metro West",
    "Diverse tenant pool including professionals and students",
  ],
  risks: [
    "Negative cash flow requiring top-up contributions",
    "Apartment oversupply in some Parramatta precincts",
    "Interest rate sensitivity on a $600k loan",
    "Strata fee increases over time",
  ],
  questions_to_ask_agent: [
    "What is the actual strata levy and sinking fund balance?",
    "Are there any special levies planned?",
    "What is the rental history for this specific building?",
    "What comparable sales occurred in the last 6 months?",
  ],
  due_diligence_checklist: [
    "Obtain building inspection report",
    "Review strata records for last 3 years",
    "Verify rental appraisal from independent property manager",
    "Check flood and bushfire overlays",
    "Confirm council zoning and development restrictions",
  ],
  final_recommendation:
    "This property may suit an investor focused on long-term capital growth who can service a moderate cash-flow shortfall. Conduct full due diligence before proceeding.",
};

export default function DemoReportPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] py-12 px-4">
      <ReportView
        reportId="demo"
        title="Demo Report — 42 Smith St, Parramatta NSW"
        reportType="property"
        content={demoContent}
        createdAt="Demo"
      />
    </div>
  );
}
