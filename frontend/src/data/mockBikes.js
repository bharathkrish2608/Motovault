/**
 * MotoVault Mock Motorcycle Dataset
 * 
 * IMPORTANT DISCLAIMER:
 * All prices, performance ratings, and technical dimensions below are illustrative
 * sample data for UI demonstration purposes only until officially verified against
 * verified OEM manufacturer specification sheets.
 */

export const MOCK_BIKES = [
  {
    id: "re-himalayan-450",
    slug: "royal-enfield-himalayan-450",
    brand: "Royal Enfield",
    model: "Himalayan 450",
    category: "Adventure",
    tagline: "Built for all roads. Built for no roads.",
    priceINR: 285000,
    formattedPrice: "₹2,85,000",
    engineCapacityCc: 452,
    displacementFormatted: "452 cc",
    maxPowerPs: 40.02,
    powerFormatted: "40.02 PS",
    maxTorqueNm: 40.0,
    torqueFormatted: "40 Nm @ 5,500 rpm",
    kerbWeightKg: 196,
    weightFormatted: "196 kg",
    seatHeightMm: 825,
    seatHeightFormatted: "825 mm",
    fuelCapacityLitres: 17,
    gearbox: "6-Speed with Assist & Slipper",
    cooling: "Liquid Cooled, Sherpa 450",
    abs: "Dual-Channel ABS (Switchable Rear)",
    image: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1200&q=80",
    fallbackColor: "#2F3B2B",
    featured: true,
    comparisonHighlights: {
      power: "40.02 PS @ 8,000 rpm",
      torque: "40 Nm (Peak at 5,500 rpm)",
      weight: "196 kg",
      seatHeight: "825 mm",
      cooling: "Liquid Cooled"
    }
  },
  {
    id: "ktm-390-duke",
    slug: "ktm-390-duke-gen-3",
    brand: "KTM",
    model: "390 Duke",
    category: "Naked",
    tagline: "The Corner Rocket. Pure unadulterated aggression.",
    priceINR: 311000,
    formattedPrice: "₹3,11,000",
    engineCapacityCc: 399,
    displacementFormatted: "399 cc",
    maxPowerPs: 46.0,
    powerFormatted: "46.0 PS",
    maxTorqueNm: 39.0,
    torqueFormatted: "39 Nm @ 6,500 rpm",
    kerbWeightKg: 168,
    weightFormatted: "168 kg",
    seatHeightMm: 800,
    seatHeightFormatted: "800 mm",
    fuelCapacityLitres: 15,
    gearbox: "6-Speed with Bi-Directional Quickshifter+",
    cooling: "Liquid Cooled",
    abs: "Supermoto Dual-Channel ABS",
    image: "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=1200&q=80",
    fallbackColor: "#E65100",
    featured: true,
    comparisonHighlights: {
      power: "46.0 PS (Highest in class)",
      torque: "39 Nm",
      weight: "168 kg (Lightest chassis)",
      seatHeight: "800 mm (Accessible)",
      cooling: "Liquid Cooled"
    }
  },
  {
    id: "tvs-apache-rr310",
    slug: "tvs-apache-rr-310",
    brand: "TVS",
    model: "Apache RR 310",
    category: "Sport",
    tagline: "Track-bred aerodynamics engineered for the supersport soul.",
    priceINR: 275000,
    formattedPrice: "₹2,75,000",
    engineCapacityCc: 312.2,
    displacementFormatted: "312.2 cc",
    maxPowerPs: 38.0,
    powerFormatted: "38.0 PS",
    maxTorqueNm: 29.0,
    torqueFormatted: "29 Nm @ 7,900 rpm",
    kerbWeightKg: 174,
    weightFormatted: "174 kg",
    seatHeightMm: 810,
    seatHeightFormatted: "810 mm",
    fuelCapacityLitres: 11,
    gearbox: "6-Speed with Race Tuned Slipper Clutch",
    cooling: "Liquid Cooled Reverse Inclined",
    abs: "Dual-Channel ABS with Multi-Ride Modes",
    image: "https://images.unsplash.com/photo-1609630875171-b1321377ee65?auto=format&fit=crop&w=1200&q=80",
    fallbackColor: "#B71C1C",
    featured: true,
    comparisonHighlights: {
      power: "38.0 PS @ 9,800 rpm",
      torque: "29 Nm",
      weight: "174 kg",
      seatHeight: "810 mm",
      cooling: "Liquid Cooled"
    }
  },
  {
    id: "re-super-meteor-650",
    slug: "royal-enfield-super-meteor-650",
    brand: "Royal Enfield",
    model: "Super Meteor 650",
    category: "Cruiser",
    tagline: "Thoroughbred cruiser cruising through endless horizons.",
    priceINR: 363000,
    formattedPrice: "₹3,63,000",
    engineCapacityCc: 648,
    displacementFormatted: "648 cc",
    maxPowerPs: 47.0,
    powerFormatted: "47.0 PS",
    maxTorqueNm: 52.3,
    torqueFormatted: "52.3 Nm @ 5,650 rpm",
    kerbWeightKg: 241,
    weightFormatted: "241 kg",
    seatHeightMm: 740,
    seatHeightFormatted: "740 mm",
    fuelCapacityLitres: 15.7,
    gearbox: "6-Speed Constant Mesh",
    cooling: "Air-Oil Cooled Parallel Twin",
    abs: "Dual-Channel ABS",
    image: "https://images.unsplash.com/photo-1591637333184-19aa84b3e01f?auto=format&fit=crop&w=1200&q=80",
    fallbackColor: "#1A237E",
    featured: false,
    comparisonHighlights: {
      power: "47.0 PS (Twin Cylinder)",
      torque: "52.3 Nm (Highest torque)",
      weight: "241 kg",
      seatHeight: "740 mm (Lowest seat)",
      cooling: "Air-Oil Cooled"
    }
  }
];

export const CATEGORIES = [
  "All",
  "Commuter",
  "Cruiser",
  "Sport",
  "Naked",
  "Adventure",
  "Scooter",
  "Electric"
];

/**
 * Format raw integer to Indian currency notation (e.g., 285000 -> "₹2,85,000")
 */
export function formatINR(number) {
  if (typeof number !== "number") return "₹0";
  const numStr = number.toString();
  const lastThree = numStr.substring(numStr.length - 3);
  const otherNumbers = numStr.substring(0, numStr.length - 3);
  const formatted = otherNumbers !== "" 
    ? otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + lastThree 
    : lastThree;
  return `₹${formatted}`;
}
