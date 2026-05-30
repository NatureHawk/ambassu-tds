import React from 'react';
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
} from '@react-pdf/renderer';

// Register Inter font (using system sans-serif fallback)
Font.register({
  family: 'Inter',
  fonts: [
    {
      src: 'https://fonts.gstatic.com/s/inter/v18/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuLyfAZ9hiA.woff2',
      fontWeight: 400,
    },
    {
      src: 'https://fonts.gstatic.com/s/inter/v18/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuI6fAZ9hiA.woff2',
      fontWeight: 600,
    },
    {
      src: 'https://fonts.gstatic.com/s/inter/v18/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuFuYAZ9hiA.woff2',
      fontWeight: 700,
    },
  ],
});

const colors = {
  navy: '#0a1628',
  navyLight: '#132038',
  steel: '#4a6fa5',
  cyan: '#00e5ff',
  cyanDim: '#00b8d4',
  white: '#ffffff',
  gray100: '#f1f5f9',
  gray200: '#e2e8f0',
  gray300: '#cbd5e1',
  gray400: '#94a3b8',
  gray700: '#334155',
  gray800: '#1e293b',
};

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: 'Inter',
    fontSize: 10,
    color: '#1e293b',
    backgroundColor: '#ffffff',
  },
  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 15,
    borderBottomWidth: 3,
    borderBottomColor: colors.cyan,
  },
  headerLeft: {
    flexDirection: 'column',
  },
  companyName: {
    fontSize: 22,
    fontWeight: 700,
    color: colors.navy,
    letterSpacing: 1,
  },
  companySubtext: {
    fontSize: 8,
    color: colors.steel,
    marginTop: 2,
    letterSpacing: 0.5,
  },
  headerRight: {
    flexDirection: 'column',
    alignItems: 'flex-end',
  },
  docTitle: {
    fontSize: 14,
    fontWeight: 700,
    color: colors.navy,
    marginBottom: 4,
  },
  docRef: {
    fontSize: 8,
    color: colors.gray400,
  },

  // Section
  section: {
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: 700,
    color: colors.navy,
    marginBottom: 8,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray200,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  sectionTitleAccent: {
    fontSize: 11,
    fontWeight: 700,
    color: colors.white,
    marginBottom: 8,
    paddingVertical: 5,
    paddingHorizontal: 10,
    backgroundColor: colors.navy,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  // Info Grid
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  infoItem: {
    width: '50%',
    flexDirection: 'row',
    marginBottom: 6,
  },
  infoLabel: {
    fontSize: 9,
    color: colors.gray400,
    width: 120,
    fontWeight: 600,
  },
  infoValue: {
    fontSize: 9,
    color: colors.navy,
    fontWeight: 400,
    flex: 1,
  },

  // Spec Table
  table: {
    width: '100%',
    marginTop: 5,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 0.5,
    borderBottomColor: colors.gray200,
  },
  tableHeaderRow: {
    flexDirection: 'row',
    backgroundColor: colors.navy,
    borderBottomWidth: 0,
  },
  tableHeaderCell: {
    padding: 6,
    fontSize: 8,
    fontWeight: 700,
    color: colors.white,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  tableCell: {
    padding: 6,
    fontSize: 9,
    color: colors.gray800,
  },
  tableCellAlt: {
    padding: 6,
    fontSize: 9,
    color: colors.gray800,
    backgroundColor: colors.gray100,
  },

  // Key Spec Row
  specRow: {
    flexDirection: 'row',
    borderBottomWidth: 0.5,
    borderBottomColor: colors.gray200,
    minHeight: 28,
    alignItems: 'center',
  },
  specLabel: {
    width: '45%',
    paddingVertical: 5,
    paddingHorizontal: 10,
    fontSize: 9,
    color: colors.gray400,
    fontWeight: 600,
    backgroundColor: colors.gray100,
  },
  specValue: {
    width: '55%',
    paddingVertical: 5,
    paddingHorizontal: 10,
    fontSize: 9,
    color: colors.navy,
    fontWeight: 400,
  },

  // Footer
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 40,
    right: 40,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.gray200,
  },
  footerText: {
    fontSize: 7,
    color: colors.gray400,
  },
  footerPage: {
    fontSize: 7,
    color: colors.gray400,
  },

  // Cyan accent bar
  accentBar: {
    width: 4,
    backgroundColor: colors.cyan,
    marginRight: 8,
  },
  accentRow: {
    flexDirection: 'row',
    marginBottom: 10,
  },
});

interface DatasheetProps {
  enquiry: {
    customerName: string;
    projectName: string;
    enquiryReference?: string | null;
    createdAt: string | Date;
  };
  spec: {
    motorType?: string | null;
    powerKw?: number | null;
    voltage?: string | null;
    frequency?: string | null;
    poleCount?: number | null;
    efficiencyClass?: string | null;
    duty?: string | null;
    mounting?: string | null;
    cooling?: string | null;
    protection?: string | null;
    remarks?: string | null;
    selectedModel?: string | null;
    selectedData?: any;
  };
}

