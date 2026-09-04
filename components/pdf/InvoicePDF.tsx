// Template PDF de facture — Twiza Mobility
// Utilise @react-pdf/renderer, appelé depuis l'Edge Function generate-invoice-pdf
// Identité visuelle : Fraunces (titres/prix), Inter (texte), vert profond / sable / safran

import { Document, Page, Text, View, StyleSheet, Font } from "@react-pdf/renderer";

Font.register({
  family: "Fraunces",
  src: "https://fonts.gstatic.com/s/fraunces/v31/6NUh8FyLNQOQZAnv9ig94QVv3G4CkQ.ttf",
});
Font.register({
  family: "Inter",
  src: "https://fonts.gstatic.com/s/inter/v13/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfMZg.ttf",
});

const COLORS = {
  green: "#1F3A2E",
  sand: "#EDE3D0",
  saffron: "#E3A93A",
  brick: "#B4502A",
  stone: "#7A7568",
};

const styles = StyleSheet.create({
  page: { padding: 40, fontFamily: "Inter", fontSize: 10, color: COLORS.stone },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 30,
    borderBottom: `2px solid ${COLORS.green}`,
    paddingBottom: 15,
  },
  logo: { fontFamily: "Fraunces", fontSize: 22, color: COLORS.green },
  invoiceTitle: { fontFamily: "Fraunces", fontSize: 16, color: COLORS.green, textAlign: "right" },
  invoiceNumber: { fontSize: 10, color: COLORS.stone, textAlign: "right", marginTop: 4 },
  section: { marginBottom: 20 },
  row: { flexDirection: "row", justifyContent: "space-between", marginBottom: 4 },
  label: { color: COLORS.stone },
  value: { color: COLORS.green, fontWeight: 700 },
  table: { marginTop: 10, borderTop: `1px solid ${COLORS.sand}` },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: COLORS.sand,
    padding: 8,
    fontWeight: 700,
    color: COLORS.green,
  },
  tableRow: {
    flexDirection: "row",
    padding: 8,
    borderBottom: `1px solid ${COLORS.sand}`,
  },
  colDesc: { width: "50%" },
  colQty: { width: "15%", textAlign: "right" },
  colPrice: { width: "15%", textAlign: "right" },
  colTotal: { width: "20%", textAlign: "right" },
  totals: { marginTop: 20, alignSelf: "flex-end", width: 220 },
  totalRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 3 },
  totalTTC: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 8,
    marginTop: 4,
    borderTop: `2px solid ${COLORS.green}`,
  },
  totalTTCLabel: { fontFamily: "Fraunces", fontSize: 13, color: COLORS.green },
  totalTTCValue: { fontFamily: "Fraunces", fontSize: 13, color: COLORS.saffron },
  footer: {
    position: "absolute",
    bottom: 30,
    left: 40,
    right: 40,
    fontSize: 8,
    color: COLORS.stone,
    textAlign: "center",
    borderTop: `1px solid ${COLORS.sand}`,
    paddingTop: 10,
  },
});

interface LineItem {
  description: string;
  quantity: number;
  unit_price: number;
  line_total: number;
}

interface InvoiceData {
  invoice_number: number;
  type: "subscription" | "commission";
  period: string;
  issued_at: string;
  due_date: string;
  agency_name: string;
  agency_address: string;
  agency_ice?: string; // Identifiant Commun de l'Entreprise
  line_items: LineItem[];
  amount_ht: number;
  tva_rate: number;
  tva_amount: number;
  amount_ttc: number;
  status: string;
}

function formatDate(dateString: string) {
  const date = new Date(dateString);
  return date.toLocaleDateString('fr-FR');
}
export function InvoicePDF({ data }: { data: InvoiceData }) {
  const typeLabel = data.type === "subscription" ? "Abonnement mensuel" : "Commission sur réservations";

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <View>
            <Text style={styles.logo}>Twiza</Text>
            <Text style={{ fontSize: 9, marginTop: 2 }}>Mobility</Text>
          </View>
          <View>
            <Text style={styles.invoiceTitle}>FACTURE</Text>
            <Text style={styles.invoiceNumber}>
              N° {String(data.invoice_number).padStart(6, "0")}
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.row}>
            <Text style={styles.label}>Facturé à</Text>
            <Text style={styles.label}>Détails</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.value}>{data.agency_name}</Text>
            <Text>Date d'émission : {formatDate(data.issued_at)}</Text>
          </View>
          <View style={styles.row}>
            <Text>{data.agency_address}</Text>
            <Text>Échéance : {formatDate(data.due_date)}</Text>
          </View>
          {data.agency_ice && (
            <View style={styles.row}>
              <Text>ICE : {data.agency_ice}</Text>
              <Text>Période : {data.period}</Text>
            </View>
          )}
        </View>

        <Text style={{ fontFamily: "Fraunces", fontSize: 12, color: COLORS.green, marginBottom: 8 }}>
          {typeLabel}
        </Text>

        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={styles.colDesc}>Description</Text>
            <Text style={styles.colQty}>Qté</Text>
            <Text style={styles.colPrice}>P.U. (MAD)</Text>
            <Text style={styles.colTotal}>Total (MAD)</Text>
          </View>
          {data.line_items.map((item, i) => (
            <View style={styles.tableRow} key={i}>
              <Text style={styles.colDesc}>{item.description}</Text>
              <Text style={styles.colQty}>{item.quantity}</Text>
              <Text style={styles.colPrice}>{item.unit_price.toFixed(2)}</Text>
              <Text style={styles.colTotal}>{item.line_total.toFixed(2)}</Text>
            </View>
          ))}
        </View>

        <View style={styles.totals}>
          <View style={styles.totalRow}>
            <Text>Total HT</Text>
            <Text>{data.amount_ht.toFixed(2)} MAD</Text>
          </View>
          <View style={styles.totalRow}>
            <Text>TVA ({data.tva_rate}%)</Text>
            <Text>{data.tva_amount.toFixed(2)} MAD</Text>
          </View>
          <View style={styles.totalTTC}>
            <Text style={styles.totalTTCLabel}>Total TTC</Text>
            <Text style={styles.totalTTCValue}>{data.amount_ttc.toFixed(2)} MAD</Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Text>
            Twiza Mobility — Plateforme de mise en relation avec les agences de location agréées.
            Cette facture est générée automatiquement et ne nécessite pas de signature.
          </Text>
        </View>
      </Page>
    </Document>
  );
}
