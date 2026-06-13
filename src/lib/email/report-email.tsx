import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from "@react-email/components";
import { Font } from "@react-email/components";
import {
  GOOGLE_FONTS_OUTFIT_URL,
  REPORT_FONT_FAMILY,
  reportBrandColors,
} from "@/lib/reports/report-brand";

export type ReportEmailProps = {
  title: string;
  summary: string;
  rating: string;
  reportType: string;
  strengths: string[];
  risks: string[];
  finalRecommendation: string;
  areaAnalysisSummary?: string | null;
  metrics: { label: string; value: string }[];
  reportUrl: string;
  disclaimer: string;
};

export function ReportEmail({
  title,
  summary,
  rating,
  reportType,
  strengths,
  risks,
  finalRecommendation,
  areaAnalysisSummary,
  metrics,
  reportUrl,
  disclaimer,
}: ReportEmailProps) {
  return (
    <Html lang="en">
      <Head>
        <Font
          fontFamily={REPORT_FONT_FAMILY}
          fallbackFontFamily="Arial"
          webFont={{
            url: GOOGLE_FONTS_OUTFIT_URL,
            format: "woff2",
          }}
          fontWeight={400}
          fontStyle="normal"
        />
      </Head>
      <Preview>{title}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Text style={brand}>PropPilot AI</Text>
          <Heading style={h1}>{title}</Heading>
          <Section style={badgeRow}>
            <Text style={badgePrimary}>{rating}</Text>
            <Text style={badgeSecondary}>{reportType}</Text>
          </Section>
          <Heading as="h2" style={h2}>
            Executive Summary
          </Heading>
          <Text style={text}>{summary}</Text>
          {areaAnalysisSummary ? (
            <>
              <Heading as="h2" style={h2}>
                Area Analysis
              </Heading>
              <Text style={text}>{areaAnalysisSummary}</Text>
            </>
          ) : null}
          <Section style={metricsSection}>
            {metrics.map((metric) => (
              <Text key={metric.label} style={metricRow}>
                <strong>{metric.label}:</strong> {metric.value}
              </Text>
            ))}
          </Section>
          <Heading as="h2" style={h2}>
            Strengths
          </Heading>
          {strengths.slice(0, 4).map((item) => (
            <Text key={item} style={text}>
              • {item}
            </Text>
          ))}
          <Heading as="h2" style={h2}>
            Risks
          </Heading>
          {risks.slice(0, 4).map((item) => (
            <Text key={item} style={riskText}>
              • {item}
            </Text>
          ))}
          <Heading as="h2" style={h2}>
            Final Recommendation
          </Heading>
          <Text style={text}>{finalRecommendation}</Text>
          <Section style={ctaSection}>
            <Button href={reportUrl} style={button}>
              View Full Report &amp; Export PDF
            </Button>
          </Section>
          <Hr style={hr} />
          <Text style={disclaimerStyle}>{disclaimer}</Text>
          <Link href={reportUrl} style={link}>
            Open report online
          </Link>
        </Container>
      </Body>
    </Html>
  );
}

const font = `'${REPORT_FONT_FAMILY}', Arial, sans-serif`;

const main = {
  backgroundColor: reportBrandColors.background,
  fontFamily: font,
  margin: 0,
  padding: "24px",
};

const container = {
  backgroundColor: reportBrandColors.card,
  border: `1px solid ${reportBrandColors.border}`,
  margin: "0 auto",
  maxWidth: "600px",
  padding: "32px",
};

const brand = {
  color: reportBrandColors.primary,
  fontFamily: font,
  fontSize: "12px",
  fontWeight: 600,
  letterSpacing: "0.08em",
  margin: "0 0 8px",
  textTransform: "uppercase" as const,
};

const h1 = {
  color: reportBrandColors.foreground,
  fontFamily: font,
  fontSize: "24px",
  fontWeight: 700,
  lineHeight: "1.3",
  margin: "0 0 12px",
};

const h2 = {
  color: reportBrandColors.foreground,
  fontFamily: font,
  fontSize: "16px",
  fontWeight: 600,
  margin: "24px 0 8px",
};

const text = {
  color: reportBrandColors.body,
  fontFamily: font,
  fontSize: "14px",
  lineHeight: "24px",
  margin: "0 0 8px",
};

const riskText = {
  ...text,
  color: reportBrandColors.risk,
};

const badgeRow = {
  marginBottom: "20px",
};

const badgePrimary = {
  backgroundColor: reportBrandColors.primaryLight,
  borderRadius: "999px",
  color: reportBrandColors.primary,
  display: "inline-block",
  fontFamily: font,
  fontSize: "13px",
  fontWeight: 600,
  marginRight: "8px",
  padding: "4px 10px",
};

const badgeSecondary = {
  backgroundColor: "#f3f4f6",
  borderRadius: "999px",
  color: reportBrandColors.body,
  display: "inline-block",
  fontFamily: font,
  fontSize: "13px",
  fontWeight: 500,
  padding: "4px 10px",
};

const metricsSection = {
  margin: "16px 0",
};

const metricRow = {
  ...text,
  margin: "4px 0",
};

const ctaSection = {
  marginTop: "24px",
};

const button = {
  backgroundColor: reportBrandColors.primary,
  borderRadius: "8px",
  color: "#ffffff",
  display: "inline-block",
  fontFamily: font,
  fontSize: "14px",
  fontWeight: 600,
  padding: "12px 24px",
  textDecoration: "none",
};

const hr = {
  borderColor: reportBrandColors.border,
  margin: "28px 0 16px",
};

const disclaimerStyle = {
  color: reportBrandColors.muted,
  fontFamily: font,
  fontSize: "11px",
  lineHeight: "18px",
  margin: 0,
};

const link = {
  color: reportBrandColors.primary,
  display: "block",
  fontFamily: font,
  fontSize: "12px",
  marginTop: "12px",
};

export default ReportEmail;
