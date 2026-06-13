import React from "react";
import {
  Document,
  Page,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";
import { AI_DISCLAIMER } from "@/lib/constants";
import { REPORT_FONT_FAMILY, reportBrandColors } from "@/lib/reports/report-brand";
import { formatCurrency, formatPercent } from "@/lib/utils";
import type { PropertyReportContent } from "@/lib/validations/schemas";

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: REPORT_FONT_FAMILY,
    fontSize: 10,
    color: reportBrandColors.body,
    backgroundColor: "#ffffff",
    lineHeight: 1.5,
  },
  brand: {
    fontSize: 9,
    fontWeight: 600,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: reportBrandColors.primary,
    marginBottom: 8,
  },
  title: {
    fontSize: 22,
    fontWeight: 700,
    color: reportBrandColors.foreground,
    marginBottom: 8,
  },
  meta: {
    fontSize: 9,
    color: reportBrandColors.muted,
    marginBottom: 20,
  },
  badgeRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 20,
  },
  badgePrimary: {
    backgroundColor: reportBrandColors.primaryLight,
    color: reportBrandColors.primary,
    fontSize: 9,
    fontWeight: 600,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 999,
  },
  badgeSecondary: {
    backgroundColor: "#f3f4f6",
    color: reportBrandColors.body,
    fontSize: 9,
    fontWeight: 500,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 999,
  },
  section: {
    marginBottom: 18,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: reportBrandColors.border,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: 600,
    color: reportBrandColors.foreground,
    marginBottom: 8,
  },
  paragraph: {
    fontSize: 10,
    lineHeight: 1.55,
  },
  bullet: {
    fontSize: 10,
    marginBottom: 5,
    paddingLeft: 8,
  },
  bulletRisk: {
    color: reportBrandColors.risk,
  },
  statRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 10,
  },
  statCard: {
    width: "47%",
    borderWidth: 1,
    borderColor: reportBrandColors.border,
    padding: 10,
    borderRadius: 4,
  },
  statLabel: {
    fontSize: 8,
    color: reportBrandColors.muted,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 12,
    fontWeight: 600,
    color: reportBrandColors.foreground,
  },
  tableHeader: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: reportBrandColors.border,
    paddingBottom: 4,
    marginBottom: 4,
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 3,
  },
  tableCellYear: {
    width: "16%",
    fontSize: 9,
  },
  tableCell: {
    width: "21%",
    fontSize: 9,
  },
  amenityCategory: {
    fontSize: 10,
    fontWeight: 600,
    marginTop: 8,
    marginBottom: 4,
    color: reportBrandColors.foreground,
  },
  disclaimer: {
    marginTop: 8,
    padding: 12,
    backgroundColor: reportBrandColors.amberBg,
    borderRadius: 4,
  },
  disclaimerText: {
    fontSize: 8,
    color: reportBrandColors.amberText,
    lineHeight: 1.45,
  },
  footer: {
    position: "absolute",
    bottom: 24,
    left: 40,
    right: 40,
    fontSize: 8,
    color: reportBrandColors.muted,
    textAlign: "center",
  },
});

type ReportPdfDocumentProps = {
  title: string;
  reportType: string;
  content: PropertyReportContent;
  createdAt?: string | null;
};

function BulletList({
  items,
  risk = false,
}: {
  items: string[];
  risk?: boolean;
}) {
  return (
    <View>
      {items.map((item) => (
        <Text
          key={item}
          style={[styles.bullet, risk ? styles.bulletRisk : undefined]}
        >
          • {item}
        </Text>
      ))}
    </View>
  );
}

function PdfSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

