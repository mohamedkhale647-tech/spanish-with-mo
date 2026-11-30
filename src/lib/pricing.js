// ALL prices live here. SHOW_PRICES = false returns the whole site to "Precio por WhatsApp". No payment flow: money stays on WhatsApp.
export const SHOW_PRICES = true;
export const PRICING = {
  currency: "EGP",
  boxes: [
    { id: "A1.1", level: "A1", price: 900, discount: 0 },
    { id: "A1.2", level: "A1", price: 900, discount: 0 },
    { id: "A1.3", level: "A1", price: 1000, discount: 0 },
    { id: "A2.1", level: "A2", price: 1100, discount: 0 },
    { id: "A2.2", level: "A2", price: 1100, discount: 0 },
    { id: "A2.3", level: "A2", price: 1100, discount: 0 },
    { id: "B1.1", level: "B1", price: 1300, discount: 15 },
    { id: "B1.2", level: "B1", price: 1300, discount: 15 },
    { id: "B1.3", level: "B1", price: 1300, discount: 15 },
  ],
  fullLevel: [
    { id: "A1-full", title: { es: "Nivel A1 completo", en: "Full A1 Level", ar: "مستوى A1 كامل" }, boxes: ["A1.1", "A1.2", "A1.3"], originalPrice: 2800, discount: 10, finalPrice: 2520, badge: { es: "-10%", en: "-10%", ar: "-10%" } },
    { id: "A2-full", title: { es: "Nivel A2 completo", en: "Full A2 Level", ar: "مستوى A2 كامل" }, boxes: ["A2.1", "A2.2", "A2.3"], originalPrice: 3300, discount: 10, finalPrice: 2970, badge: { es: "-10%", en: "-10%", ar: "-10%" } },
    { id: "B1-full", title: { es: "Nivel B1 completo", en: "Full B1 Level", ar: "مستوى B1 كامل" }, boxes: ["B1.1", "B1.2", "B1.3"], originalPrice: 3900, discount: 15, finalPrice: 3315, badge: { es: "-15% - Más popular", en: "-15% - Most popular", ar: "-15% - الأكثر طلباً" }, featured: true },
  ],
};
export const finalPrice = (price, discount) => Math.round(price * (1 - discount / 100));
export const boxPrice = (id) => { const b = PRICING.boxes.find((x) => x.id === id); return b ? { price: b.price, discount: b.discount, final: finalPrice(b.price, b.discount) } : null; };

// One price format for every language and page: English comma separators (2,520).
export const formatPrice = (n) => new Intl.NumberFormat("en-US").format(n);
