import React from 'react';
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';

const styles = StyleSheet.create({
  page: {
    padding: 30,
    backgroundColor: '#ffffff',
    fontFamily: 'Helvetica',
  },
  title: {
    fontSize: 16,
    fontFamily: 'Helvetica-Bold',
    textAlign: 'center',
    textDecoration: 'underline',
    marginBottom: 15,
  },
  headerGrid: {
    marginBottom: 20,
  },
  headerRow: {
    flexDirection: 'row',
    marginBottom: 5,
  },
  headerLabel: {
    width: 60,
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
  },
  headerValue: {
    flex: 1,
    fontSize: 10,
    fontFamily: 'Helvetica-Bold', // As per DOCX, header values seem bold
  },
  dateRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: 10,
  },
  table: {
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderColor: '#000000',
  },
  tableRow: {
    flexDirection: 'row',
  },
  tableColLeft: {
    width: '40%',
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#000000',
    padding: 4,
  },
  tableColRight: {
    width: '60%',
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#000000',
    padding: 4,
  },
  tableCell: {
    fontSize: 9,
  },
  tableCellBold: {
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
  },
  footerNotes: {
    marginTop: 20,
  },
  noteTextBlue: {
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    color: '#0033cc',
    marginBottom: 5,
  },
  noteTextRed: {
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    color: '#cc0000',
  },
  // Pricing Page Styles
  pricingHeader: {
    fontSize: 14,
    fontFamily: 'Helvetica-Bold',
    marginBottom: 10,
    color: '#0a1628',
    borderBottomWidth: 1,
    borderBottomColor: '#00e5ff',
    paddingBottom: 5,
  },
  pricingTable: {
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginTop: 10,
  },
  pricingTableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  pricingTableHeader: {
    backgroundColor: '#f8fafc',
    padding: 6,
  },
  pricingTableCell: {
    padding: 6,
    fontSize: 10,
    color: '#334155',
  },
  pricingTableCellMoney: {
    padding: 6,
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
    color: '#0f172a',
    textAlign: 'right',
  },
  pricingTotalRow: {
    flexDirection: 'row',
    backgroundColor: '#0a1628',
  },
  pricingTotalText: {
    padding: 8,
    fontSize: 12,
    fontFamily: 'Helvetica-Bold',
    color: '#ffffff',
    textAlign: 'right',
  },
  pricingTotalValue: {
    padding: 8,
    fontSize: 12,
    fontFamily: 'Helvetica-Bold',
    color: '#00e5ff',
    textAlign: 'right',
  },
});

interface DatasheetProps {
  enquiry: any;
}

