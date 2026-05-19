import "server-only";
import {
  Document,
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
  generated_at: string; // ISO
};

// Falhaus palette (matches CSS vars: --color-bone, --color-ink, --color-line, --color-terracotta).
const COLORS = {
  bone: "#faf7f2",
  ink: "#1a1a1a",
  inkMuted: "#5c5c5a",
  inkSubtle: "#8a8a85",
  line: "#e3dccf",
  forest: "#2a3d2e",
  terracotta: "#b95c3c",
};

const styles = StyleSheet.create({
  page: {
    padding: 48,
    fontSize: 11,
    color: COLORS.ink,
    backgroundColor: COLORS.bone,
    fontFamily: "Helvetica",
  },
  brand: {
    fontSize: 9,
    color: COLORS.inkSubtle,
    letterSpacing: 2,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  title: { fontSize: 26, marginBottom: 4, fontFamily: "Helvetica-Bold" },
  subtitle: { fontSize: 12, color: COLORS.inkMuted, marginBottom: 24 },
  metaRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 24 },
  metaLabel: { fontSize: 8, color: COLORS.inkSubtle, letterSpacing: 1.5, textTransform: "uppercase" },
  metaValue: { fontSize: 11, color: COLORS.ink, marginTop: 2 },
  section: { marginBottom: 24 },
  sectionLabel: {
    fontSize: 9,
    color: COLORS.inkSubtle,
    letterSpacing: 2,
    textTransform: "uppercase",
    marginBottom: 10,
  },
  divider: { borderBottomWidth: 1, borderBottomColor: COLORS.line, marginBottom: 12 },
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 6,
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.line,
  },
  itemName: { color: COLORS.ink },
  itemQty: { color: COLORS.inkSubtle },
  total: { marginTop: 28 },
  totalLabel: { fontSize: 9, color: COLORS.inkSubtle, letterSpacing: 2, textTransform: "uppercase" },
  totalValue: {
    fontSize: 30,
    fontFamily: "Helvetica-Bold",
    color: COLORS.forest,
    marginTop: 4,
  },
  totalFineprint: { fontSize: 9, color: COLORS.inkMuted, marginTop: 4 },
  footer: {
    position: "absolute",
    bottom: 32,
    left: 48,
    right: 48,
    fontSize: 8,
    color: COLORS.inkSubtle,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 12,
    borderTopWidth: 0.5,
    borderTopColor: COLORS.line,
  },
});

export function QuotePdf(input: QuotePdfInput) {
  const date = new Date(input.generated_at);
  const dateText = date.toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  return (
    <Document
      author="Falhaus"
      title={`Cotización ${input.modelName} ${input.variantName}`}
    >
      <Page size="A4" style={styles.page}>
        <Text style={styles.brand}>Falhaus · Cotización</Text>
        <Text style={styles.title}>{input.modelName}</Text>
        <Text style={styles.subtitle}>{input.variantName}</Text>

        <View style={styles.metaRow}>
          <View>
            <Text style={styles.metaLabel}>Fecha</Text>
            <Text style={styles.metaValue}>{dateText}</Text>
          </View>
          <View>
            <Text style={styles.metaLabel}>Generada por</Text>
            <Text style={styles.metaValue}>{input.userEmail || "—"}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Configuración seleccionada</Text>
          <View style={styles.divider} />
          {input.items.length === 0 ? (
            <Text style={{ color: COLORS.inkMuted }}>Sin ítems seleccionados.</Text>
          ) : (
            input.items.map((it, i) => (
              <View key={`${it.name}-${i}`} style={styles.itemRow}>
                <Text style={styles.itemName}>{it.name}</Text>
                {it.qty > 1 ? (
                  <Text style={styles.itemQty}>×{it.qty}</Text>
                ) : (
                  <Text style={styles.itemQty}> </Text>
                )}
              </View>
            ))
          )}
        </View>

        <View style={styles.total}>
          <Text style={styles.totalLabel}>Precio por unidad · Plan 60/40</Text>
          <Text style={styles.totalValue}>{formatUsd(input.precio_venta_usd)}</Text>
          <Text style={styles.totalFineprint}>
            Precio expresado en dólares estadounidenses (USD). Incluye
            impuestos, fletes y logística. Sujeto a confirmación final por el
            equipo Falhaus.
          </Text>
        </View>

        <View style={styles.footer} fixed>
          <Text>Falhaus · Casas modulares</Text>
          <Text>www.falhaus.com</Text>
        </View>
      </Page>
    </Document>
  );
}
