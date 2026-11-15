/**
 * MotoVault Global Site Configuration
 * Centralized constant references for branding, hero imagery, garage preview data, and navigation.
 */

export const SITE_CONFIG = {
  brandName: "MOTOVAULT",
  tagline: "Every Bike. One Place.",
  subTagline: "Discover motorcycles. Explore every detail. Compare your favourites. Build your own garage.",
  regionBadge: "Curated for the Indian Motorcycle Market",
  marketStatement: "Made for riders in India.",
  
  // Configurable Hero Motorcycle Image
  // High-resolution studio transparent/isolated motorcycle visual
  heroMotorcycleImage: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1600&q=85",
  heroMotorcycleAlt: "MotoVault Flagship Adventure Motorcycle — Royal Enfield Himalayan 450",

  navigation: [
    { label: "Home", href: "#hero" },
    { label: "Explore", href: "#explore" },
    { label: "Compare", href: "#compare" },
    { label: "My Garage", href: "#garage" },
  ],

  // Section 4: Comparison Feature Highlights
  compareFeatures: [
    {
      id: "specs-that-matter",
      title: "Specs That Matter",
      description: "Direct engineering metrics—torque curves, kerb weight, and power-to-weight ratio—without manufacturer marketing noise.",
      icon: "Gauge"
    },
    {
      id: "price-and-variants",
      title: "Price & Variants",
      description: "Accurate ex-showroom and estimated on-road pricing across all trims and colorways in Indian Rupees.",
      icon: "BadgeIndianRupee"
    },
    {
      id: "clear-comparisons",
      title: "Clear Comparisons",
      description: "Visual differential matrices highlighting which motorcycle is lighter, torquier, or ergonomically suited for you.",
      icon: "Columns3"
    }
  ],

  // Section 5: Mock Garage Dashboard Data
  mockGarage: {
    user: {
      name: "Arjun Verma",
      handle: "@arjun_rides",
      garageCount: 2,
      wishlistCount: 1,
      totalDistanceKm: 18450
    },
    ownedBikes: [
      {
        id: "owned-1",
        brand: "Royal Enfield",
        model: "Himalayan 450",
        variant: "Kamet White (Tubeless)",
        regNumber: "KA 01 MR 4520",
        odometerKm: 6420,
        purchaseYear: 2024,
        status: "Healthy",
        statusColor: "emerald",
        image: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=600&q=80",
        lastService: "15 Oct 2025"
      },
      {
        id: "owned-2",
        brand: "KTM",
        model: "390 Duke",
        variant: "Electronic Orange",
        regNumber: "KA 05 EM 3900",
        odometerKm: 12030,
        purchaseYear: 2023,
        status: "Due Soon",
        statusColor: "amber",
        image: "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=600&q=80",
        lastService: "02 May 2025"
      }
    ],
    wishlistBike: {
      brand: "TVS",
      model: "Apache RR 310",
      variant: "BTO Dynamic Pack",
      targetPrice: "₹2,75,000",
      savingsProgress: 68,
      image: "https://images.unsplash.com/photo-1609630875171-b1321377ee65?auto=format&fit=crop&w=600&q=80"
    },
    serviceReminder: {
      bike: "KTM 390 Duke",
      serviceType: "Annual Periodic Service & Brake Fluid Flush",
      dueDate: "In 18 days (or at 13,000 km)",
      estimatedCost: "₹3,800",
      center: "KTM Indiranagar Service Hub"
    },
    expenseData: [
      { month: "Jun", fuel: 2400, maintenance: 450 },
      { month: "Jul", fuel: 3100, maintenance: 0 },
      { month: "Aug", fuel: 2800, maintenance: 1200 },
      { month: "Sep", fuel: 3400, maintenance: 0 },
      { month: "Oct", fuel: 4200, maintenance: 3800 },
      { month: "Nov", fuel: 2900, maintenance: 600 }
    ]
  }
};