export function DatasheetTemplate({ enquiry }: DatasheetProps) {
  const spec = enquiry.specs?.[0] || {};
  const selectedData = spec.selectedData || {};
  const reviewedData = spec.reviewedData || {};
  const pricing = selectedData.pricing || null;

  const formatINR = (n: number) => `Rs. ${n.toLocaleString('en-IN')}`;
  
  // Get values from reviewedData primarily, fallback to selectedData
  const getVal = (key: string, sdKey: string = key) => {
    if (reviewedData[key] !== undefined && reviewedData[key] !== '') return reviewedData[key];
    return selectedData[sdKey] || '';
  };

  const motorTitle = `${spec.poleCount || selectedData.poleCount || '-'}P ${getVal('powerKw') || '-'}KW MOTOR`;

  // Provide defaults matching the autoData in review screen if not yet reviewed
  const application = getVal('application') || enquiry.projectName || '-';
  const motorTypeDisplay = getVal('motorType') || (spec.motorType === 'SQUIRREL_CAGE' ? 'Squirrel Cage' : spec.motorType === 'BRAKE_MOTOR' ? 'Brake Motor' : spec.motorType === 'SINGLE_PHASE' ? 'Single Phase' : spec.motorType === 'THREE_PHASE' ? 'Slip Ring' : 'Squirrel Cage');
  const mounting = getVal('mounting') || spec.mounting || '-';
  const frameSize = getVal('frameSize') || '-';
  const powerKwPrint = getVal('powerKw') ? `${getVal('powerKw')} KW` : '-';
  const poleSpeed = getVal('poleSpeed') || `${spec.poleCount || selectedData.poleCount || '-'} P / ${selectedData.rpm ? selectedData.rpm + ' RPM' : '-'}`;
  const voltagePrint = getVal('voltage') ? `${getVal('voltage')}VAC (+/-10%)` : '-';
  const frequencyPrint = getVal('frequency') ? `${getVal('frequency')}Hz (+/-5%)` : '-';
  const vfVariation = getVal('vfVariation') || '±10%';
  const methodOfStarting = getVal('methodOfStarting') || '-';
  const cooling = getVal('cooling') || spec.cooling || '-';
  const protection = getVal('protection') || spec.protection || '-';
  const ambientTempRise = getVal('ambientTempRise') || `${selectedData.ambientTemp || '50'}°C ; Temperature Rise: ${selectedData.tempRise || '70'}°C`;
  const finalTorque = getVal('torque') ? `${getVal('torque')} Nm` : '-';
  const finalCurrent = getVal('current') || '-';
  const insulationClass = getVal('insulationClass') || 'Class F';
  const duty = getVal('duty') || spec.duty || '-';
  
  let effPrint = getVal('efficiency') ? `${getVal('efficiency')}%` : '-';
  let pfPrint = getVal('powerFactor') || '-';
  
  if (!getVal('efficiency')) {
    const effClass = (spec.efficiencyClass || selectedData.efficiencyClass || '').toUpperCase();
    if (effClass.includes('IE2')) { effPrint = '90 - 94%'; pfPrint = '0.82 - 0.86'; }
    else if (effClass.includes('IE3')) { effPrint = '92 - 95%'; pfPrint = '0.83 - 0.87'; }
    else if (effClass.includes('IE4')) { effPrint = '94 - 96%'; pfPrint = '0.84 - 0.88'; }
  }

  const stallTime = getVal('stallTime') || '-';
  const gd2 = getVal('gd2') || '-';
  const terminalBoxPos = getVal('terminalBoxPos') || 'Top';
  const shaft = getVal('shaft') || '-';
  const connection = getVal('connection') || '-';
  const noOfTerminals = getVal('noOfTerminals') || '6 power terminals';
  const vibrationLimit = getVal('vibrationLimit') || 'AS PER IS 12075';
  const noiseLimit = getVal('noiseLimit') || 'AS PER IS 12065';
  const bearings = getVal('bearings') || 'SKF/FAG';

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header matching DOCX */}
        <Text style={styles.title}>DATA SHEET</Text>
        
        <View style={styles.headerGrid}>
          <View style={styles.headerRow}>
            <Text style={styles.headerLabel}>Enquiry</Text>
            <Text style={styles.headerValue}>– {motorTitle} {enquiry.projectName ? `FOR ${enquiry.projectName.toUpperCase()}` : ''}</Text>
          </View>
          <View style={styles.headerRow}>
            <Text style={styles.headerLabel}>To</Text>
            <Text style={styles.headerValue}>{enquiry.customerName || '-'}</Text>
          </View>
          <View style={styles.headerRow}>
            <Text style={styles.headerLabel}>Ref. No</Text>
            <Text style={styles.headerValue}>{enquiry.enquiryReference || enquiry.id.slice(-8).toUpperCase()}</Text>
          </View>
          <View style={[styles.headerRow, { justifyContent: 'space-between' }]}>
            <View style={{ flexDirection: 'row', flex: 1 }}>
              <Text style={styles.headerLabel}>MAKE:</Text>
              <Text style={styles.headerValue}>AMBASSU INDUSTRIES</Text>
            </View>
            <View style={{ flexDirection: 'row' }}>
              <Text style={styles.headerLabel}>Dated</Text>
              <Text style={styles.headerValue}>{new Date().toLocaleDateString('en-GB').replace(/\//g, '-')}</Text>
            </View>
          </View>
        </View>

        {/* Technical Data Table */}
        <View style={styles.table}>
          <View style={styles.tableRow}>
            <View style={styles.tableColLeft}><Text style={styles.tableCellBold}>PARAMETER</Text></View>
            <View style={styles.tableColRight}><Text style={styles.tableCellBold}>VALUE</Text></View>
          </View>
          <View style={styles.tableRow}>
            <View style={styles.tableColLeft}><Text style={styles.tableCell}>Application</Text></View>
            <View style={styles.tableColRight}><Text style={styles.tableCell}>{application}</Text></View>
          </View>
          <View style={styles.tableRow}>
            <View style={styles.tableColLeft}><Text style={styles.tableCell}>Type</Text></View>
            <View style={styles.tableColRight}><Text style={styles.tableCell}>{motorTypeDisplay}</Text></View>
          </View>
          <View style={styles.tableRow}>
            <View style={styles.tableColLeft}><Text style={styles.tableCell}>Mounting</Text></View>
            <View style={styles.tableColRight}><Text style={styles.tableCell}>{mounting}</Text></View>
          </View>
          <View style={styles.tableRow}>
            <View style={styles.tableColLeft}><Text style={styles.tableCell}>Frame</Text></View>
            <View style={styles.tableColRight}><Text style={styles.tableCell}>{frameSize}</Text></View>
          </View>
          <View style={styles.tableRow}>
            <View style={styles.tableColLeft}><Text style={styles.tableCell}>Output (kw)</Text></View>
            <View style={styles.tableColRight}><Text style={styles.tableCellBold}>{powerKwPrint}</Text></View>
          </View>
          <View style={styles.tableRow}>
            <View style={styles.tableColLeft}><Text style={styles.tableCell}>Pole/Syn. Speed (RPM)</Text></View>
            <View style={styles.tableColRight}><Text style={styles.tableCellBold}>{poleSpeed}</Text></View>
          </View>
          <View style={styles.tableRow}>
            <View style={styles.tableColLeft}><Text style={styles.tableCell}>Voltage (V)</Text></View>
            <View style={styles.tableColRight}><Text style={styles.tableCellBold}>{voltagePrint}</Text></View>
          </View>
          <View style={styles.tableRow}>
            <View style={styles.tableColLeft}><Text style={styles.tableCell}>Frequency (Hz)</Text></View>
            <View style={styles.tableColRight}><Text style={styles.tableCellBold}>{frequencyPrint}</Text></View>
          </View>
          <View style={styles.tableRow}>
            <View style={styles.tableColLeft}><Text style={styles.tableCell}>V&F Combined variation</Text></View>
            <View style={styles.tableColRight}><Text style={styles.tableCell}>{vfVariation}</Text></View>
          </View>
          <View style={styles.tableRow}>
            <View style={styles.tableColLeft}><Text style={styles.tableCell}>Method of starting</Text></View>
            <View style={styles.tableColRight}><Text style={styles.tableCell}>{methodOfStarting}</Text></View>
          </View>
          <View style={styles.tableRow}>
            <View style={styles.tableColLeft}><Text style={styles.tableCell}>Cooling</Text></View>
            <View style={styles.tableColRight}><Text style={styles.tableCell}>{cooling}</Text></View>
          </View>
          <View style={styles.tableRow}>
            <View style={styles.tableColLeft}><Text style={styles.tableCell}>Protection</Text></View>
            <View style={styles.tableColRight}><Text style={styles.tableCell}>{protection}</Text></View>
          </View>
          <View style={styles.tableRow}>
            <View style={styles.tableColLeft}><Text style={styles.tableCell}>Ambt temp(C) ; Temperature Rise</Text></View>
            <View style={styles.tableColRight}>
              <Text style={styles.tableCell}>{ambientTempRise}</Text>
            </View>
          </View>
          <View style={styles.tableRow}>
            <View style={styles.tableColLeft}><Text style={styles.tableCell}>Full Load torque (Nm)</Text></View>
            <View style={styles.tableColRight}><Text style={styles.tableCell}>{finalTorque}</Text></View>
          </View>
          <View style={styles.tableRow}>
            <View style={styles.tableColLeft}><Text style={styles.tableCell}>Full Load Current (Amp)</Text></View>
            <View style={styles.tableColRight}><Text style={styles.tableCell}>{finalCurrent}</Text></View>
          </View>
          <View style={styles.tableRow}>
            <View style={styles.tableColLeft}><Text style={styles.tableCell}>Insulation Class</Text></View>
            <View style={styles.tableColRight}><Text style={styles.tableCell}>{insulationClass}</Text></View>
          </View>
          <View style={styles.tableRow}>
            <View style={styles.tableColLeft}><Text style={styles.tableCell}>Duty</Text></View>
            <View style={styles.tableColRight}><Text style={styles.tableCell}>{duty}</Text></View>
          </View>
          <View style={styles.tableRow}>
            <View style={styles.tableColLeft}><Text style={styles.tableCell}>%Efficiency-Full</Text></View>
            <View style={styles.tableColRight}><Text style={styles.tableCell}>{effPrint}</Text></View>
          </View>
          <View style={styles.tableRow}>
            <View style={styles.tableColLeft}><Text style={styles.tableCell}>Power Factor -Full</Text></View>
            <View style={styles.tableColRight}><Text style={styles.tableCell}>{pfPrint}</Text></View>
          </View>
          <View style={styles.tableRow}>
            <View style={styles.tableColLeft}><Text style={styles.tableCell}>Stall Time (Cold/Hot) Secs</Text></View>
            <View style={styles.tableColRight}><Text style={styles.tableCell}>{stallTime}</Text></View>
          </View>
          <View style={styles.tableRow}>
            <View style={styles.tableColLeft}><Text style={styles.tableCell}>Motor GD^2 Kg-m^2</Text></View>
            <View style={styles.tableColRight}><Text style={styles.tableCell}>{gd2}</Text></View>
          </View>
          <View style={styles.tableRow}>
            <View style={styles.tableColLeft}><Text style={styles.tableCell}>Terminal box position</Text></View>
            <View style={styles.tableColRight}><Text style={styles.tableCell}>{terminalBoxPos}</Text></View>
          </View>
          <View style={styles.tableRow}>
            <View style={styles.tableColLeft}><Text style={styles.tableCell}>Shaft</Text></View>
            <View style={styles.tableColRight}><Text style={styles.tableCell}>{shaft}</Text></View>
          </View>
          <View style={styles.tableRow}>
            <View style={styles.tableColLeft}><Text style={styles.tableCell}>Connection</Text></View>
            <View style={styles.tableColRight}><Text style={styles.tableCell}>{connection}</Text></View>
          </View>
          <View style={styles.tableRow}>
            <View style={styles.tableColLeft}><Text style={styles.tableCell}>No. of Terminals</Text></View>
            <View style={styles.tableColRight}><Text style={styles.tableCell}>{noOfTerminals}</Text></View>
          </View>
          <View style={styles.tableRow}>
            <View style={styles.tableColLeft}><Text style={styles.tableCellBold}>Vibration Limit</Text></View>
            <View style={styles.tableColRight}><Text style={styles.noteTextBlue}>{vibrationLimit}</Text></View>
          </View>
          <View style={styles.tableRow}>
            <View style={styles.tableColLeft}><Text style={styles.tableCellBold}>Noise Limit</Text></View>
            <View style={styles.tableColRight}><Text style={styles.noteTextBlue}>{noiseLimit}</Text></View>
          </View>
          <View style={styles.tableRow}>
            <View style={styles.tableColLeft}><Text style={styles.tableCellBold}>Bearings (DE) ; Bearings (NDE)</Text></View>
            <View style={styles.tableColRight}><Text style={styles.tableCell}>{bearings}</Text></View>
          </View>
        </View>

        {/* Footer Notes from DOCX */}
        <View style={styles.footerNotes}>
          <Text style={styles.noteTextBlue}>
            PERFORMANCE FIGURES ARE AT RATED SUPPLY CONDITION, SUBJECTED TO IS/IEC 60034-1 TOLERENCE.
          </Text>
          <Text style={styles.noteTextRed}>
            CUSTOMER TO ENSURE CABLE DISTANCE BETWEEN VFD MOTOR AND PANEL SHOULD BE LESS THAN 100 METERS ELSE FILTER CIRCUIT TO BE PROVIDED BY THE CUSTOMER
          </Text>
        </View>

      </Page>

      {/* Pricing Estimate - Page 2 */}
      {pricing && (
        <Page size="A4" style={styles.page}>
          <Text style={styles.pricingHeader}>Price Estimate Breakdown</Text>
          <Text style={{ fontSize: 9, color: '#64748b', marginBottom: 10 }}>
            Ref: {enquiry.enquiryReference || enquiry.id.slice(-8).toUpperCase()} | {spec.selectedModel}
          </Text>
          
          <View style={styles.pricingTable}>
            {/* Table Header */}
            <View style={[styles.pricingTableRow, styles.pricingTableHeader]}>
              <View style={{ width: '70%' }}><Text style={styles.headerLabel}>Description</Text></View>
              <View style={{ width: '30%' }}><Text style={[styles.headerLabel, { textAlign: 'right' }]}>Amount</Text></View>
            </View>
            
            {/* Base Price */}
            <View style={styles.pricingTableRow}>
              <View style={{ width: '70%' }}><Text style={styles.pricingTableCell}>Base Motor List Price</Text></View>
              <View style={{ width: '30%' }}><Text style={styles.pricingTableCellMoney}>{formatINR(pricing.basePrice)}</Text></View>
            </View>

            {/* Applied Rules */}
            {pricing.appliedRules?.map((rule: any, i: number) => (
              <View key={i} style={styles.pricingTableRow}>
                <View style={{ width: '70%' }}>
                  <Text style={styles.pricingTableCell}>+ {rule.ruleName} {rule.ruleType === 'PERCENTAGE' ? `(${rule.value}%)` : ''}</Text>
                </View>
                <View style={{ width: '30%' }}>
                  <Text style={[styles.pricingTableCellMoney, { color: '#64748b', fontFamily: 'Helvetica' }]}>
                    {rule.ruleType === 'FIXED_AMOUNT' ? formatINR(rule.value) : 'Included'}
                  </Text>
                </View>
              </View>
            ))}

            {/* Total */}
            <View style={styles.pricingTotalRow}>
              <View style={{ width: '70%' }}><Text style={styles.pricingTotalText}>Estimated Total:</Text></View>
              <View style={{ width: '30%' }}><Text style={styles.pricingTotalValue}>{formatINR(pricing.finalPrice)}</Text></View>
            </View>
          </View>
          <Text style={{ fontSize: 8, color: '#94a3b8', marginTop: 10, fontStyle: 'italic' }}>
            * Prices are estimated based on standard catalog modifications and exclude applicable taxes, duties, and shipping.
          </Text>
        </Page>
      )}
    </Document>
  );
}
