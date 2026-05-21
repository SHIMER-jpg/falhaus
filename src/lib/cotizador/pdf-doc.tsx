import "server-only";
import {
  Document,
  Image,
  Page,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";
import { formatUsd } from "./calculate";

export type QuotePdfInput = {
  userEmail: string;
  modelName: string;
  variantName: string;
  items: { name: string; qty: number }[];
  precio_venta_usd: number;
  iva_pct: number;
  generated_at: string; // ISO
  // Optional embedded images (base64 data URLs, prepared in pdf-action.ts).
  modelImageDataUrl?: string | null;
  logoDataUrl?: string | null;
  quoteNumber?: string;
};

// Falhaus palette (matches CSS vars used across the site).
const COLORS = {
  bone:       "#faf7f2",
  boneSoft:   "#f4efe6",
  sand:       "#e8e1d5",
  ink:        "#1a1a1a",
  inkMuted:   "#5c5c5a",
  inkSubtle:  "#8a8a85",
  line:       "#e3dccf",
  forest:     "#2a3d2e",
  bone90:     "#faf7f2",
};

const styles = StyleSheet.create({
  page: {
    paddingTop: 48,
    paddingBottom: 64,
    paddingHorizontal: 48,
    fontSize: 10,
    color: COLORS.ink,
    backgroundColor: COLORS.bone,
    fontFamily: "Helvetica",
  },

  // — Header
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 24,
  },
  logoBlock: { flexDirection: "row", alignItems: "center", gap: 10 },
  logo: { width: 36, height: 44 },
  brandText: { fontFamily: "Helvetica-Bold", fontSize: 22, color: COLORS.ink, letterSpacing: -0.3 },
  brandTagline: {
    fontSize: 8,
    color: COLORS.inkSubtle,
    letterSpacing: 1.4,
    textTransform: "uppercase",
    marginTop: 2,
  },
  titleBlock: { alignItems: "flex-end" },
  title: { fontSize: 30, fontFamily: "Helvetica-Bold", color: COLORS.ink },
  titleNumber: {
    fontSize: 11,
    color: COLORS.inkSubtle,
    marginTop: 2,
  },

  // — Company / date row
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 28,
  },
  companyBlock: { maxWidth: 260 },
  companyName: { fontFamily: "Helvetica-Bold", fontSize: 11, marginBottom: 2 },
  companyLine: { fontSize: 10, color: COLORS.inkMuted, marginTop: 1 },
  dateBlock: { alignItems: "flex-end" },
  dateLabel: { fontSize: 10, color: COLORS.inkSubtle },
  dateValue: { fontSize: 11, color: COLORS.ink, marginTop: 2 },

  // — Recipient row
  paraRow: { flexDirection: "row", gap: 60, marginBottom: 24 },
  paraLabel: { fontSize: 10, color: COLORS.inkSubtle, marginBottom: 4 },
  paraValue: { fontFamily: "Helvetica-Bold", fontSize: 11, color: COLORS.ink },

  // — Hero image
  heroWrap: {
    width: "100%",
    height: 180,
    marginBottom: 18,
    backgroundColor: COLORS.sand,
    overflow: "hidden",
    borderRadius: 4,
  },
  heroImage: { width: "100%", height: "100%", objectFit: "cover" },

  // — Section title (model + variant)
  modelTitle: { fontFamily: "Helvetica-Bold", fontSize: 14, marginBottom: 14 },

  // — Items table
  table: { borderRadius: 4, overflow: "hidden", marginBottom: 18 },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: COLORS.ink,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  tableHeaderArticulo: { flex: 1, color: COLORS.bone, fontSize: 10, letterSpacing: 0.5 },
  tableHeaderQty: { width: 70, color: COLORS.bone, fontSize: 10, letterSpacing: 0.5, textAlign: "right" },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.line,
  },
  tableRowZebra: { backgroundColor: COLORS.boneSoft },
  tableCellArticulo: { flex: 1, color: COLORS.ink },
  tableCellQty: { width: 70, color: COLORS.ink, textAlign: "right" },
  tableEmpty: {
    paddingVertical: 14,
    paddingHorizontal: 12,
    color: COLORS.inkMuted,
    backgroundColor: COLORS.boneSoft,
  },

  // — Total
  totalRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "baseline",
    marginTop: 6,
    paddingHorizontal: 12,
    gap: 14,
  },
  totalLabel: {
    fontSize: 11,
    color: COLORS.inkSubtle,
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
  totalValue: {
    fontSize: 22,
    fontFamily: "Helvetica-Bold",
    color: COLORS.forest,
  },
  totalIva: {
    fontSize: 11,
    color: COLORS.inkMuted,
    marginLeft: 6,
  },
  totalSub: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 4,
    paddingHorizontal: 12,
  },
  totalSubText: { fontSize: 9, color: COLORS.inkMuted },

  // — Notes & terms
  notes: { marginTop: 28 },
  notesLabel: {
    fontSize: 9,
    color: COLORS.inkSubtle,
    letterSpacing: 1.4,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  notesBody: { fontSize: 10, color: COLORS.ink, lineHeight: 1.5, marginBottom: 12 },

  // — Footer
  footer: {
    position: "absolute",
    bottom: 28,
    left: 48,
    right: 48,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 10,
    borderTopWidth: 0.5,
    borderTopColor: COLORS.line,
    fontSize: 8,
    color: COLORS.inkSubtle,
  },
});

