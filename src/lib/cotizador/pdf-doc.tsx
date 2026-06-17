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
};

// Company info — single source of truth for the PDF letterhead.
const COMPANY = {
  name:    "FALHAUS S.R.L.",
  cuit:    "30-71935274-6",
  address: "Hipólito Yrigoyen 261, Martínez",
  region:  "Provincia de Buenos Aires — Argentina",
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
    alignItems: "center",
    marginBottom: 28,
  },
  // Horizontal isologo with tagline baked in — no side text needed.
  logoHorizontal: { width: 150, height: 44, objectFit: "contain" },
  titleBlock: { alignItems: "flex-end" },
  title: { fontSize: 30, fontFamily: "Helvetica-Bold", color: COLORS.ink },
  titleNumber: { fontSize: 11, color: COLORS.inkSubtle, marginTop: 2 },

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
  totalIva: { fontSize: 11, color: COLORS.inkMuted, marginLeft: 6 },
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

  // — Footer (fixed at bottom of each page)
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

  // — Illustrative photo band, pinned to the bottom of the page above the footer
  photoBand: {
    position: "absolute",
    left: 48,
    right: 48,
    bottom: 54,
  },
  photoBandImage: {
    width: "100%",
    height: 150,
    borderRadius: 4,
    objectFit: "cover",
  },
  photoBandCaption: {
    fontSize: 8,
    color: COLORS.inkSubtle,
    letterSpacing: 1.4,
    textTransform: "uppercase",
    marginTop: 5,
  },
});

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
  const hasPhoto = !!input.modelImageDataUrl;

  return (
    <Document author="Falhaus" title={`Presupuesto Falhaus #${number}`}>
      {/* ── Page 1 ─ Detail ───────────────────────────────────────────── */}
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.headerRow}>
          {input.logoDataUrl ? (
            <Image src={input.logoDataUrl} style={styles.logoHorizontal} />
          ) : (
            <View />
          )}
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

        {/* Illustrative photo of the model — pinned above the footer */}
        {hasPhoto ? (
          <View style={styles.photoBand}>
            <Image
              src={input.modelImageDataUrl as string}
              style={styles.photoBandImage}
            />
            <Text style={styles.photoBandCaption}>
              Falhaus {input.modelName} · {input.variantName} · imagen ilustrativa
            </Text>
          </View>
        ) : null}

        {/* Footer */}
        <View style={styles.footer} fixed>
          <Text>Falhaus · Casas modulares</Text>
          <Text>www.falhaus.com</Text>
        </View>
      </Page>
    </Document>
  );
}
