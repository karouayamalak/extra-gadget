import dotenv from "dotenv";
dotenv.config();
import mongoose from "mongoose";
import Category from "./models/Category.js";
import Product from "./models/Product.js";
import User from "./models/User.js";
import ShippingSetting from "./models/ShippingSetting.js";

const categories = [
  {
    name: "Smartphones",
    slug: "smartphones",
    icon: "📱",
    description: "Latest smartphones and mobile devices",
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400",
    productCount: 0,
  },
  {
    name: "Laptops",
    slug: "laptops",
    icon: "💻",
    description: "Powerful laptops for work and gaming",
    image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400",
    productCount: 0,
  },
  {
    name: "Headphones",
    slug: "headphones",
    icon: "🎧",
    description: "Premium audio headphones and earbuds",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400",
    productCount: 0,
  },
  {
    name: "Cameras",
    slug: "cameras",
    icon: "📷",
    description: "Digital cameras and photography gear",
    image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400",
    productCount: 0,
  },
  {
    name: "Smart Watches",
    slug: "smart-watches",
    icon: "⌚",
    description: "Smart watches and wearable technology",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400",
    productCount: 0,
  },
  {
    name: "Tablets",
    slug: "tablets",
    icon: "📲",
    description: "Tablets and e-readers",
    image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400",
    productCount: 0,
  },
  {
    name: "Gaming",
    slug: "gaming",
    icon: "🎮",
    description: "Gaming consoles, controllers and accessories",
    image: "https://images.unsplash.com/photo-1593118247619-e2d6f056869e?w=400",
    productCount: 0,
  },
  {
    name: "Accessories",
    slug: "accessories",
    icon: "⚡",
    description: "Cables, chargers and tech accessories",
    image: "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=400",
    productCount: 0,
  },
];

const wilayaData = [
  { code: "01", name: "Adrar", zone: "south" },
  { code: "02", name: "Chlef", zone: "north" },
  { code: "03", name: "Laghouat", zone: "south" },
  { code: "04", name: "Oum El Bouaghi", zone: "north" },
  { code: "05", name: "Batna", zone: "north" },
  { code: "06", name: "Béjaïa", zone: "local" },
  { code: "07", name: "Biskra", zone: "south" },
  { code: "08", name: "Béchar", zone: "south" },
  { code: "09", name: "Blida", zone: "near" },
  { code: "10", name: "Bouira", zone: "near" },
  { code: "11", name: "Tamanrasset", zone: "south" },
  { code: "12", name: "Tébessa", zone: "north" },
  { code: "13", name: "Tlemcen", zone: "north" },
  { code: "14", name: "Tiaret", zone: "north" },
  { code: "15", name: "Tizi Ouzou", zone: "near" },
  { code: "16", name: "Alger", zone: "near" },
  { code: "17", name: "Djelfa", zone: "north" },
  { code: "18", name: "Jijel", zone: "near" },
  { code: "19", name: "Sétif", zone: "near" },
  { code: "20", name: "Saïda", zone: "north" },
  { code: "21", name: "Skikda", zone: "north" },
  { code: "22", name: "Sidi Bel Abbès", zone: "north" },
  { code: "23", name: "Annaba", zone: "north" },
  { code: "24", name: "Guelma", zone: "north" },
  { code: "25", name: "Constantine", zone: "north" },
  { code: "26", name: "Médéa", zone: "near" },
  { code: "27", name: "Mostaganem", zone: "north" },
  { code: "28", name: "M'Sila", zone: "north" },
  { code: "29", name: "Mascara", zone: "north" },
  { code: "30", name: "Ouargla", zone: "south" },
  { code: "31", name: "Oran", zone: "north" },
  { code: "32", name: "El Bayadh", zone: "south" },
  { code: "33", name: "Illizi", zone: "south" },
  { code: "34", name: "Bordj Bou Arréridj", zone: "near" },
  { code: "35", name: "Boumerdès", zone: "near" },
  { code: "36", name: "El Tarf", zone: "north" },
  { code: "37", name: "Tindouf", zone: "south" },
  { code: "38", name: "Tissemsilt", zone: "north" },
  { code: "39", name: "El Oued", zone: "south" },
  { code: "40", name: "Khenchela", zone: "north" },
  { code: "41", name: "Souk Ahras", zone: "north" },
  { code: "42", name: "Tipaza", zone: "near" },
  { code: "43", name: "Mila", zone: "north" },
  { code: "44", name: "Aïn Defla", zone: "north" },
  { code: "45", name: "Naâma", zone: "south" },
  { code: "46", name: "Aïn Témouchent", zone: "north" },
  { code: "47", name: "Ghardaïa", zone: "south" },
  { code: "48", name: "Relizane", zone: "north" },
  { code: "49", name: "Timimoun", zone: "south" },
  { code: "50", name: "Bordj Badji Mokhtar", zone: "south" },
  { code: "51", name: "Ouled Djellal", zone: "south" },
  { code: "52", name: "Béni Abbès", zone: "south" },
  { code: "53", name: "In Salah", zone: "south" },
  { code: "54", name: "In Guezzam", zone: "south" },
  { code: "55", name: "Touggourt", zone: "south" },
  { code: "56", name: "Djanet", zone: "south" },
  { code: "57", name: "El M'Ghair", zone: "south" },
  { code: "58", name: "El Meniaa", zone: "south" },
];