// Company info from the reference PDF — adjust here when FHS confirms it.
const COMPANY = {
  name:    "6 PIERNAS S.R.L.",
  cuit:    "30-71758462-3",
  address: "Hipólito Yrigoyen 261, Martínez",
  region:  "Provincia de Buenos Aires — Argentina",
};

function formatDateEsAr(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("es-AR", { day: "2-digit", month: "long", year: "numeric" });
}

function formatPct(n: number): string {
  // Drop trailing zeros — 10.5 → "10,5", 10 → "10", 21 → "21".
  return n
    .toFixed(2)
    .replace(/0+$/, "")
    .replace(/\.$/, "")
    .replace(".", ",");
}

function quoteNumberFromDate(iso: string): string {
  const d = new Date(iso);
  const y = String(d.getFullYear()).slice(-2);
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${y}${m}${day}-${hh}${mm}`;
}

export function QuotePdf(input: QuotePdfInput) {
  const dateText = formatDateEsAr(input.generated_at);
  const number = input.quoteNumber ?? quoteNumberFromDate(input.generated_at);
  const total = formatUsd(input.precio_venta_usd);
  const ivaLabel = `+ IVA ${formatPct(input.iva_pct)}%`;

  return (
    <Document author="Falhaus" title={`Presupuesto Falhaus #${number}`}>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.headerRow}>
          <View style={styles.logoBlock}>
            {input.logoDataUrl ? (
              <Image src={input.logoDataUrl} style={styles.logo} />
            ) : null}
            <View>
              <Text style={styles.brandText}>Falhaus</Text>
              <Text style={styles.brandTagline}>lo tuyo merece lugar</Text>
            </View>
          </View>
          <View style={styles.titleBlock}>
            <Text style={styles.title}>Presupuesto</Text>
            <Text style={styles.titleNumber}># {number}</Text>
          </View>
        </View>

        {/* Company info + date */}
        <View style={styles.metaRow}>
          <View style={styles.companyBlock}>
            <Text style={styles.companyName}>{COMPANY.name}</Text>
            <Text style={styles.companyLine}>{COMPANY.cuit}</Text>
            <Text style={styles.companyLine}>{COMPANY.address}</Text>
            <Text style={styles.companyLine}>{COMPANY.region}</Text>
          </View>
          <View style={styles.dateBlock}>
            <Text style={styles.dateLabel}>Fecha:</Text>
            <Text style={styles.dateValue}>{dateText}</Text>
          </View>
        </View>

        {/* Recipient */}
        <View style={styles.paraRow}>
          <View>
            <Text style={styles.paraLabel}>Para:</Text>
            <Text style={styles.paraValue}>{input.userEmail || "—"}</Text>
          </View>
        </View>

        {/* Hero image */}
        {input.modelImageDataUrl ? (
          <View style={styles.heroWrap}>
            <Image src={input.modelImageDataUrl} style={styles.heroImage} />
          </View>
        ) : null}

        {/* Model name + variant */}
        <Text style={styles.modelTitle}>
          Falhaus {input.modelName} · {input.variantName}
        </Text>

        {/* Items table */}
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={styles.tableHeaderArticulo}>Artículo</Text>
            <Text style={styles.tableHeaderQty}>Cantidad</Text>
          </View>
          {input.items.length === 0 ? (
            <Text style={styles.tableEmpty}>Sin ítems seleccionados.</Text>
          ) : (
            input.items.map((it, i) => (
              <View
                key={`${it.name}-${i}`}
                style={[styles.tableRow, ...(i % 2 === 1 ? [styles.tableRowZebra] : [])]}
              >
                <Text style={styles.tableCellArticulo}>{it.name}</Text>
                <Text style={styles.tableCellQty}>{it.qty}</Text>
              </View>
            ))
          )}
        </View>

        {/* Total */}
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>{total}</Text>
          <Text style={styles.totalIva}>{ivaLabel}</Text>
        </View>
        <View style={styles.totalSub}>
          <Text style={styles.totalSubText}>Precio por unidad, en dólares (USD).</Text>
        </View>

        {/* Notes & terms */}
        <View style={styles.notes}>
          <Text style={styles.notesLabel}>Notas</Text>
          <Text style={styles.notesBody}>
            En caso de abonar en pesos argentinos se toma el precio venta del
            día de la cotización del Banco Nación. Precio sujeto a confirmación
            final por el equipo Falhaus.
          </Text>
          <Text style={styles.notesLabel}>Términos</Text>
          <Text style={styles.notesBody}>
            Términos de compra: se abona el 60% a la firma del contrato y el
            40% restante al momento de la nacionalización de los módulos.
          </Text>
        </View>

        {/* Footer */}
        <View style={styles.footer} fixed>
          <Text>Falhaus · Casas modulares</Text>
          <Text>www.falhaus.com</Text>
        </View>
      </Page>
    </Document>
  );
}
