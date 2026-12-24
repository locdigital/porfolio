/** PlayAh! TikTok Shop figures, read from Seller Center and GMV Max screenshots. */
export const shopMetrics = [
  { label: "GMV", value: "605.4M VND", change: "+396%" },
  { label: "SKU orders", value: "4,376", change: "+471%" },
  { label: "Customers", value: "3,836", change: "+443%" },
  { label: "Product visitors", value: "357,528", change: "+166%" },
];

export const gmvMaxPeriods = [
  { date: "Aug 16, 2025", cost: 1_539_881, orders: 254, revenue: 37_361_851, roi: 24.26 },
  { date: "Aug 17, 2025", cost: 139_964, orders: 319, revenue: 44_212_894, roi: 315.89 },
  { date: "Aug 19, 2025", cost: 296_080, orders: 243, revenue: 35_093_053, roi: 118.53 },
  // Spend ran on Feb 16 only; orders kept coming through Feb 19.
  { date: "Feb 16–19, 2026", cost: 105_752, orders: 233, revenue: 28_410_665, roi: 268.65 },
];

export const dashboardShots = [
  {
    src: "/images/playah/key-metrics-aug-2025.webp",
    width: 665,
    height: 508,
    alt: "TikTok Shop key metrics, August 1–18, 2025: GMV 605.4M VND, 4,376 SKU orders, 3,836 customers, 357,528 product visitors",
    caption: "Seller Center, August 1–18, 2025",
  },
  {
    src: "/images/playah/gmv-max-aug-2025.webp",
    width: 665,
    height: 430,
    alt: "GMV Max overview for August 16, 17 and 19, 2025, with cost, orders, revenue and ROI for each day",
    caption: "GMV Max, August 16, 17 and 19, 2025",
  },
  {
    src: "/images/playah/gmv-max-feb-2026.webp",
    width: 1538,
    height: 890,
    alt: "GMV Max overview for February 16–19, 2026: cost 105,752 VND, 233 orders, 28,410,665 VND revenue, ROI 268.65",
    caption: "GMV Max, February 16–19, 2026",
  },
];