const getShippingCostByZone = (zone) => {
  switch (zone) {
    case "local":
      return 300;
    case "near":
      return 500;
    case "north":
      return 700;
    case "south":
    default:
      return 1000;
  }
};

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/extragadget");
    console.log("🍃 Connected to MongoDB\n");

    await Promise.all([
      Category.deleteMany({}),
      Product.deleteMany({}),
      User.deleteMany({}),
      ShippingSetting.deleteMany({}),
    ]);
    console.log("🗑️  Cleared existing data");

    const createdCategories = await Category.insertMany(categories);
    console.log(`✅ ${createdCategories.length} categories inserted`);

    const catMap = Object.fromEntries(createdCategories.map((c) => [c.slug, c._id]));

    await User.create({
      name: "Admin",
      email: "admin@extragadget.com",
      password: "admin123",
      role: "admin",
    });
    console.log("✅ Admin user created: admin@extragadget.com / admin123");

    // Seed Shipping Settings (Wilayas)
    const seededWilayas = await ShippingSetting.insertMany(
      wilayaData.map((w) => ({
        wilayaCode: w.code,
        name: `${w.code} - ${w.name}`,
        shippingCost: getShippingCostByZone(w.zone),
      })),
    );
    console.log(`✅ ${seededWilayas.length} wilayas shipping settings inserted`);

    const products = [
      // ===== SMARTPHONES =====
      {
        name: "ProPhone X15 Ultra",
        slug: "prophone-x15-ultra",
        description:
          "The most advanced smartphone with a 200MP camera system, titanium frame, and 5000mAh battery.",
        price: 165000,
        originalPrice: 189000,
        images: [
          "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600",
          "https://images.unsplash.com/photo-1567581935884-3349723552ca?w=600",
        ],
        category: catMap["smartphones"],
        brand: "ProPhone",
        rating: 4.8,
        reviewCount: 2847,
        stock: 150,
        sku: "PP-X15-U-001",
        isFeatured: true,
        isOnSale: true,
        discount: 14,
        specs: [
          { key: "Display", value: '6.9" Dynamic AMOLED 120Hz' },
          { key: "Processor", value: "Snapdragon 8 Gen 4" },
          { key: "RAM", value: "12GB" },
          { key: "Storage", value: "256GB" },
          { key: "Battery", value: "5000mAh, 65W" },
          { key: "Camera", value: "200MP Triple" },
        ],
        tags: ["5G", "flagship", "camera"],
      },
      {
        name: "NexPhone 14 Pro",
        slug: "nexphone-14-pro",
        description:
          "Premium smartphone with Dynamic Island, A17 Pro chip, and USB-C connectivity.",
        price: 135000,
        originalPrice: 149000,
        images: ["https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600"],
        category: catMap["smartphones"],
        brand: "NexPhone",
        rating: 4.9,
        reviewCount: 5241,
        stock: 200,
        sku: "NP-14P-001",
        isFeatured: true,
        isOnSale: true,
        discount: 9,
        specs: [
          { key: "Display", value: '6.7" Super Retina XDR' },
          { key: "Chip", value: "A17 Pro" },
          { key: "RAM", value: "8GB" },
          { key: "Camera", value: "48MP Triple" },
        ],
        tags: ["premium", "pro", "5G"],
      },
      {
        name: "Galaxy Fold 6",
        slug: "galaxy-fold-6",
        description:
          "Next generation foldable smartphone with improved Flex hinge and larger cover screen.",
        price: 270000,
        images: ["https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=600"],
        category: catMap["smartphones"],
        brand: "Galaxy",
        rating: 4.7,
        reviewCount: 1203,
        stock: 50,
        sku: "GF-6-001",
        isFeatured: true,
        isOnSale: false,
        specs: [
          { key: "Main Display", value: '7.6" QXGA+ Dynamic AMOLED' },
          { key: "Processor", value: "Snapdragon 8 Gen 4" },
        ],
        tags: ["foldable", "5G", "flagship"],
      },
      // ===== LAPTOPS =====
      {
        name: "UltraBook Pro 16",
        slug: "ultrabook-pro-16",
        description:
          "A powerhouse laptop with M3 Max chip. Perfect for developers, designers, and content creators.",
        price: 340000,
        originalPrice: 380000,
        images: ["https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600"],
        category: catMap["laptops"],
        brand: "UltraBook",
        rating: 4.9,
        reviewCount: 3102,
        stock: 80,
        sku: "UB-P16-001",
        isFeatured: true,
        isOnSale: true,
        discount: 11,
        specs: [
          { key: "Chip", value: "M3 Max" },
          { key: "RAM", value: "36GB Unified" },
          { key: "Storage", value: "1TB SSD" },
          { key: "Battery", value: "22 hours" },
        ],
        tags: ["creative", "pro", "macOS"],
      },
      {
        name: "GameBeast RTX 4090",
        slug: "gamebeast-rtx-4090",
        description:
          "Ultimate gaming laptop with NVIDIA RTX 4090, 240Hz display, and advanced cooling.",
        price: 480000,
        originalPrice: 520000,
        images: ["https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=600"],
        category: catMap["laptops"],
        brand: "GameBeast",
        rating: 4.8,
        reviewCount: 892,
        stock: 30,
        sku: "GB-RTX4090-001",
        isFeatured: false,
        isOnSale: true,
        discount: 8,
        specs: [
          { key: "GPU", value: "NVIDIA RTX 4090 16GB" },
          { key: "CPU", value: "Intel Core i9-14900HX" },
          { key: "RAM", value: "32GB DDR5" },
        ],
        tags: ["gaming", "RTX", "high-performance"],
      },
      {
        name: "SlimBook Air 13",
        slug: "slimbook-air-13",
        description:
          "Incredibly thin laptop with all-day battery life. The perfect everyday companion.",
        price: 125000,
        originalPrice: 139000,
        images: ["https://images.unsplash.com/photo-1484788984921-03950022c9ef?w=600"],
        category: catMap["laptops"],
        brand: "SlimBook",
        rating: 4.6,
        reviewCount: 2341,
        stock: 120,
        sku: "SB-A13-001",
        isFeatured: false,
        isOnSale: true,
        discount: 10,
        specs: [
          { key: "Processor", value: "Intel Core Ultra 5" },
          { key: "RAM", value: "16GB" },
          { key: "Battery", value: "18 hours" },
        ],
        tags: ["ultrabook", "portable", "work"],
      },
      // ===== HEADPHONES =====
      {
        name: "SoundMax Elite ANC",
        slug: "soundmax-elite-anc",
        description:
          "Industry-leading ANC headphones with 30-hour battery and premium sound quality.",
        price: 35000,
        originalPrice: 42000,
        images: [
          "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600",
          "https://images.unsplash.com/photo-1484704849700-f032a568e944?w=600",
        ],
        category: catMap["headphones"],
        brand: "SoundMax",
        rating: 4.8,
        reviewCount: 4521,
        stock: 200,
        sku: "SM-ELITE-ANC-001",
        isFeatured: true,
        isOnSale: true,
        discount: 16,
        specs: [
          { key: "ANC", value: "Industry-leading LDNC" },
          { key: "Battery", value: "30 hours ANC on" },
          { key: "Connectivity", value: "Bluetooth 5.3" },
        ],
        tags: ["ANC", "wireless", "premium"],
      },
      {
        name: "BassRider Pro TWS",
        slug: "bassrider-pro-tws",
        description:
          "True wireless earbuds with deep bass, 8-hour playtime, and IPX5 water resistance.",
        price: 8500,
        originalPrice: 12000,
        images: ["https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600"],
        category: catMap["headphones"],
        brand: "BassRider",
        rating: 4.5,
        reviewCount: 6782,
        stock: 500,
        sku: "BR-PRO-TWS-001",
        isFeatured: true,
        isOnSale: true,
        discount: 25,
        specs: [
          { key: "Playtime", value: "8h + 24h (case)" },
          { key: "Water Resistance", value: "IPX5" },
        ],
        tags: ["TWS", "earbuds", "sport"],
      },
      // ===== CAMERAS =====
      {
        name: "PixelPro A7 Mark V",
        slug: "pixelpro-a7-mark-v",
        description: "Full-frame mirrorless camera with 61MP resolution, 10fps, and 4K120 video.",
        price: 420000,
        originalPrice: 460000,
        images: ["https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600"],
        category: catMap["cameras"],
        brand: "PixelPro",
        rating: 4.9,
        reviewCount: 1876,
        stock: 40,
        sku: "PP-A7V-001",
        isFeatured: true,
        isOnSale: true,
        discount: 8,
        specs: [
          { key: "Sensor", value: "61MP BSI Full-Frame" },
          { key: "Video", value: "4K 120fps, 8K 30fps" },
          { key: "Stabilization", value: "8-stop IBIS" },
        ],
        tags: ["mirrorless", "full-frame", "professional"],
      },
      // ===== SMART WATCHES =====
      {
        name: "ChronoFit Ultra 2",
        slug: "chronofit-ultra-2",
        description:
          "Advanced smartwatch with dual-frequency GPS, 60-hour battery, and comprehensive health monitoring.",
        price: 65000,
        originalPrice: 75000,
        images: ["https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600"],
        category: catMap["smart-watches"],
        brand: "ChronoFit",
        rating: 4.7,
        reviewCount: 2341,
        stock: 150,
        sku: "CF-ULTRA2-001",
        isFeatured: true,
        isOnSale: true,
        discount: 11,
        specs: [
          { key: "Battery", value: "60 hours GPS" },
          { key: "Water Resistance", value: "100m" },
          { key: "Sensors", value: "ECG, SpO2, HRV" },
        ],
        tags: ["GPS", "fitness", "outdoor"],
      },
      {
        name: "SmartBand Series 9",
        slug: "smartband-series-9",
        description: "Advanced smartwatch with S9 chip, crash detection, and 18-hour battery.",
        price: 48000,
        images: ["https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?w=600"],
        category: catMap["smart-watches"],
        brand: "SmartBand",
        rating: 4.8,
        reviewCount: 8921,
        stock: 300,
        sku: "SB-S9-001",
        isFeatured: true,
        isOnSale: false,
        specs: [
          { key: "Chip", value: "S9 SiP" },
          { key: "Battery", value: "18 hours" },
          { key: "Features", value: "ECG, Crash Detection" },
        ],
        tags: ["health", "fitness", "premium"],
      },
      // ===== TABLETS =====
      {
        name: "ProPad Ultra M4",
        slug: "propad-ultra-m4",
        description: "Thinnest device ever with M4 chip and tandem OLED display.",
        price: 185000,
        originalPrice: 199000,
        images: ["https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600"],
        category: catMap["tablets"],
        brand: "ProPad",
        rating: 4.8,
        reviewCount: 3241,
        stock: 80,
        sku: "PP-ULTRA-M4-001",
        isFeatured: true,
        isOnSale: true,
        discount: 7,
        specs: [
          { key: "Display", value: '13" Ultra Retina Tandem OLED' },
          { key: "Chip", value: "M4" },
          { key: "Battery", value: "10 hours" },
        ],
        tags: ["OLED", "pro", "creative"],
      },
      // ===== GAMING =====
      {
        name: "GameStation 5 Pro",
        slug: "gamestation-5-pro",
        description: "Next-gen console with 8K gaming, ultra-fast SSD, and backward compatibility.",
        price: 98000,
        images: ["https://images.unsplash.com/photo-1593118247619-e2d6f056869e?w=600"],
        category: catMap["gaming"],
        brand: "GameStation",
        rating: 4.9,
        reviewCount: 12451,
        stock: 25,
        sku: "GS-5P-001",
        isFeatured: true,
        isOnSale: false,
        specs: [
          { key: "GPU", value: "AMD RDNA 4" },
          { key: "RAM", value: "24GB GDDR7" },
          { key: "Storage", value: "2TB NVMe SSD" },
          { key: "Resolution", value: "Up to 8K" },
        ],
        tags: ["console", "8K", "next-gen"],
      },
      {
        name: "NexDeck Portable",
        slug: "nexdeck-portable",
        description:
          "Powerful handheld gaming PC with OLED display. Play your full PC library anywhere.",
        price: 75000,
        originalPrice: 85000,
        images: ["https://images.unsplash.com/photo-1612287230202-1ff1d85d1bdf?w=600"],
        category: catMap["gaming"],
        brand: "NexDeck",
        rating: 4.7,
        reviewCount: 4521,
        stock: 60,
        sku: "ND-PORT-001",
        isFeatured: false,
        isOnSale: true,
        discount: 15,
        specs: [
          { key: "Display", value: '7" OLED 90Hz HDR' },
          { key: "Battery", value: "Up to 8 hours" },
        ],
        tags: ["handheld", "portable", "PC gaming"],
      },
      // ===== ACCESSORIES =====
      {
        name: "MagCharge 3-in-1",
        slug: "magcharge-3-in-1",
        description: "Magnetic wireless charging station for phone, smartwatch, and earbuds.",
        price: 8500,
        originalPrice: 11500,
        images: ["https://images.unsplash.com/photo-1583394838336-acd977736f90?w=600"],
        category: catMap["accessories"],
        brand: "MagCharge",
        rating: 4.6,
        reviewCount: 3892,
        stock: 400,
        sku: "MC-3IN1-001",
        isFeatured: true,
        isOnSale: true,
        discount: 25,
        specs: [
          { key: "Phone Charging", value: "15W MagSafe" },
          { key: "Input", value: "USB-C 30W" },
        ],
        tags: ["charging", "wireless", "magsafe"],
      },
    ];

    const createdProducts = await Product.insertMany(products);
    console.log(`✅ ${createdProducts.length} products inserted`);

    for (const cat of createdCategories) {
      const count = createdProducts.filter(
        (p) => p.category.toString() === cat._id.toString(),
      ).length;
      await Category.findByIdAndUpdate(cat._id, { productCount: count });
    }
    console.log("✅ Category product counts updated");

    console.log("\n🎉 Database seeded successfully!");
    console.log("👤 Admin: admin@extragadget.com / admin123\n");
    process.exit(0);
  } catch (error) {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  }
}
seed();