export function ReportPdfDocument({
  title,
  reportType,
  content,
  createdAt,
}: ReportPdfDocumentProps) {
  const area = content.area_context;
  const areaAnalysis = content.area_analysis;

  return (
    <Document title={title} author="PropPilot AI">
      <Page size="A4" style={styles.page}>
        <Text style={styles.brand}>PropPilot AI</Text>
        <Text style={styles.title}>{title}</Text>
        {createdAt ? <Text style={styles.meta}>Generated {createdAt}</Text> : null}
        <View style={styles.badgeRow}>
          <Text style={styles.badgePrimary}>{content.rating}</Text>
          <Text style={styles.badgeSecondary}>{reportType}</Text>
          {areaAnalysis ? (
            <Text style={styles.badgeSecondary}>
              Lifestyle {areaAnalysis.lifestyle_score}/10
            </Text>
          ) : null}
        </View>

        <PdfSection title="Executive Summary">
          <Text style={styles.paragraph}>{content.summary}</Text>
        </PdfSection>

        {area && (
          <PdfSection title={`Area Insights — ${area.suburb}, ${area.state}`}>
            <View style={styles.statRow}>
              <View style={styles.statCard}>
                <Text style={styles.statLabel}>Suburb median</Text>
                <Text style={styles.statValue}>
                  {formatCurrency(area.currentMedianPrice)}
                </Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statLabel}>5-year growth</Text>
                <Text style={styles.statValue}>
                  {formatPercent(area.fiveYearGrowthPct)}
                </Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statLabel}>Est. vacancy</Text>
                <Text style={styles.statValue}>
                  {formatPercent(area.vacancyRateEstimate)}
                </Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statLabel}>Population growth</Text>
                <Text style={styles.statValue}>
                  {formatPercent(area.populationGrowthPct)}
                </Text>
              </View>
            </View>

            <Text style={[styles.paragraph, { marginBottom: 8 }]}>
              {area.dataSourceNote}
            </Text>

            <View style={styles.tableHeader}>
              <Text style={styles.tableCellYear}>Year</Text>
              <Text style={styles.tableCell}>Median</Text>
              <Text style={styles.tableCell}>Growth</Text>
              <Text style={styles.tableCell}>Popularity</Text>
              <Text style={styles.tableCell}>Rental demand</Text>
            </View>
            {area.yearlyMetrics.map((metric) => (
              <View key={metric.year} style={styles.tableRow}>
                <Text style={styles.tableCellYear}>{metric.year}</Text>
                <Text style={styles.tableCell}>
                  {formatCurrency(metric.medianPrice)}
                </Text>
                <Text style={styles.tableCell}>
                  {formatPercent(metric.priceGrowthPct)}
                </Text>
                <Text style={styles.tableCell}>{metric.popularityIndex}</Text>
                <Text style={styles.tableCell}>{metric.rentalDemandIndex}</Text>
              </View>
            ))}

            {(
              [
                ["Schools", area.nearby.schools],
                ["Restaurants", area.nearby.restaurants],
                ["Playgrounds", area.nearby.playgrounds],
                ["Parks", area.nearby.parks],
                ["Transport", area.nearby.transport],
                ["Shopping", area.nearby.shopping],
              ] as const
            ).map(([label, places]) =>
              places.length > 0 ? (
                <View key={label}>
                  <Text style={styles.amenityCategory}>{label}</Text>
                  {places.slice(0, 4).map((place) => (
                    <Text key={`${label}-${place.name}`} style={styles.bullet}>
                      • {place.name} ({place.distanceKm} km
                      {place.rating != null ? `, ★ ${place.rating.toFixed(1)}` : ""})
                    </Text>
                  ))}
                </View>
              ) : null
            )}
          </PdfSection>
        )}

        {areaAnalysis && (
          <PdfSection title="AI Area Analysis">
            <Text style={styles.paragraph}>{areaAnalysis.summary}</Text>
            <Text style={[styles.paragraph, { marginTop: 8 }]}>
              Investment outlook: {areaAnalysis.investment_outlook}
            </Text>
            <Text style={[styles.paragraph, { marginTop: 8 }]}>
              Rental market: {areaAnalysis.rental_market}
            </Text>
            <Text style={[styles.paragraph, { marginTop: 8 }]}>
              Family appeal: {areaAnalysis.family_appeal}
            </Text>
            {areaAnalysis.location_highlights.length > 0 && (
              <View style={{ marginTop: 8 }}>
                <Text style={{ fontWeight: 600, marginBottom: 4 }}>
                  Location highlights
                </Text>
                <BulletList items={areaAnalysis.location_highlights} />
              </View>
            )}
            {areaAnalysis.amenity_insights.length > 0 && (
              <View style={{ marginTop: 8 }}>
                <Text style={{ fontWeight: 600, marginBottom: 4 }}>
                  Amenity insights
                </Text>
                <BulletList items={areaAnalysis.amenity_insights} />
              </View>
            )}
          </PdfSection>
        )}

        <View style={styles.section}>
          <View style={{ flexDirection: "row", gap: 16 }}>
            <View style={{ flex: 1 }}>
              <Text style={styles.sectionTitle}>Strengths</Text>
              <BulletList items={content.strengths} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.sectionTitle}>Risks</Text>
              <BulletList items={content.risks} risk />
            </View>
          </View>
        </View>

        <PdfSection title="Questions to Ask Your Agent">
          <BulletList items={content.questions_to_ask_agent} />
        </PdfSection>

        <PdfSection title="Due Diligence Checklist">
          <BulletList items={content.due_diligence_checklist} />
        </PdfSection>

        <PdfSection title="Final Recommendation">
          <Text style={styles.paragraph}>{content.final_recommendation}</Text>
        </PdfSection>

        <View style={styles.disclaimer}>
          <Text style={styles.disclaimerText}>{AI_DISCLAIMER}</Text>
        </View>

        <Text style={styles.footer} fixed>
          PropPilot AI — Australian Property Investment Research
        </Text>
      </Page>
    </Document>
  );
}
