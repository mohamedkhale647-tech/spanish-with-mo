import { SHOW_PRICES, boxPrice, PRICING, formatPrice } from "@/lib/pricing";
// One place for the price text shown next to a box. SHOW_PRICES false = "Precio por WhatsApp".
export const priceLabel = (id, t = (x) => x) => {
  const b = SHOW_PRICES ? boxPrice(id) : null;
  return b ? `${formatPrice(b.final)} ${PRICING.currency}` : t("Precio por WhatsApp");
};