function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatMotorType(type: string | null | undefined): string {
  if (!type) return 'N/A';
  switch (type) {
    case 'THREE_PHASE':
    case '3-Phase':
      return '3-Phase Induction Motor';
    case 'SINGLE_PHASE':
    case 'Single Phase':
      return 'Single Phase Induction Motor';
    case 'BRAKE_MOTOR':
    case 'Brake Motor':
      return 'Brake Motor';
    default:
      return type;
  }
}

export function TechnicalDatasheetPDF({ enquiry, spec }: DatasheetProps) {
  const motorData = spec.selectedData || {};
  const refNumber = enquiry.enquiryReference || `TDS-${Date.now().toString(36).toUpperCase()}`;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.companyName}>AMBASSU</Text>
            <Text style={styles.companySubtext}>MOTOR MANUFACTURING • ENGINEERING EXCELLENCE</Text>
          </View>
          <View style={styles.headerRight}>
            <Text style={styles.docTitle}>TECHNICAL DATASHEET</Text>
            <Text style={styles.docRef}>Ref: {refNumber}</Text>
            <Text style={styles.docRef}>Date: {formatDate(enquiry.createdAt)}</Text>
          </View>
        </View>

        {/* Customer Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitleAccent}>Customer Information</Text>
          <View style={styles.infoGrid}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Customer:</Text>
              <Text style={styles.infoValue}>{enquiry.customerName}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Project:</Text>
              <Text style={styles.infoValue}>{enquiry.projectName}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Reference:</Text>
              <Text style={styles.infoValue}>{refNumber}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Date:</Text>
              <Text style={styles.infoValue}>{formatDate(enquiry.createdAt)}</Text>
            </View>
          </View>
        </View>

        {/* Motor Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitleAccent}>Motor Details</Text>
          <View style={styles.accentRow}>
            <View style={styles.accentBar} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 13, fontWeight: 700, color: colors.navy }}>
                {spec.selectedModel || motorData.model || 'Custom Specification'}
              </Text>
              <Text style={{ fontSize: 9, color: colors.steel, marginTop: 2 }}>
                {formatMotorType(spec.motorType)}
              </Text>
            </View>
          </View>
        </View>

        {/* Technical Specifications Table */}
        <View style={styles.section}>
          <Text style={styles.sectionTitleAccent}>Technical Specifications</Text>
          <View style={styles.table}>
            {[
              ['Motor Type', formatMotorType(spec.motorType)],
              ['Rated Power', spec.powerKw ? `${spec.powerKw} kW` : 'N/A'],
              ['Voltage', spec.voltage || motorData.voltage || 'N/A'],
              ['Frequency', spec.frequency || motorData.frequency || 'N/A'],
              ['Number of Poles', spec.poleCount?.toString() || motorData.poleCount?.toString() || 'N/A'],
              ['Rated Speed', motorData.rpm ? `${motorData.rpm} RPM` : 'N/A'],
              ['Efficiency Class', spec.efficiencyClass || motorData.efficiencyClass || 'N/A'],
              ['Efficiency', motorData.efficiency ? `${motorData.efficiency}%` : 'N/A'],
              ['Power Factor', motorData.powerFactor?.toString() || 'N/A'],
              ['Full Load Current', motorData.current ? `${motorData.current} A` : 'N/A'],
              ['Duty', spec.duty || motorData.duty || 'S1 (Continuous)'],
              ['Mounting', spec.mounting || motorData.mounting || 'N/A'],
              ['Cooling', spec.cooling || motorData.cooling || 'IC411 (TEFC)'],
              ['Protection', spec.protection || motorData.protection || 'N/A'],
              ['Frame Size', motorData.frameSize || 'N/A'],
              ['Weight (Approx.)', motorData.weight ? `${motorData.weight} kg` : 'N/A'],
            ].map(([label, value], index) => (
              <View key={index} style={styles.specRow}>
                <Text style={styles.specLabel}>{label}</Text>
                <Text style={styles.specValue}>{value}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Remarks */}
        {spec.remarks && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Remarks</Text>
            <Text style={{ fontSize: 9, color: colors.gray800, lineHeight: 1.5 }}>
              {spec.remarks}
            </Text>
          </View>
        )}

        {/* Footer */}
        <View style={styles.footer} fixed>
          <Text style={styles.footerText}>
            AMBASSU Motors • Technical Datasheet • {refNumber}
          </Text>
          <Text style={styles.footerText}>
            This document is generated for reference purposes. Specifications may vary.
          </Text>
          <Text
            style={styles.footerPage}
            render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`}
          />
        </View>
      </Page>
    </Document>
  );
}
