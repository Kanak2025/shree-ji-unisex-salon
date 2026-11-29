var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// server.ts
import "dotenv/config";
import crypto from "crypto";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { and as and2, asc as asc2, desc as desc2, eq as eq2, inArray as inArray2 } from "drizzle-orm";

// src/db/index.ts
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

// src/db/schema.ts
var schema_exports = {};
__export(schema_exports, {
  appointmentServices: () => appointmentServices,
  appointmentServicesRelations: () => appointmentServicesRelations,
  appointments: () => appointments,
  appointmentsRelations: () => appointmentsRelations,
  blockedSlots: () => blockedSlots,
  galleryItems: () => galleryItems,
  inquiries: () => inquiries,
  offers: () => offers,
  salonSettings: () => salonSettings,
  services: () => services,
  staff: () => staff,
  testimonials: () => testimonials,
  users: () => users
});
import { relations } from "drizzle-orm";
import {
  boolean,
  doublePrecision,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp
} from "drizzle-orm/pg-core";
var users = pgTable("users", {
  id: serial("id").primaryKey(),
  uid: text("uid").notNull().unique(),
  email: text("email").notNull(),
  name: text("name").default("").notNull(),
  role: text("role").default("customer").notNull(),
  // 'admin' | 'customer'
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var salonSettings = pgTable("salon_settings", {
  id: serial("id").primaryKey(),
  salonName: text("salon_name").default("Shree ji Unisex Salon").notNull(),
  tagline: text("tagline").default("Experience Luxury. Embrace Your Style.").notNull(),
  addressLine: text("address_line").default("Indore, Madhya Pradesh (Configure street address in Admin Settings)").notNull(),
  city: text("city").default("Indore").notNull(),
  state: text("state").default("Madhya Pradesh").notNull(),
  pincode: text("pincode").default("").notNull(),
  latitude: doublePrecision("latitude").default(22.7196).notNull(),
  longitude: doublePrecision("longitude").default(75.8577).notNull(),
  phone: text("phone").default("").notNull(),
  whatsappNumber: text("whatsapp_number").default("").notNull(),
  email: text("email").default("").notNull(),
  instagramUrl: text("instagram_url").default("").notNull(),
  facebookUrl: text("facebook_url").default("").notNull(),
  openingTime: text("opening_time").default("10:00").notNull(),
  // HH:MM IST
  closingTime: text("closing_time").default("21:00").notNull(),
  // HH:MM IST
  weeklyHolidays: jsonb("weekly_holidays").$type().default([]).notNull(),
  // 0=Sun..6=Sat
  bufferMinutes: integer("buffer_minutes").default(15).notNull(),
  slotIntervalMinutes: integer("slot_interval_minutes").default(30).notNull(),
  allowStylistSelection: boolean("allow_stylist_selection").default(true).notNull(),
  advancePaymentPercent: integer("advance_payment_percent").default(25).notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
});
var services = pgTable("services", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  // Hair | Makeup | Skin & Spa | Nails | Grooming
  shortDescription: text("short_description").notNull(),
  fullDescription: text("full_description").notNull(),
  startingPrice: integer("starting_price"),
  // Nullable: null displays "On Consultation / Admin Configurable"
  durationMinutes: integer("duration_minutes").default(45).notNull(),
  imageUrl: text("image_url").notNull(),
  highlights: jsonb("highlights").$type().default([]).notNull(),
  isFeatured: boolean("is_featured").default(false).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
});
var staff = pgTable("staff", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  roleTitle: text("role_title").notNull(),
  specialization: text("specialization").notNull(),
  bio: text("bio").default("").notNull(),
  photoUrl: text("photo_url").default("").notNull(),
  workingDays: jsonb("working_days").$type().default([1, 2, 3, 4, 5, 6]).notNull(),
  startTime: text("start_time").default("10:00").notNull(),
  endTime: text("end_time").default("20:30").notNull(),
  isAvailable: boolean("is_available").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var offers = pgTable("offers", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  offerType: text("offer_type").notNull(),
  // Seasonal | Festival | Bridal | Combo | First-Time
  description: text("description").notNull(),
  discountLabel: text("discount_label").notNull(),
  promoCode: text("promo_code").default("").notNull(),
  validUntil: text("valid_until").default("").notNull(),
  imageUrl: text("image_url").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var appointments = pgTable("appointments", {
  id: serial("id").primaryKey(),
  bookingCode: text("booking_code").notNull().unique(),
  customerName: text("customer_name").notNull(),
  customerPhone: text("customer_phone").notNull(),
  customerEmail: text("customer_email").default("").notNull(),
  notes: text("notes").default("").notNull(),
  appointmentDate: text("appointment_date").notNull(),
  // YYYY-MM-DD (IST)
  startTime: text("start_time").notNull(),
  // HH:MM (24h IST)
  endTime: text("end_time").notNull(),
  // HH:MM (24h IST)
  totalDurationMinutes: integer("total_duration_minutes").notNull(),
  estimatedTotal: integer("estimated_total").default(0).notNull(),
  staffId: integer("staff_id").references(() => staff.id, { onDelete: "set null" }),
  offerId: integer("offer_id").references(() => offers.id, { onDelete: "set null" }),
  status: text("status").default("Pending").notNull(),
  // Pending | Confirmed | Completed | Cancelled | No-show
  paymentMethod: text("payment_method").default("Pay at Salon").notNull(),
  paymentStatus: text("payment_status").default("Unpaid").notNull(),
  // Unpaid | Advance Paid | Paid
  amountPaid: integer("amount_paid").default(0).notNull(),
  razorpayOrderId: text("razorpay_order_id").default("").notNull(),
  razorpayPaymentId: text("razorpay_payment_id").default("").notNull(),
  cancellationReason: text("cancellation_reason").default("").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
});
var appointmentServices = pgTable("appointment_services", {
  id: serial("id").primaryKey(),
  appointmentId: integer("appointment_id").references(() => appointments.id, { onDelete: "cascade" }).notNull(),
  serviceId: integer("service_id").references(() => services.id, { onDelete: "set null" }),
  serviceName: text("service_name").notNull(),
  priceSnapshot: integer("price_snapshot").default(0).notNull(),
  durationSnapshot: integer("duration_snapshot").default(45).notNull()
});
var blockedSlots = pgTable("blocked_slots", {
  id: serial("id").primaryKey(),
  blockDate: text("block_date").notNull(),
  // YYYY-MM-DD
  isFullDay: boolean("is_full_day").default(false).notNull(),
  startTime: text("start_time"),
  // HH:MM
  endTime: text("end_time"),
  // HH:MM
  staffId: integer("staff_id").references(() => staff.id, { onDelete: "cascade" }),
  reason: text("reason").default("").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var galleryItems = pgTable("gallery_items", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  category: text("category").notNull(),
  // Salon Interior | Hair Transformations | Makeup Looks | Hairstyling | Beauty Treatments | Before & After
  caption: text("caption").default("").notNull(),
  imageUrl: text("image_url").notNull(),
  beforeImageUrl: text("before_image_url"),
  isBeforeAfter: boolean("is_before_after").default(false).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var testimonials = pgTable("testimonials", {
  id: serial("id").primaryKey(),
  customerName: text("customer_name").notNull(),
  serviceTaken: text("service_taken").default("").notNull(),
  rating: integer("rating").default(5).notNull(),
  review: text("review").notNull(),
  photoUrl: text("photo_url").default("").notNull(),
  isPublished: boolean("is_published").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var inquiries = pgTable("inquiries", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  email: text("email").default("").notNull(),
  subject: text("subject").default("General Inquiry").notNull(),
  message: text("message").notNull(),
  status: text("status").default("New").notNull(),
  // New | Replied | Closed
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var appointmentsRelations = relations(appointments, ({ one, many }) => ({
  staff: one(staff, {
    fields: [appointments.staffId],
    references: [staff.id]
  }),
  offer: one(offers, {
    fields: [appointments.offerId],
    references: [offers.id]
  }),
  items: many(appointmentServices)
}));
var appointmentServicesRelations = relations(appointmentServices, ({ one }) => ({
  appointment: one(appointments, {
    fields: [appointmentServices.appointmentId],
    references: [appointments.id]
  }),
  service: one(services, {
    fields: [appointmentServices.serviceId],
    references: [services.id]
  })
}));

// src/db/index.ts
function isDatabaseConfigured() {
  return Boolean(
    process.env.DATABASE_URL?.trim() || process.env.POSTGRES_URL?.trim() || process.env.POSTGRES_PRISMA_URL?.trim() || process.env.SQL_HOST?.trim() && process.env.SQL_DB_NAME?.trim()
  );
}
function getPoolConfig() {
  const connectionString = process.env.DATABASE_URL?.trim() || process.env.POSTGRES_URL?.trim() || process.env.POSTGRES_PRISMA_URL?.trim();
  if (connectionString) {
    const isLocal = connectionString.includes("localhost") || connectionString.includes("127.0.0.1") || connectionString.includes("sslmode=disable");
    return {
      connectionString,
      ...isLocal ? {} : { ssl: { rejectUnauthorized: false } },
      max: 5,
      connectionTimeoutMillis: 8e3
    };
  }
  return {
    host: process.env.SQL_HOST || "127.0.0.1",
    user: process.env.SQL_USER,
    password: process.env.SQL_PASSWORD,
    database: process.env.SQL_DB_NAME,
    max: 5,
    connectionTimeoutMillis: 8e3
  };
}
var createPool = () => {
  if (!global._postgresPool) {
    global._postgresPool = new Pool(getPoolConfig());
    global._postgresPool.on("error", (err) => {
      console.error("Unexpected error on idle SQL pool client:", err);
    });
  }
  return global._postgresPool;
};
var pool = createPool();
var db = drizzle(pool, { schema: schema_exports });

// src/db/queries.ts
import { and, asc, desc, eq, inArray } from "drizzle-orm";

// src/db/seed.ts
var IMAGES = {
  hero: "/src/assets/images/hero_black_gold_enhanced_1795792937398.jpg",
  lounge: "/src/assets/images/salon_reception_desk_1795798282584.jpg",
  haircut: "/src/assets/images/service_hair_styling_1795784938906.jpg",
  hairSpa: "/src/assets/images/service_hair_spa_enhanced_1795792936354.jpg",
  hairColour: "/src/assets/images/service_hair_colour_1795791017294.jpg",
  hairSmoothening: "/src/assets/images/service_hair_smoothening_1795791016648.jpg",
  hairKeratin: "/src/assets/images/service_hair_keratin_1795791017286.jpg",
  hairRebonding: "/src/assets/images/service_hair_rebonding_enhanced_1795792940143.jpg",
  bridal: "/src/assets/images/service_bridal_makeup_1795784939104.jpg",
  partyMakeup: "/src/assets/images/service_party_makeup_1795791018085.jpg",
  proMakeup: "/src/assets/images/service_pro_makeup_enhanced_1795792938621.jpg",
  facial: "/src/assets/images/service_skincare_facial_enhanced_1795792937211.jpg",
  cleanup: "/src/assets/images/service_skin_cleanup_1795791035433.jpg",
  nails: "/src/assets/images/service_manicure_nails_1795784939882.jpg",
  nailArt: "/src/assets/images/service_nail_art_1795791035855.jpg",
  waxing: "/src/assets/images/service_waxing_enhanced_1795792941721.jpg",
  threading: "/src/assets/images/service_threading_1795791043224.jpg",
  grooming: "/src/assets/images/service_mens_grooming_enhanced_1795792939127.jpg"
};
var seedPromise = null;
async function ensureSchema() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      uid TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL,
      name TEXT NOT NULL DEFAULT '',
      role TEXT NOT NULL DEFAULT 'customer',
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS salon_settings (
      id SERIAL PRIMARY KEY,
      salon_name TEXT NOT NULL DEFAULT 'Shree ji Unisex Salon',
      tagline TEXT NOT NULL DEFAULT 'Experience Luxury. Embrace Your Style.',
      address_line TEXT NOT NULL DEFAULT 'Indore, Madhya Pradesh, India',
      city TEXT NOT NULL DEFAULT 'Indore',
      state TEXT NOT NULL DEFAULT 'Madhya Pradesh',
      pincode TEXT NOT NULL DEFAULT '',
      latitude DOUBLE PRECISION NOT NULL DEFAULT 22.7196,
      longitude DOUBLE PRECISION NOT NULL DEFAULT 75.8577,
      phone TEXT NOT NULL DEFAULT '',
      whatsapp_number TEXT NOT NULL DEFAULT '6263622745',
      email TEXT NOT NULL DEFAULT '',
      instagram_url TEXT NOT NULL DEFAULT '',
      facebook_url TEXT NOT NULL DEFAULT '',
      opening_time TEXT NOT NULL DEFAULT '10:00',
      closing_time TEXT NOT NULL DEFAULT '21:00',
      weekly_holidays JSONB NOT NULL DEFAULT '[]'::jsonb,
      buffer_minutes INTEGER NOT NULL DEFAULT 15,
      slot_interval_minutes INTEGER NOT NULL DEFAULT 30,
      allow_stylist_selection BOOLEAN NOT NULL DEFAULT TRUE,
      advance_payment_percent INTEGER NOT NULL DEFAULT 25,
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS services (
      id SERIAL PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      short_description TEXT NOT NULL,
      full_description TEXT NOT NULL,
      starting_price INTEGER,
      duration_minutes INTEGER NOT NULL DEFAULT 45,
      image_url TEXT NOT NULL,
      highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
      is_featured BOOLEAN NOT NULL DEFAULT FALSE,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS staff (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      role_title TEXT NOT NULL,
      specialization TEXT NOT NULL,
      bio TEXT NOT NULL DEFAULT '',
      photo_url TEXT NOT NULL DEFAULT '',
      working_days JSONB NOT NULL DEFAULT '[1,2,3,4,5,6]'::jsonb,
      start_time TEXT NOT NULL DEFAULT '10:00',
      end_time TEXT NOT NULL DEFAULT '20:30',
      is_available BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS offers (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      offer_type TEXT NOT NULL,
      description TEXT NOT NULL,
      discount_label TEXT NOT NULL,
      promo_code TEXT NOT NULL DEFAULT '',
      valid_until TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS appointments (
      id SERIAL PRIMARY KEY,
      booking_code TEXT NOT NULL UNIQUE,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      customer_email TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      appointment_date TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      total_duration_minutes INTEGER NOT NULL,
      estimated_total INTEGER NOT NULL DEFAULT 0,
      staff_id INTEGER REFERENCES staff(id) ON DELETE SET NULL,
      offer_id INTEGER REFERENCES offers(id) ON DELETE SET NULL,
      status TEXT NOT NULL DEFAULT 'Pending',
      payment_method TEXT NOT NULL DEFAULT 'Pay at Salon',
      payment_status TEXT NOT NULL DEFAULT 'Unpaid',
      amount_paid INTEGER NOT NULL DEFAULT 0,
      razorpay_order_id TEXT NOT NULL DEFAULT '',
      razorpay_payment_id TEXT NOT NULL DEFAULT '',
      cancellation_reason TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS appointment_services (
      id SERIAL PRIMARY KEY,
      appointment_id INTEGER NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
      service_id INTEGER REFERENCES services(id) ON DELETE SET NULL,
      service_name TEXT NOT NULL,
      price_snapshot INTEGER NOT NULL DEFAULT 0,
      duration_snapshot INTEGER NOT NULL DEFAULT 45
    );
    CREATE TABLE IF NOT EXISTS blocked_slots (
      id SERIAL PRIMARY KEY,
      block_date TEXT NOT NULL,
      is_full_day BOOLEAN NOT NULL DEFAULT FALSE,
      start_time TEXT,
      end_time TEXT,
      staff_id INTEGER REFERENCES staff(id) ON DELETE CASCADE,
      reason TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS gallery_items (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      caption TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL,
      before_image_url TEXT,
      is_before_after BOOLEAN NOT NULL DEFAULT FALSE,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS testimonials (
      id SERIAL PRIMARY KEY,
      customer_name TEXT NOT NULL,
      service_taken TEXT NOT NULL DEFAULT '',
      rating INTEGER NOT NULL DEFAULT 5,
      review TEXT NOT NULL,
      photo_url TEXT NOT NULL DEFAULT '',
      is_published BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS inquiries (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL DEFAULT '',
      subject TEXT NOT NULL DEFAULT 'General Inquiry',
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'New',
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `);
}
async function runSeed() {
  let existingSettings = [];
  try {
    existingSettings = await db.select({ id: salonSettings.id }).from(salonSettings).limit(1);
  } catch (err) {
    const pgCode = err?.code ?? err?.cause?.code;
    if (pgCode === "42P01") {
      await ensureSchema();
      existingSettings = await db.select({ id: salonSettings.id }).from(salonSettings).limit(1);
    } else {
      throw err;
    }
  }
  if (existingSettings.length === 0) {
    await db.insert(salonSettings).values({
      salonName: "Shree ji Unisex Salon",
      tagline: "Experience Luxury. Embrace Your Style.",
      addressLine: "Indore, Madhya Pradesh, India",
      city: "Indore",
      state: "Madhya Pradesh",
      pincode: "",
      latitude: 22.7196,
      longitude: 75.8577,
      phone: "",
      whatsappNumber: "6263622745",
      email: "",
      instagramUrl: "",
      facebookUrl: "",
      openingTime: "10:00",
      closingTime: "21:00",
      weeklyHolidays: [],
      bufferMinutes: 15,
      slotIntervalMinutes: 30,
      allowStylistSelection: true,
      advancePaymentPercent: 25
    });
  }
  const existingServices = await db.select({ id: services.id }).from(services).limit(1);
  if (existingServices.length === 0) {
    const initialServices = [
      {
        slug: "haircut-and-styling",
        name: "Haircut & Styling",
        category: "Hair",
        shortDescription: "Precision tailored cuts, textured layers, and signature blowouts sculpted for your face structure.",
        fullDescription: "Begins with a thorough hair texture and lifestyle consultation, followed by a clarifying wash, precision scissor or razor sculpting, and an editorial blowout finish.",
        startingPrice: null,
        durationMinutes: 45,
        imageUrl: IMAGES.haircut,
        highlights: ["Face-shape diagnostic consultation", "Clarifying scalp cleanse & conditioning", "Signature heat-protected blowout finish"],
        isFeatured: true,
        sortOrder: 1
      },
      {
        slug: "hair-spa",
        name: "Hair Spa",
        category: "Hair",
        shortDescription: "Deep botanical nourishment, steam therapy, and acupressure scalp massage to restore vitality.",
        fullDescription: "A restorative hair and scalp ritual combining concentrated botanical ampoules, warm micro-mist steam hydration, and relaxing cranial massage.",
        startingPrice: null,
        durationMinutes: 60,
        imageUrl: IMAGES.hairSpa,
        highlights: ["Micro-mist steam cuticle infusion", "Botanical protein & lipid mask", "15-minute cranial pressure massage"],
        isFeatured: true,
        sortOrder: 2
      },
      {
        slug: "hair-colour",
        name: "Hair Colour",
        category: "Hair",
        shortDescription: "Global colour, dimensional balayage, and ammonia-conscious gloss toning by colour specialists.",
        fullDescription: "Customized shade formulation tailored to skin undertone using bond-protecting colour systems for radiant, fade-resistant dimension.",
        startingPrice: null,
        durationMinutes: 120,
        imageUrl: IMAGES.hairColour,
        highlights: ["Skin-undertone shade mapping", "Bond-protecting colour additive", "Post-colour pH seal & gloss"],
        isFeatured: false,
        sortOrder: 3
      },
      {
        slug: "hair-smoothening",
        name: "Hair Smoothening",
        category: "Hair",
        shortDescription: "Silky, frizz-free softness that preserves natural movement and fluid manageability.",
        fullDescription: "Controlled texture refinement that calms frizz and flyaways while retaining soft, natural bounce and shine.",
        startingPrice: null,
        durationMinutes: 150,
        imageUrl: IMAGES.hairSmoothening,
        highlights: ["Porosity & strand elasticity test", "Thermal-controlled smoothing seal", "Aftercare maintenance guidance"],
        isFeatured: false,
        sortOrder: 4
      },
      {
        slug: "hair-keratin-treatment",
        name: "Hair Keratin Treatment",
        category: "Hair",
        shortDescription: "Intensive keratin protein infusion for mirror-like lustre, strength, and humidity protection.",
        fullDescription: "Replenishes depleted structural keratin across the hair shaft, sealing the cuticle for effortless styling and long-lasting smoothness.",
        startingPrice: null,
        durationMinutes: 150,
        imageUrl: IMAGES.hairKeratin,
        highlights: ["Formaldehyde-conscious protein complex", "Deep cuticle sealing finish", "Humidity & frizz defense"],
        isFeatured: true,
        sortOrder: 5
      },
      {
        slug: "hair-rebonding",
        name: "Hair Rebonding",
        category: "Hair",
        shortDescription: "Sleek, pin-straight structural transformation with protective lipid conditioning.",
        fullDescription: "Precision bond restructuring designed for guests seeking ultra-sleek, uniform straightness with protective thermal care.",
        startingPrice: null,
        durationMinutes: 180,
        imageUrl: IMAGES.hairRebonding,
        highlights: ["Detailed strand strength assessment", "Multi-stage neutralizing & conditioning", "Sleek precision flat-iron finish"],
        isFeatured: false,
        sortOrder: 6
      },
      {
        slug: "bridal-makeup",
        name: "Bridal Makeup",
        category: "Makeup",
        shortDescription: "Bespoke HD and airbrush bridal artistry with hairstyling, saree or dupatta draping, and skin prep.",
        fullDescription: "Designed for radiant longevity across ceremonies and photography. Includes luxury skin hydration prep, custom HD/airbrush complexion work, eye artistry, and traditional draping.",
        startingPrice: null,
        durationMinutes: 180,
        imageUrl: IMAGES.bridal,
        highlights: ["Pre-bridal skin prep & primer ritual", "HD or Airbrush long-wear finish", "Hairstyling, floral setting & draping"],
        isFeatured: true,
        sortOrder: 7
      },
      {
        slug: "party-makeup",
        name: "Party Makeup",
        category: "Makeup",
        shortDescription: "Luminous evening, sangeet, and celebration looks crafted for effortless poise.",
        fullDescription: "Tailored glam ranging from soft dewy elegance to sculpted evening glamour, paired with styled waves or updo.",
        startingPrice: null,
        durationMinutes: 90,
        imageUrl: IMAGES.partyMakeup,
        highlights: ["Custom complexion & undertone match", "Lash & eye contour artistry", "Complementary hairstyling finish"],
        isFeatured: false,
        sortOrder: 8
      },
      {
        slug: "professional-makeup",
        name: "Professional Makeup",
        category: "Makeup",
        shortDescription: "Editorial, corporate, and portfolio makeup engineered for studio lighting and camera clarity.",
        fullDescription: "High-definition, crease-resistant makeup tailored for shoots, stage appearances, and executive portraits.",
        startingPrice: null,
        durationMinutes: 90,
        imageUrl: IMAGES.proMakeup,
        highlights: ["Camera-calibrated matte or satin finish", "Sweat & flash-tested setting", "Precision brow & lip definition"],
        isFeatured: false,
        sortOrder: 9
      },
      {
        slug: "facial-and-skin-care",
        name: "Facial & Skin Care",
        category: "Skin & Spa",
        shortDescription: "Clinical-grade botanical facials, lymphatic drainage, and radiance therapy in tranquil suites.",
        fullDescription: "Customized multi-step skin therapy targeting hydration, barrier repair, brightening, or pore refinement in our private facial sanctuary.",
        startingPrice: null,
        durationMinutes: 75,
        imageUrl: IMAGES.facial,
        highlights: ["Skin barrier analysis", "Ultrasonic / botanical exfoliation", "Rose quartz lymphatic drainage massage"],
        isFeatured: true,
        sortOrder: 10
      },
      {
        slug: "cleanup",
        name: "Cleanup",
        category: "Skin & Spa",
        shortDescription: "Deep pore cleansing, gentle steam extraction, and soothing mask for an instant refresh.",
        fullDescription: "An essential maintenance ritual to clear congestion, calm surface dullness, and restore balanced hydration.",
        startingPrice: null,
        durationMinutes: 45,
        imageUrl: IMAGES.cleanup,
        highlights: ["Enzyme or gentle botanical polish", "Hygienic steam & pore refinement", "Calming hydrating mask"],
        isFeatured: false,
        sortOrder: 11
      },
      {
        slug: "manicure-and-pedicure",
        name: "Manicure & Pedicure",
        category: "Nails",
        shortDescription: "Warm soak, cuticle refinement, mineral scrub, massage, and impeccable polish finish.",
        fullDescription: "Complete hand and foot restoration using sanitized steel instruments, nourishing shea infusions, and glossy or natural buff finishes.",
        startingPrice: null,
        durationMinutes: 60,
        imageUrl: IMAGES.nails,
        highlights: ["Autoclave-sanitized instruments", "Mineral exfoliation & warm towel wrap", "Relaxing reflexology massage"],
        isFeatured: false,
        sortOrder: 12
      },
      {
        slug: "nail-art",
        name: "Nail Art",
        category: "Nails",
        shortDescription: "Bespoke gel extensions, French minimalism, chrome glazes, and bridal nail artistry.",
        fullDescription: "Precision nail sculpting and long-wear gel artistry designed to complement everyday elegance or wedding ensembles.",
        startingPrice: null,
        durationMinutes: 75,
        imageUrl: IMAGES.nailArt,
        highlights: ["Gel, soft-gel & acrylic sculpting", "Minimalist or bridal custom art", "High-gloss UV-cured topcoat"],
        isFeatured: true,
        sortOrder: 13
      },
      {
        slug: "waxing",
        name: "Waxing",
        category: "Skin & Spa",
        shortDescription: "Gentle Rica & botanical peel-off waxing with strict single-use hygiene protocols.",
        fullDescription: "Comfortable, low-temperature hair removal formulated for sensitive skin, finished with cooling botanical post-care.",
        startingPrice: null,
        durationMinutes: 45,
        imageUrl: IMAGES.waxing,
        highlights: ["Single-use applicators & cartridges", "Liposoluble & sensitive-skin formulas", "Soothing aloe-chamomile finish"],
        isFeatured: false,
        sortOrder: 14
      },
      {
        slug: "threading",
        name: "Threading",
        category: "Skin & Spa",
        shortDescription: "Symmetrical brow architecture and gentle facial threading for clean, natural definition.",
        fullDescription: "Expert brow shaping calibrated to eye proportions using ultra-fine organic cotton thread.",
        startingPrice: null,
        durationMinutes: 20,
        imageUrl: IMAGES.threading,
        highlights: ["Proportion-mapped brow shaping", "Gentle tension technique", "Cooling rosewater finish"],
        isFeatured: false,
        sortOrder: 15
      },
      {
        slug: "grooming-services",
        name: "Grooming Services",
        category: "Grooming",
        shortDescription: "Executive haircuts, beard sculpting, hot-towel shaves, and revitalizing grooming rituals.",
        fullDescription: "Dedicated men\u2019s grooming combining sharp tailoring, precision beard architecture, hot aromatic towel therapy, and scalp care.",
        startingPrice: null,
        durationMinutes: 45,
        imageUrl: IMAGES.grooming,
        highlights: ["Tailored clipper & scissor cut", "Hot-towel beard sculpting & shave", "Charcoal or hydrating express facial"],
        isFeatured: true,
        sortOrder: 16
      }
    ];
    await db.insert(services).values(initialServices);
  }
  const existingStaff = await db.select({ id: staff.id }).from(staff).limit(1);
  if (existingStaff.length === 0) {
    await db.insert(staff).values([
      {
        name: "Senior Hair Director",
        roleTitle: "Creative Hair & Colour Specialist",
        specialization: "Haircut & Styling, Balayage, Keratin & Rebonding",
        bio: "Specializing in precision hair architecture, dimensional colour, and restorative keratin rituals.",
        photoUrl: IMAGES.haircut,
        workingDays: [1, 2, 3, 4, 5, 6, 0],
        startTime: "10:00",
        endTime: "20:30",
        isAvailable: true
      },
      {
        name: "Lead Bridal & Makeup Artist",
        roleTitle: "Bridal & Editorial Artistry",
        specialization: "Bridal Makeup, Party Makeup, Saree Draping",
        bio: "Curating luminous, camera-ready bridal and occasion looks tailored for Indian skin tones and ceremonies.",
        photoUrl: IMAGES.bridal,
        workingDays: [1, 2, 3, 4, 5, 6, 0],
        startTime: "10:00",
        endTime: "20:30",
        isAvailable: true
      },
      {
        name: "Skin, Nails & Grooming Specialist",
        roleTitle: "Aesthetics & Grooming Lead",
        specialization: "Facial & Skin Care, Nail Art, Grooming Services",
        bio: "Focused on hygienic skin therapy, minimalist nail sculpting, and refined executive grooming rituals.",
        photoUrl: IMAGES.grooming,
        workingDays: [1, 2, 3, 4, 5, 6, 0],
        startTime: "10:00",
        endTime: "20:30",
        isAvailable: true
      }
    ]);
  }
  const existingGallery = await db.select({ id: galleryItems.id }).from(galleryItems).limit(1);
  if (existingGallery.length === 0) {
    await db.insert(galleryItems).values([
      {
        title: "The Styling Sanctuary",
        category: "Salon Interior",
        caption: "Arched champagne-gold mirrors, matte obsidian stonework, and private styling stations.",
        imageUrl: IMAGES.hero,
        isBeforeAfter: false,
        sortOrder: 1
      },
      {
        title: "Reception & Consultation Lounge",
        category: "Salon Interior",
        caption: "Warm travertine welcome desk and serene consultation seating.",
        imageUrl: IMAGES.lounge,
        isBeforeAfter: false,
        sortOrder: 2
      },
      {
        title: "Dimensional Balayage & Gloss Colour",
        category: "Hair Transformations",
        caption: "Bespoke hand-painted caramel dimension with bond-protecting gloss.",
        imageUrl: IMAGES.hairColour,
        isBeforeAfter: false,
        sortOrder: 3
      },
      {
        title: "Luminous Heritage Bridal Look",
        category: "Makeup Looks",
        caption: "Soft champagne eyes, radiant skin finish, and classic bridal hair setting.",
        imageUrl: IMAGES.bridal,
        isBeforeAfter: false,
        sortOrder: 4
      },
      {
        title: "Keratin & Botanical Spa Ritual",
        category: "Hair Transformations",
        caption: "Restorative steam infusion and lipid repair for mirror-like hair texture.",
        imageUrl: IMAGES.hairKeratin,
        beforeImageUrl: IMAGES.haircut,
        isBeforeAfter: true,
        sortOrder: 5
      },
      {
        title: "Tranquil Facial Therapy Suite",
        category: "Beauty Treatments",
        caption: "Private treatment sanctuary crafted for clinical skincare and relaxation.",
        imageUrl: IMAGES.facial,
        isBeforeAfter: false,
        sortOrder: 6
      },
      {
        title: "Pearl Champagne Nail Atelier",
        category: "Beauty Treatments",
        caption: "Minimalist gel manicure and bespoke bridal nail artistry.",
        imageUrl: IMAGES.nailArt,
        isBeforeAfter: false,
        sortOrder: 7
      },
      {
        title: "Executive Grooming Atelier",
        category: "Hairstyling",
        caption: "Dedicated men\u2019s grooming corner with hot-towel and precision beard rituals.",
        imageUrl: IMAGES.grooming,
        isBeforeAfter: false,
        sortOrder: 8
      }
    ]);
  }
  const existingOffers = await db.select({ id: offers.id }).from(offers).limit(1);
  if (existingOffers.length === 0) {
    await db.insert(offers).values([
      {
        title: "Royal Bridal Trousseau Suite",
        offerType: "Bridal",
        description: "Complete pre-bridal skincare ritual, hair spa, nail artistry, and ceremony bridal makeup tailored in consultation.",
        discountLabel: "Bridal Package",
        promoCode: "BRIDALCARE",
        validUntil: "Admin Configurable",
        imageUrl: IMAGES.bridal,
        isActive: true
      },
      {
        title: "Hair & Skin Radiance Combo",
        offerType: "Combo",
        description: "Pair a restorative Botanical Hair Spa with a customised Radiance Cleanup for complete head-to-toe renewal.",
        discountLabel: "Combo Privilege",
        promoCode: "RADIANCE",
        validUntil: "Admin Configurable",
        imageUrl: IMAGES.hairSpa,
        isActive: true
      },
      {
        title: "First Visit Welcome Consultation",
        offerType: "First-Time",
        description: "Complimentary hair & skin diagnostic consultation paired with your first styling or facial appointment.",
        discountLabel: "New Guest Offer",
        promoCode: "WELCOME",
        validUntil: "Ongoing",
        imageUrl: IMAGES.lounge,
        isActive: true
      }
    ]);
  }
  const existingTestimonials = await db.select({ id: testimonials.id }).from(testimonials).limit(1);
  if (existingTestimonials.length === 0) {
    await db.insert(testimonials).values([
      {
        customerName: "Ananya Sharma",
        serviceTaken: "Bridal Makeup",
        rating: 5,
        review: "Booked my wedding reception bridal look here and could not be happier. The HD finish stayed fresh all evening and felt completely weightless on my skin.",
        photoUrl: "",
        isPublished: true
      },
      {
        customerName: "Rohit Verma",
        serviceTaken: "Grooming Services",
        rating: 5,
        review: "Cleanest unisex salon in Indore. Had a sharp haircut and hot-towel beard grooming\u2014great attention to detail and zero rush.",
        photoUrl: "",
        isPublished: true
      },
      {
        customerName: "Priya Patidar",
        serviceTaken: "Hair Keratin Treatment",
        rating: 5,
        review: "My frizzy hair turned silky and manageable without losing natural bounce. They explained every step and product honestly before starting.",
        photoUrl: "",
        isPublished: true
      },
      {
        customerName: "Meera Joshi",
        serviceTaken: "Facial & Skin Care",
        rating: 5,
        review: "Very peaceful facial suite and super hygienic tools. My skin had a visible, healthy glow for days after the radiance therapy.",
        photoUrl: "",
        isPublished: true
      },
      {
        customerName: "Aarav Tiwari",
        serviceTaken: "Haircut & Styling",
        rating: 5,
        review: "Consistently great styling. The stylist actually listened to how I maintain my hair daily and tailored the cut accordingly.",
        photoUrl: "",
        isPublished: true
      },
      {
        customerName: "Kavita Agrawal",
        serviceTaken: "Nail Art",
        rating: 4,
        review: "Loved my champagne chrome gel nails for a family function. Neat cuticle care and a relaxing manicure ambiance.",
        photoUrl: "",
        isPublished: true
      }
    ]);
  }
}
async function ensureSeeded() {
  if (!seedPromise) {
    seedPromise = runSeed().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}

// src/lib/time-ist.ts
var IST_TIMEZONE = "Asia/Kolkata";
function getTodayIST() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: IST_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(/* @__PURE__ */ new Date());
  const y = parts.find((p) => p.type === "year")?.value ?? "2026";
  const m = parts.find((p) => p.type === "month")?.value ?? "01";
  const d = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${y}-${m}-${d}`;
}
function getNowMinutesIST() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: IST_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  }).formatToParts(/* @__PURE__ */ new Date());
  const h = Number(parts.find((p) => p.type === "hour")?.value ?? "0");
  const min = Number(parts.find((p) => p.type === "minute")?.value ?? "0");
  return h * 60 + min;
}
function getDayOfWeekIST(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return 0;
  return new Date(Date.UTC(y, m - 1, d, 12, 0, 0)).getUTCDay();
}
function timeToMinutes(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}
function minutesToTime(totalMinutes) {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}
function formatTime12h(hhmm) {
  const [hStr, mStr] = hhmm.split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return hhmm;
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${period}`;
}
function intervalsOverlap(aStart, aEnd, bStart, bEnd) {
  return aStart < bEnd && bStart < aEnd;
}

// src/data/fallbackCatalog.ts
var IMAGES2 = {
  hero: "/src/assets/images/hero_black_gold_enhanced_1795792937398.jpg",
  lounge: "/src/assets/images/salon_reception_desk_1795798282584.jpg",
  haircut: "/src/assets/images/service_hair_styling_1795784938906.jpg",
  hairSpa: "/src/assets/images/service_hair_spa_enhanced_1795792936354.jpg",
  hairColour: "/src/assets/images/service_hair_colour_1795791017294.jpg",
  hairSmoothening: "/src/assets/images/service_hair_smoothening_1795791016648.jpg",
  hairKeratin: "/src/assets/images/service_hair_keratin_1795791017286.jpg",
  hairRebonding: "/src/assets/images/service_hair_rebonding_enhanced_1795792940143.jpg",
  bridal: "/src/assets/images/service_bridal_makeup_1795784939104.jpg",
  partyMakeup: "/src/assets/images/service_party_makeup_1795791018085.jpg",
  proMakeup: "/src/assets/images/service_pro_makeup_enhanced_1795792938621.jpg",
  facial: "/src/assets/images/service_skincare_facial_enhanced_1795792937211.jpg",
  cleanup: "/src/assets/images/service_skin_cleanup_1795791035433.jpg",
  nails: "/src/assets/images/service_manicure_nails_1795784939882.jpg",
  nailArt: "/src/assets/images/service_nail_art_1795791035855.jpg",
  waxing: "/src/assets/images/service_waxing_enhanced_1795792941721.jpg",
  threading: "/src/assets/images/service_threading_1795791043224.jpg",
  grooming: "/src/assets/images/service_mens_grooming_enhanced_1795792939127.jpg"
};
var FALLBACK_CATALOG = {
  settings: {
    id: 1,
    salonName: "Shree ji Unisex Salon",
    tagline: "Experience Luxury. Embrace Your Style.",
    addressLine: "Indore, Madhya Pradesh, India",
    city: "Indore",
    state: "Madhya Pradesh",
    pincode: "",
    latitude: 22.7196,
    longitude: 75.8577,
    phone: "",
    whatsappNumber: "6263622745",
    email: "",
    instagramUrl: "",
    facebookUrl: "",
    openingTime: "10:00",
    closingTime: "21:00",
    weeklyHolidays: [],
    bufferMinutes: 15,
    slotIntervalMinutes: 30,
    allowStylistSelection: true,
    advancePaymentPercent: 25
  },
  services: [
    {
      id: 1,
      slug: "haircut-and-styling",
      name: "Haircut & Styling",
      category: "Hair",
      shortDescription: "Precision tailored cuts, textured layers, and signature blowouts sculpted for your face structure.",
      fullDescription: "Begins with a thorough hair texture and lifestyle consultation, followed by a clarifying wash, precision scissor or razor sculpting, and an editorial blowout finish.",
      startingPrice: null,
      durationMinutes: 45,
      imageUrl: IMAGES2.haircut,
      highlights: [
        "Face-shape diagnostic consultation",
        "Clarifying scalp cleanse & conditioning",
        "Signature heat-protected blowout finish"
      ],
      isFeatured: true,
      isActive: true,
      sortOrder: 1
    },
    {
      id: 2,
      slug: "hair-spa",
      name: "Hair Spa",
      category: "Hair",
      shortDescription: "Deep botanical nourishment, steam therapy, and acupressure scalp massage to restore vitality.",
      fullDescription: "A restorative hair and scalp ritual combining concentrated botanical ampoules, warm micro-mist steam hydration, and relaxing cranial massage.",
      startingPrice: null,
      durationMinutes: 60,
      imageUrl: IMAGES2.hairSpa,
      highlights: [
        "Micro-mist steam cuticle infusion",
        "Botanical protein & lipid mask",
        "15-minute cranial pressure massage"
      ],
      isFeatured: true,
      isActive: true,
      sortOrder: 2
    },
    {
      id: 3,
      slug: "hair-colour",
      name: "Hair Colour",
      category: "Hair",
      shortDescription: "Global colour, dimensional balayage, and ammonia-conscious gloss toning by colour specialists.",
      fullDescription: "Customized shade formulation tailored to skin undertone using bond-protecting colour systems for radiant, fade-resistant dimension.",
      startingPrice: null,
      durationMinutes: 120,
      imageUrl: IMAGES2.hairColour,
      highlights: [
        "Skin-undertone shade mapping",
        "Bond-protecting colour additive",
        "Post-colour pH seal & gloss"
      ],
      isFeatured: false,
      isActive: true,
      sortOrder: 3
    },
    {
      id: 4,
      slug: "hair-smoothening",
      name: "Hair Smoothening",
      category: "Hair",
      shortDescription: "Silky, frizz-free softness that preserves natural movement and fluid manageability.",
      fullDescription: "Controlled texture refinement that calms frizz and flyaways while retaining soft, natural bounce and shine.",
      startingPrice: null,
      durationMinutes: 150,
      imageUrl: IMAGES2.hairSmoothening,
      highlights: [
        "Porosity & strand elasticity test",
        "Thermal-controlled smoothing seal",
        "Aftercare maintenance guidance"
      ],
      isFeatured: false,
      isActive: true,
      sortOrder: 4
    },
    {
      id: 5,
      slug: "hair-keratin-treatment",
      name: "Hair Keratin Treatment",
      category: "Hair",
      shortDescription: "Intensive keratin protein infusion for mirror-like lustre, strength, and humidity protection.",
      fullDescription: "Replenishes depleted structural keratin across the hair shaft, sealing the cuticle for effortless styling and long-lasting smoothness.",
      startingPrice: null,
      durationMinutes: 150,
      imageUrl: IMAGES2.hairKeratin,
      highlights: [
        "Formaldehyde-conscious protein complex",
        "Deep cuticle sealing finish",
        "Humidity & frizz defense"
      ],
      isFeatured: true,
      isActive: true,
      sortOrder: 5
    },
    {
      id: 6,
      slug: "hair-rebonding",
      name: "Hair Rebonding",
      category: "Hair",
      shortDescription: "Sleek, pin-straight structural transformation with protective lipid conditioning.",
      fullDescription: "Precision bond restructuring designed for guests seeking ultra-sleek, uniform straightness with protective thermal care.",
      startingPrice: null,
      durationMinutes: 180,
      imageUrl: IMAGES2.hairRebonding,
      highlights: [
        "Detailed strand strength assessment",
        "Multi-stage neutralizing & conditioning",
        "Sleek precision flat-iron finish"
      ],
      isFeatured: false,
      isActive: true,
      sortOrder: 6
    },
    {
      id: 7,
      slug: "bridal-makeup",
      name: "Bridal Makeup",
      category: "Makeup",
      shortDescription: "Bespoke HD and airbrush bridal artistry with hairstyling, saree or dupatta draping, and skin prep.",
      fullDescription: "Designed for radiant longevity across ceremonies and photography. Includes luxury skin hydration prep, custom HD/airbrush complexion work, eye artistry, and traditional draping.",
      startingPrice: null,
      durationMinutes: 180,
      imageUrl: IMAGES2.bridal,
      highlights: [
        "Pre-bridal skin prep & primer ritual",
        "HD or Airbrush long-wear finish",
        "Hairstyling, floral setting & draping"
      ],
      isFeatured: true,
      isActive: true,
      sortOrder: 7
    },
    {
      id: 8,
      slug: "party-makeup",
      name: "Party Makeup",
      category: "Makeup",
      shortDescription: "Luminous evening, sangeet, and celebration looks crafted for effortless poise.",
      fullDescription: "Tailored glam ranging from soft dewy elegance to sculpted evening glamour, paired with styled waves or updo.",
      startingPrice: null,
      durationMinutes: 90,
      imageUrl: IMAGES2.partyMakeup,
      highlights: [
        "Custom complexion & undertone match",
        "Lash & eye contour artistry",
        "Complementary hairstyling finish"
      ],
      isFeatured: false,
      isActive: true,
      sortOrder: 8
    },
    {
      id: 9,
      slug: "professional-makeup",
      name: "Professional Makeup",
      category: "Makeup",
      shortDescription: "Editorial, corporate, and portfolio makeup engineered for studio lighting and camera clarity.",
      fullDescription: "High-definition, crease-resistant makeup tailored for shoots, stage appearances, and executive portraits.",
      startingPrice: null,
      durationMinutes: 90,
      imageUrl: IMAGES2.proMakeup,
      highlights: [
        "Camera-calibrated matte or satin finish",
        "Sweat & flash-tested setting",
        "Precision brow & lip definition"
      ],
      isFeatured: false,
      isActive: true,
      sortOrder: 9
    },
    {
      id: 10,
      slug: "facial-and-skin-care",
      name: "Facial & Skin Care",
      category: "Skin & Spa",
      shortDescription: "Clinical-grade botanical facials, lymphatic drainage, and radiance therapy in tranquil suites.",
      fullDescription: "Customized multi-step skin therapy targeting hydration, barrier repair, brightening, or pore refinement in our private facial sanctuary.",
      startingPrice: null,
      durationMinutes: 75,
      imageUrl: IMAGES2.facial,
      highlights: [
        "Skin barrier analysis",
        "Ultrasonic / botanical exfoliation",
        "Rose quartz lymphatic drainage massage"
      ],
      isFeatured: true,
      isActive: true,
      sortOrder: 10
    },
    {
      id: 11,
      slug: "cleanup",
      name: "Cleanup",
      category: "Skin & Spa",
      shortDescription: "Deep pore cleansing, gentle steam extraction, and soothing mask for an instant refresh.",
      fullDescription: "An essential maintenance ritual to clear congestion, calm surface dullness, and restore balanced hydration.",
      startingPrice: null,
      durationMinutes: 45,
      imageUrl: IMAGES2.cleanup,
      highlights: [
        "Enzyme or gentle botanical polish",
        "Hygienic steam & pore refinement",
        "Calming hydrating mask"
      ],
      isFeatured: false,
      isActive: true,
      sortOrder: 11
    },
    {
      id: 12,
      slug: "manicure-and-pedicure",
      name: "Manicure & Pedicure",
      category: "Nails",
      shortDescription: "Warm soak, cuticle refinement, mineral scrub, massage, and impeccable polish finish.",
      fullDescription: "Complete hand and foot restoration using sanitized steel instruments, nourishing shea infusions, and glossy or natural buff finishes.",
      startingPrice: null,
      durationMinutes: 60,
      imageUrl: IMAGES2.nails,
      highlights: [
        "Autoclave-sanitized instruments",
        "Mineral exfoliation & warm towel wrap",
        "Relaxing reflexology massage"
      ],
      isFeatured: false,
      isActive: true,
      sortOrder: 12
    },
    {
      id: 13,
      slug: "nail-art",
      name: "Nail Art",
      category: "Nails",
      shortDescription: "Bespoke gel extensions, French minimalism, chrome glazes, and bridal nail artistry.",
      fullDescription: "Precision nail sculpting and long-wear gel artistry designed to complement everyday elegance or wedding ensembles.",
      startingPrice: null,
      durationMinutes: 75,
      imageUrl: IMAGES2.nailArt,
      highlights: [
        "Gel, soft-gel & acrylic sculpting",
        "Minimalist or bridal custom art",
        "High-gloss UV-cured topcoat"
      ],
      isFeatured: true,
      isActive: true,
      sortOrder: 13
    },
    {
      id: 14,
      slug: "waxing",
      name: "Waxing",
      category: "Skin & Spa",
      shortDescription: "Gentle Rica & botanical peel-off waxing with strict single-use hygiene protocols.",
      fullDescription: "Comfortable, low-temperature hair removal formulated for sensitive skin, finished with cooling botanical post-care.",
      startingPrice: null,
      durationMinutes: 45,
      imageUrl: IMAGES2.waxing,
      highlights: [
        "Single-use applicators & cartridges",
        "Liposoluble & sensitive-skin formulas",
        "Soothing aloe-chamomile finish"
      ],
      isFeatured: false,
      isActive: true,
      sortOrder: 14
    },
    {
      id: 15,
      slug: "threading",
      name: "Threading",
      category: "Skin & Spa",
      shortDescription: "Symmetrical brow architecture and gentle facial threading for clean, natural definition.",
      fullDescription: "Expert brow shaping calibrated to eye proportions using ultra-fine organic cotton thread.",
      startingPrice: null,
      durationMinutes: 20,
      imageUrl: IMAGES2.threading,
      highlights: [
        "Proportion-mapped brow shaping",
        "Gentle tension technique",
        "Cooling rosewater finish"
      ],
      isFeatured: false,
      isActive: true,
      sortOrder: 15
    },
    {
      id: 16,
      slug: "grooming-services",
      name: "Grooming Services",
      category: "Grooming",
      shortDescription: "Executive haircuts, beard sculpting, hot-towel shaves, and revitalizing grooming rituals.",
      fullDescription: "Dedicated men\u2019s grooming combining sharp tailoring, precision beard architecture, hot aromatic towel therapy, and scalp care.",
      startingPrice: null,
      durationMinutes: 45,
      imageUrl: IMAGES2.grooming,
      highlights: [
        "Tailored clipper & scissor cut",
        "Hot-towel beard sculpting & shave",
        "Charcoal or hydrating express facial"
      ],
      isFeatured: true,
      isActive: true,
      sortOrder: 16
    }
  ],
  staff: [
    {
      id: 1,
      name: "Senior Hair Director",
      roleTitle: "Creative Hair & Colour Specialist",
      specialization: "Haircut & Styling, Balayage, Keratin & Rebonding",
      bio: "Specializing in precision hair architecture, dimensional colour, and restorative keratin rituals.",
      photoUrl: IMAGES2.haircut,
      workingDays: [1, 2, 3, 4, 5, 6, 0],
      startTime: "10:00",
      endTime: "20:30",
      isAvailable: true
    },
    {
      id: 2,
      name: "Lead Bridal & Makeup Artist",
      roleTitle: "Bridal & Editorial Artistry",
      specialization: "Bridal Makeup, Party Makeup, Saree Draping",
      bio: "Curating luminous, camera-ready bridal and occasion looks tailored for Indian skin tones and ceremonies.",
      photoUrl: IMAGES2.bridal,
      workingDays: [1, 2, 3, 4, 5, 6, 0],
      startTime: "10:00",
      endTime: "20:30",
      isAvailable: true
    },
    {
      id: 3,
      name: "Skin, Nails & Grooming Specialist",
      roleTitle: "Aesthetics & Grooming Lead",
      specialization: "Facial & Skin Care, Nail Art, Grooming Services",
      bio: "Focused on hygienic skin therapy, minimalist nail sculpting, and refined executive grooming rituals.",
      photoUrl: IMAGES2.grooming,
      workingDays: [1, 2, 3, 4, 5, 6, 0],
      startTime: "10:00",
      endTime: "20:30",
      isAvailable: true
    }
  ],
  gallery: [
    {
      id: 1,
      title: "The Styling Sanctuary",
      category: "Salon Interior",
      caption: "Arched champagne-gold mirrors, matte obsidian stonework, and private styling stations.",
      imageUrl: IMAGES2.hero,
      beforeImageUrl: null,
      isBeforeAfter: false,
      sortOrder: 1,
      isActive: true
    },
    {
      id: 2,
      title: "Reception & Consultation Lounge",
      category: "Salon Interior",
      caption: "Warm travertine welcome desk and serene consultation seating.",
      imageUrl: IMAGES2.lounge,
      beforeImageUrl: null,
      isBeforeAfter: false,
      sortOrder: 2,
      isActive: true
    },
    {
      id: 3,
      title: "Dimensional Balayage & Gloss Colour",
      category: "Hair Transformations",
      caption: "Bespoke hand-painted caramel dimension with bond-protecting gloss.",
      imageUrl: IMAGES2.hairColour,
      beforeImageUrl: null,
      isBeforeAfter: false,
      sortOrder: 3,
      isActive: true
    },
    {
      id: 4,
      title: "Luminous Heritage Bridal Look",
      category: "Makeup Looks",
      caption: "Soft champagne eyes, radiant skin finish, and classic bridal hair setting.",
      imageUrl: IMAGES2.bridal,
      beforeImageUrl: null,
      isBeforeAfter: false,
      sortOrder: 4,
      isActive: true
    },
    {
      id: 5,
      title: "Keratin & Botanical Spa Ritual",
      category: "Hair Transformations",
      caption: "Restorative steam infusion and lipid repair for mirror-like hair texture.",
      imageUrl: IMAGES2.hairKeratin,
      beforeImageUrl: IMAGES2.haircut,
      isBeforeAfter: true,
      sortOrder: 5,
      isActive: true
    },
    {
      id: 6,
      title: "Tranquil Facial Therapy Suite",
      category: "Beauty Treatments",
      caption: "Private treatment sanctuary crafted for clinical skincare and relaxation.",
      imageUrl: IMAGES2.facial,
      beforeImageUrl: null,
      isBeforeAfter: false,
      sortOrder: 6,
      isActive: true
    },
    {
      id: 7,
      title: "Pearl Champagne Nail Atelier",
      category: "Beauty Treatments",
      caption: "Minimalist gel manicure and bespoke bridal nail artistry.",
      imageUrl: IMAGES2.nailArt,
      beforeImageUrl: null,
      isBeforeAfter: false,
      sortOrder: 7,
      isActive: true
    },
    {
      id: 8,
      title: "Executive Grooming Atelier",
      category: "Hairstyling",
      caption: "Dedicated men\u2019s grooming corner with hot-towel and precision beard rituals.",
      imageUrl: IMAGES2.grooming,
      beforeImageUrl: null,
      isBeforeAfter: false,
      sortOrder: 8,
      isActive: true
    }
  ],
  offers: [
    {
      id: 1,
      title: "Royal Bridal Trousseau Suite",
      offerType: "Bridal",
      description: "Complete pre-bridal skincare ritual, hair spa, nail artistry, and ceremony bridal makeup tailored in consultation.",
      discountLabel: "Bridal Package",
      promoCode: "BRIDALCARE",
      validUntil: "Ongoing",
      imageUrl: IMAGES2.bridal,
      isActive: true
    },
    {
      id: 2,
      title: "Hair & Skin Radiance Combo",
      offerType: "Combo",
      description: "Pair a restorative Botanical Hair Spa with a customised Radiance Cleanup for complete head-to-toe renewal.",
      discountLabel: "Combo Privilege",
      promoCode: "RADIANCE",
      validUntil: "Ongoing",
      imageUrl: IMAGES2.hairSpa,
      isActive: true
    },
    {
      id: 3,
      title: "First Visit Welcome Consultation",
      offerType: "First-Time",
      description: "Complimentary hair & skin diagnostic consultation paired with your first styling or facial appointment.",
      discountLabel: "New Guest Offer",
      promoCode: "WELCOME",
      validUntil: "Ongoing",
      imageUrl: IMAGES2.lounge,
      isActive: true
    }
  ],
  testimonials: [
    {
      id: 1,
      customerName: "Ananya Sharma",
      serviceTaken: "Bridal Makeup",
      rating: 5,
      review: "Booked my wedding reception bridal look here and could not be happier. The HD finish stayed fresh all evening and felt completely weightless on my skin.",
      photoUrl: "",
      isPublished: true
    },
    {
      id: 2,
      customerName: "Rohit Verma",
      serviceTaken: "Grooming Services",
      rating: 5,
      review: "Cleanest unisex salon in Indore. Had a sharp haircut and hot-towel beard grooming\u2014great attention to detail and zero rush.",
      photoUrl: "",
      isPublished: true
    },
    {
      id: 3,
      customerName: "Priya Patidar",
      serviceTaken: "Hair Keratin Treatment",
      rating: 5,
      review: "My frizzy hair turned silky and manageable without losing natural bounce. They explained every step and product honestly before starting.",
      photoUrl: "",
      isPublished: true
    },
    {
      id: 4,
      customerName: "Meera Joshi",
      serviceTaken: "Facial & Skin Care",
      rating: 5,
      review: "Very peaceful facial suite and super hygienic tools. My skin had a visible, healthy glow for days after the radiance therapy.",
      photoUrl: "",
      isPublished: true
    },
    {
      id: 5,
      customerName: "Aarav Tiwari",
      serviceTaken: "Haircut & Styling",
      rating: 5,
      review: "Consistently great styling. The stylist actually listened to how I maintain my hair daily and tailored the cut accordingly.",
      photoUrl: "",
      isPublished: true
    },
    {
      id: 6,
      customerName: "Kavita Agrawal",
      serviceTaken: "Nail Art",
      rating: 4,
      review: "Loved my champagne chrome gel nails for a family function. Neat cuticle care and a relaxing manicure ambiance.",
      photoUrl: "",
      isPublished: true
    }
  ],
  integrations: {}
};
function computeFallbackAvailability(params) {
  const settings = FALLBACK_CATALOG.settings;
  const todayIST = getTodayIST();
  const nowMinutes = getNowMinutesIST();
  const dayOfWeek = getDayOfWeekIST(params.date);
  if (params.date < todayIST) {
    return {
      date: params.date,
      closed: true,
      closedReason: "Selected date is in the past.",
      slots: []
    };
  }
  if (settings.weeklyHolidays.includes(dayOfWeek)) {
    return {
      date: params.date,
      closed: true,
      closedReason: "Salon is closed for its weekly holiday.",
      slots: []
    };
  }
  const duration = Math.max(15, params.durationMinutes || 45);
  const interval = settings.slotIntervalMinutes || 30;
  let windowStart = timeToMinutes(settings.openingTime);
  let windowEnd = timeToMinutes(settings.closingTime);
  if (params.staffId) {
    const member = FALLBACK_CATALOG.staff.find((s) => s.id === params.staffId);
    if (member) {
      windowStart = Math.max(windowStart, timeToMinutes(member.startTime));
      windowEnd = Math.min(windowEnd, timeToMinutes(member.endTime));
    }
  }
  const slots = [];
  for (let t = windowStart; t + duration <= windowEnd; t += interval) {
    const slotEnd = t + duration;
    const isPast = params.date === todayIST && intervalsOverlap(0, nowMinutes + 15, t, t + 1);
    slots.push({
      startTime: minutesToTime(t),
      endTime: minutesToTime(slotEnd),
      available: !isPast,
      reason: isPast ? "Past time" : void 0
    });
  }
  return {
    date: params.date,
    closed: false,
    closedReason: null,
    slots
  };
}

// src/db/queries.ts
async function getSalonSettings() {
  if (!isDatabaseConfigured()) {
    return FALLBACK_CATALOG.settings;
  }
  try {
    await ensureSeeded();
    const rows = await db.select().from(salonSettings).limit(1);
    return rows[0] || FALLBACK_CATALOG.settings;
  } catch (error) {
    console.warn("Database unavailable for salon settings, using fallback catalog:", error);
    return FALLBACK_CATALOG.settings;
  }
}
async function getPublicCatalog() {
  if (!isDatabaseConfigured()) {
    return {
      settings: FALLBACK_CATALOG.settings,
      services: FALLBACK_CATALOG.services,
      staff: FALLBACK_CATALOG.staff,
      gallery: FALLBACK_CATALOG.gallery,
      offers: FALLBACK_CATALOG.offers,
      testimonials: FALLBACK_CATALOG.testimonials
    };
  }
  try {
    await ensureSeeded();
    const [settingsRows, serviceRows, staffRows, galleryRows, offerRows, testimonialRows] = await Promise.all([
      db.select().from(salonSettings).limit(1),
      db.select().from(services).where(eq(services.isActive, true)).orderBy(asc(services.sortOrder), asc(services.id)),
      db.select().from(staff).where(eq(staff.isAvailable, true)).orderBy(asc(staff.id)),
      db.select().from(galleryItems).where(eq(galleryItems.isActive, true)).orderBy(asc(galleryItems.sortOrder), asc(galleryItems.id)),
      db.select().from(offers).where(eq(offers.isActive, true)).orderBy(desc(offers.id)),
      db.select().from(testimonials).where(eq(testimonials.isPublished, true)).orderBy(desc(testimonials.id))
    ]);
    return {
      settings: settingsRows[0] || FALLBACK_CATALOG.settings,
      services: serviceRows.length > 0 ? serviceRows : FALLBACK_CATALOG.services,
      staff: staffRows.length > 0 ? staffRows : FALLBACK_CATALOG.staff,
      gallery: galleryRows.length > 0 ? galleryRows : FALLBACK_CATALOG.gallery,
      offers: offerRows.length > 0 ? offerRows : FALLBACK_CATALOG.offers,
      testimonials: testimonialRows.length > 0 ? testimonialRows : FALLBACK_CATALOG.testimonials
    };
  } catch (error) {
    console.warn("Database unavailable for public catalog, using fallback catalog:", error);
    return {
      settings: FALLBACK_CATALOG.settings,
      services: FALLBACK_CATALOG.services,
      staff: FALLBACK_CATALOG.staff,
      gallery: FALLBACK_CATALOG.gallery,
      offers: FALLBACK_CATALOG.offers,
      testimonials: FALLBACK_CATALOG.testimonials
    };
  }
}
async function computeAvailability(params) {
  if (!isDatabaseConfigured()) {
    return computeFallbackAvailability(params);
  }
  try {
    await ensureSeeded();
    const settings = await getSalonSettings();
    const dayOfWeek = getDayOfWeekIST(params.date);
    const todayIST = getTodayIST();
    const nowMinutes = getNowMinutesIST();
    if (params.date < todayIST) {
      return {
        date: params.date,
        closed: true,
        closedReason: "Selected date is in the past.",
        slots: []
      };
    }
    if (settings.weeklyHolidays.includes(dayOfWeek)) {
      return {
        date: params.date,
        closed: true,
        closedReason: "Salon is closed for its weekly holiday.",
        slots: []
      };
    }
    const [dayBlocks, activeAppointments, allStaff] = await Promise.all([
      db.select().from(blockedSlots).where(eq(blockedSlots.blockDate, params.date)),
      db.select({
        id: appointments.id,
        startTime: appointments.startTime,
        endTime: appointments.endTime,
        staffId: appointments.staffId
      }).from(appointments).where(
        and(
          eq(appointments.appointmentDate, params.date),
          inArray(appointments.status, ["Pending", "Confirmed"])
        )
      ),
      db.select().from(staff).where(eq(staff.isAvailable, true))
    ]);
    const fullDaySalonBlock = dayBlocks.find((b) => b.isFullDay && b.staffId === null);
    if (fullDaySalonBlock) {
      return {
        date: params.date,
        closed: true,
        closedReason: fullDaySalonBlock.reason || "Salon is unavailable on this date.",
        slots: []
      };
    }
    const buffer = settings.bufferMinutes ?? 15;
    const interval = settings.slotIntervalMinutes || 30;
    const duration = Math.max(15, params.durationMinutes || 45);
    let windowStart = timeToMinutes(settings.openingTime);
    let windowEnd = timeToMinutes(settings.closingTime);
    let selectedStaff;
    if (params.staffId) {
      selectedStaff = allStaff.find((s) => s.id === params.staffId);
      if (!selectedStaff) {
        return {
          date: params.date,
          closed: true,
          closedReason: "Selected stylist is currently unavailable.",
          slots: []
        };
      }
      if (!selectedStaff.workingDays.includes(dayOfWeek)) {
        return {
          date: params.date,
          closed: true,
          closedReason: `${selectedStaff.name} is off on this day.`,
          slots: []
        };
      }
      const staffFullDayBlock = dayBlocks.find(
        (b) => b.isFullDay && b.staffId === selectedStaff.id
      );
      if (staffFullDayBlock) {
        return {
          date: params.date,
          closed: true,
          closedReason: staffFullDayBlock.reason || `${selectedStaff.name} is unavailable on this date.`,
          slots: []
        };
      }
      windowStart = Math.max(windowStart, timeToMinutes(selectedStaff.startTime));
      windowEnd = Math.min(windowEnd, timeToMinutes(selectedStaff.endTime));
    }
    const eligibleStaffOnDay = allStaff.filter((s) => {
      if (!s.workingDays.includes(dayOfWeek)) return false;
      if (dayBlocks.some((b) => b.isFullDay && b.staffId === s.id)) return false;
      return true;
    });
    const slots = [];
    for (let t = windowStart; t + duration <= windowEnd; t += interval) {
      const slotEnd = t + duration;
      const slotEndWithBuffer = slotEnd + buffer;
      const startStr = minutesToTime(t);
      const endStr = minutesToTime(slotEnd);
      if (params.date === todayIST && t < nowMinutes + 15) {
        slots.push({
          startTime: startStr,
          endTime: endStr,
          available: false,
          reason: "Past time"
        });
        continue;
      }
      const salonBlocked = dayBlocks.some((b) => {
        if (b.staffId !== null || b.isFullDay || !b.startTime || !b.endTime) return false;
        return intervalsOverlap(t, slotEnd, timeToMinutes(b.startTime), timeToMinutes(b.endTime));
      });
      if (salonBlocked) {
        slots.push({
          startTime: startStr,
          endTime: endStr,
          available: false,
          reason: "Blocked"
        });
        continue;
      }
      if (selectedStaff) {
        const staffBlocked = dayBlocks.some((b) => {
          if (b.staffId !== selectedStaff.id || b.isFullDay || !b.startTime || !b.endTime)
            return false;
          return intervalsOverlap(t, slotEnd, timeToMinutes(b.startTime), timeToMinutes(b.endTime));
        });
        const conflict = activeAppointments.some((appt) => {
          if (appt.staffId !== selectedStaff.id) return false;
          const aStart = timeToMinutes(appt.startTime);
          const aEnd = timeToMinutes(appt.endTime) + buffer;
          return intervalsOverlap(t, slotEndWithBuffer, aStart, aEnd);
        });
        slots.push({
          startTime: startStr,
          endTime: endStr,
          available: !staffBlocked && !conflict,
          reason: staffBlocked ? "Stylist blocked" : conflict ? "Booked" : void 0
        });
      } else {
        if (eligibleStaffOnDay.length > 0) {
          const freeStylists = eligibleStaffOnDay.filter((st) => {
            const stStart = timeToMinutes(st.startTime);
            const stEnd = timeToMinutes(st.endTime);
            if (t < stStart || slotEnd > stEnd) return false;
            const stBlocked = dayBlocks.some((b) => {
              if (b.staffId !== st.id || b.isFullDay || !b.startTime || !b.endTime) return false;
              return intervalsOverlap(
                t,
                slotEnd,
                timeToMinutes(b.startTime),
                timeToMinutes(b.endTime)
              );
            });
            if (stBlocked) return false;
            const stBusy = activeAppointments.some((appt) => {
              if (appt.staffId !== st.id) return false;
              const aStart = timeToMinutes(appt.startTime);
              const aEnd = timeToMinutes(appt.endTime) + buffer;
              return intervalsOverlap(t, slotEndWithBuffer, aStart, aEnd);
            });
            return !stBusy;
          });
          const unassignedOverlaps = activeAppointments.filter((appt) => {
            if (appt.staffId !== null) return false;
            const aStart = timeToMinutes(appt.startTime);
            const aEnd = timeToMinutes(appt.endTime) + buffer;
            return intervalsOverlap(t, slotEndWithBuffer, aStart, aEnd);
          }).length;
          const isAvailable = freeStylists.length > unassignedOverlaps;
          slots.push({
            startTime: startStr,
            endTime: endStr,
            available: isAvailable,
            reason: isAvailable ? void 0 : "Fully booked"
          });
        } else {
          const anyConflict = activeAppointments.some((appt) => {
            const aStart = timeToMinutes(appt.startTime);
            const aEnd = timeToMinutes(appt.endTime) + buffer;
            return intervalsOverlap(t, slotEndWithBuffer, aStart, aEnd);
          });
          slots.push({
            startTime: startStr,
            endTime: endStr,
            available: !anyConflict,
            reason: anyConflict ? "Booked" : void 0
          });
        }
      }
    }
    return {
      date: params.date,
      closed: false,
      closedReason: null,
      slots
    };
  } catch (error) {
    console.warn("Availability calculation falling back to default slots:", error);
    return computeFallbackAvailability(params);
  }
}
async function getAppointmentByCode(bookingCode) {
  try {
    const rows = await db.select().from(appointments).where(eq(appointments.bookingCode, bookingCode)).limit(1);
    if (rows.length === 0) return null;
    const appt = rows[0];
    const items = await db.select().from(appointmentServices).where(eq(appointmentServices.appointmentId, appt.id));
    let assignedStaff = null;
    if (appt.staffId) {
      const sRows = await db.select().from(staff).where(eq(staff.id, appt.staffId)).limit(1);
      assignedStaff = sRows[0] || null;
    }
    return { ...appt, items, staff: assignedStaff };
  } catch (error) {
    console.error("Failed to fetch appointment:", error);
    throw new Error("Unable to retrieve booking details.", { cause: error });
  }
}
async function createInquiry(data) {
  try {
    const [row] = await db.insert(inquiries).values({
      name: data.name,
      phone: data.phone,
      email: data.email || "",
      subject: data.subject || "General Inquiry",
      message: data.message
    }).returning();
    return row;
  } catch (error) {
    console.error("Failed to save inquiry:", error);
    throw new Error("Unable to submit your inquiry right now.", { cause: error });
  }
}

// src/lib/notifications.ts
function formatIndianPhoneForWhatsApp(phone) {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  return digits;
}
function buildWhatsAppConfirmationLink(params) {
  const cleanSalonPhone = formatIndianPhoneForWhatsApp(params.salonWhatsappNumber);
  if (!cleanSalonPhone || cleanSalonPhone.length < 10) return null;
  const msg = [
    `Hello Shree ji Unisex Salon,`,
    `I have booked an appointment.`,
    `Booking ID: ${params.bookingCode}`,
    `Name: ${params.customerName}`,
    `Services: ${params.servicesText}`,
    `Date & Time: ${params.date} at ${params.timeLabel} (IST)`
  ].join("\n");
  return `https://wa.me/${cleanSalonPhone}?text=${encodeURIComponent(msg)}`;
}

// server.ts
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
var fallbackAppointments = [];
var app = express();
app.use(express.json({ limit: "2mb" }));
function normalizePhone10(phone) {
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 10 ? digits.slice(-10) : digits;
}
function slugify(input) {
  return input.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}
function generateBookingCode() {
  const now = /* @__PURE__ */ new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const rand = crypto.randomInt(1e3, 9999);
  return `SRJ-${yy}${mm}-${rand}`;
}
var sendRobots = (req, res) => {
  const baseUrl = process.env.APP_URL || `${req.protocol}://${req.get("host")}`;
  res.type("text/plain").send(
    `User-agent: *
Allow: /
Disallow: /admin
Disallow: /admin/login
Sitemap: ${baseUrl}/sitemap.xml
`
  );
};
app.get(["/robots.txt", "/api/robots"], sendRobots);
var sendSitemap = async (req, res) => {
  const baseUrl = process.env.APP_URL || `${req.protocol}://${req.get("host")}`;
  const staticPaths = [
    "/",
    "/about",
    "/services",
    "/gallery",
    "/offers",
    "/book",
    "/contact",
    "/privacy-policy",
    "/terms-and-conditions",
    "/cancellation-policy"
  ];
  let serviceSlugs = FALLBACK_CATALOG.services.map((s) => `/services/${s.slug}`);
  if (isDatabaseConfigured()) {
    try {
      await ensureSeeded();
      const rows = await db.select({ slug: services.slug }).from(services).where(eq2(services.isActive, true));
      if (rows.length > 0) {
        serviceSlugs = rows.map((r) => `/services/${r.slug}`);
      }
    } catch {
    }
  }
  const allUrls = [...staticPaths, ...serviceSlugs];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls.map((p) => `  <url><loc>${baseUrl}${p}</loc><changefreq>weekly</changefreq></url>`).join("\n")}
</urlset>`;
  res.type("application/xml").send(xml);
};
app.get(["/sitemap.xml", "/api/sitemap"], sendSitemap);
app.get("/api/public/bootstrap", async (_req, res) => {
  try {
    const catalog = await getPublicCatalog();
    res.json({
      ...catalog,
      integrations: {}
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load salon data.";
    res.status(500).json({ error: message });
  }
});
app.get("/api/public/services/:slug", async (req, res) => {
  const sendFallbackService = () => {
    const matched = FALLBACK_CATALOG.services.find(
      (s) => s.slug === req.params.slug && s.isActive
    );
    if (!matched) {
      return res.status(404).json({ error: "Service not found." });
    }
    return res.json({ service: matched, staff: FALLBACK_CATALOG.staff });
  };
  if (!isDatabaseConfigured()) {
    return sendFallbackService();
  }
  try {
    await ensureSeeded();
    const rows = await db.select().from(services).where(and2(eq2(services.slug, req.params.slug), eq2(services.isActive, true))).limit(1);
    if (rows.length === 0) {
      return sendFallbackService();
    }
    const staffRows = await db.select().from(staff).where(eq2(staff.isAvailable, true));
    res.json({
      service: rows[0],
      staff: staffRows.length > 0 ? staffRows : FALLBACK_CATALOG.staff
    });
  } catch (error) {
    console.warn("Falling back for service detail:", error);
    return sendFallbackService();
  }
});
app.get("/api/availability", async (req, res) => {
  try {
    const date = String(req.query.date || "").trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ error: "Valid date (YYYY-MM-DD) is required." });
    }
    const duration = Number(req.query.duration) || 45;
    const staffId = req.query.staffId ? Number(req.query.staffId) : null;
    const availability = await computeAvailability({
      date,
      durationMinutes: duration,
      staffId: staffId && !Number.isNaN(staffId) ? staffId : null
    });
    res.json(availability);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to check availability.";
    res.status(500).json({ error: message });
  }
});
app.post("/api/appointments", async (req, res) => {
  try {
    const {
      customerName,
      customerPhone,
      customerEmail,
      notes,
      appointmentDate,
      startTime,
      serviceIds,
      staffId,
      offerId
    } = req.body || {};
    if (!customerName || typeof customerName !== "string" || customerName.trim().length < 2) {
      return res.status(400).json({ error: "Please enter your full name." });
    }
    const phoneDigits = normalizePhone10(String(customerPhone || ""));
    if (phoneDigits.length !== 10) {
      return res.status(400).json({ error: "Please enter a valid 10-digit Indian mobile number." });
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(appointmentDate || ""))) {
      return res.status(400).json({ error: "Please select a valid appointment date." });
    }
    if (!/^\d{2}:\d{2}$/.test(String(startTime || ""))) {
      return res.status(400).json({ error: "Please select a valid appointment time slot." });
    }
    if (!Array.isArray(serviceIds) || serviceIds.length === 0) {
      return res.status(400).json({ error: "Please select at least one salon service." });
    }
    const numericServiceIds = serviceIds.map(Number).filter((id) => !Number.isNaN(id));
    if (numericServiceIds.length === 0) {
      return res.status(400).json({ error: "Invalid service selection." });
    }
    const parsedStaffId = staffId && !Number.isNaN(Number(staffId)) ? Number(staffId) : null;
    const parsedOfferId = offerId && !Number.isNaN(Number(offerId)) ? Number(offerId) : null;
    if (!isDatabaseConfigured()) {
      const selectedServices2 = FALLBACK_CATALOG.services.filter(
        (s) => numericServiceIds.includes(s.id) && s.isActive
      );
      if (selectedServices2.length === 0) {
        return res.status(400).json({ error: "Selected services are no longer available." });
      }
      const totalDurationMinutes2 = selectedServices2.reduce(
        (sum, s) => sum + (s.durationMinutes || 45),
        0
      );
      const estimatedTotal2 = selectedServices2.reduce((sum, s) => sum + (s.startingPrice || 0), 0);
      const bookingCode = generateBookingCode();
      const endTime = minutesToTime(timeToMinutes(startTime) + totalDurationMinutes2);
      const createdAppt = {
        id: fallbackAppointments.length + 1,
        bookingCode,
        customerName: customerName.trim(),
        customerPhone: phoneDigits,
        customerEmail: typeof customerEmail === "string" ? customerEmail.trim() : "",
        notes: typeof notes === "string" ? notes.trim() : "",
        appointmentDate,
        startTime,
        endTime,
        totalDurationMinutes: totalDurationMinutes2,
        estimatedTotal: estimatedTotal2,
        staffId: parsedStaffId,
        offerId: parsedOfferId,
        status: "Pending",
        paymentMethod: "Pay at Salon",
        paymentStatus: "Unpaid",
        amountPaid: 0,
        razorpayOrderId: "",
        razorpayPaymentId: "",
        cancellationReason: "",
        createdAt: (/* @__PURE__ */ new Date()).toISOString(),
        items: selectedServices2.map((s, idx) => ({
          id: idx + 1,
          appointmentId: fallbackAppointments.length + 1,
          serviceId: s.id,
          serviceName: s.name,
          priceSnapshot: s.startingPrice || 0,
          durationSnapshot: s.durationMinutes
        })),
        staff: parsedStaffId ? FALLBACK_CATALOG.staff.find((st) => st.id === parsedStaffId) || null : null
      };
      fallbackAppointments.unshift(createdAppt);
      const servicesText2 = selectedServices2.map((s) => s.name).join(", ");
      const clickToChatUrl2 = buildWhatsAppConfirmationLink({
        salonWhatsappNumber: FALLBACK_CATALOG.settings.whatsappNumber,
        bookingCode,
        customerName: createdAppt.customerName,
        date: appointmentDate,
        timeLabel: formatTime12h(startTime),
        servicesText: servicesText2
      });
      return res.status(201).json({
        appointment: createdAppt,
        databaseConfigured: false,
        notifications: { whatsapp: { clickToChatUrl: clickToChatUrl2 } }
      });
    }
    await ensureSeeded();
    const selectedServices = await db.select().from(services).where(and2(inArray2(services.id, numericServiceIds), eq2(services.isActive, true)));
    if (selectedServices.length === 0) {
      return res.status(400).json({ error: "Selected services are no longer available." });
    }
    const totalDurationMinutes = selectedServices.reduce(
      (sum, s) => sum + (s.durationMinutes || 45),
      0
    );
    const estimatedTotal = selectedServices.reduce((sum, s) => sum + (s.startingPrice || 0), 0);
    const settings = await getSalonSettings();
    const created = await db.transaction(async (tx) => {
      const availability = await computeAvailability({
        date: appointmentDate,
        durationMinutes: totalDurationMinutes,
        staffId: parsedStaffId
      });
      if (availability.closed) {
        throw new Error(availability.closedReason || "Salon is closed on this date.");
      }
      const matchingSlot = availability.slots.find((s) => s.startTime === startTime);
      if (!matchingSlot || !matchingSlot.available) {
        throw new Error(
          "This time slot is no longer available. Please choose another available time."
        );
      }
      const duplicateCheck = await tx.select({ id: appointments.id }).from(appointments).where(
        and2(
          eq2(appointments.customerPhone, phoneDigits),
          eq2(appointments.appointmentDate, appointmentDate),
          eq2(appointments.startTime, startTime),
          inArray2(appointments.status, ["Pending", "Confirmed"])
        )
      ).limit(1);
      if (duplicateCheck.length > 0) {
        throw new Error("An appointment for this mobile number and time slot already exists.");
      }
      const endTime = minutesToTime(timeToMinutes(startTime) + totalDurationMinutes);
      let bookingCode = generateBookingCode();
      for (let attempt = 0; attempt < 4; attempt++) {
        const existingCode = await tx.select({ id: appointments.id }).from(appointments).where(eq2(appointments.bookingCode, bookingCode)).limit(1);
        if (existingCode.length === 0) break;
        bookingCode = generateBookingCode();
      }
      const [appt] = await tx.insert(appointments).values({
        bookingCode,
        customerName: customerName.trim(),
        customerPhone: phoneDigits,
        customerEmail: typeof customerEmail === "string" ? customerEmail.trim() : "",
        notes: typeof notes === "string" ? notes.trim() : "",
        appointmentDate,
        startTime,
        endTime,
        totalDurationMinutes,
        estimatedTotal,
        staffId: parsedStaffId,
        offerId: parsedOfferId,
        status: "Pending",
        paymentMethod: "Pay at Salon",
        paymentStatus: "Unpaid",
        amountPaid: 0
      }).returning();
      await tx.insert(appointmentServices).values(
        selectedServices.map((s) => ({
          appointmentId: appt.id,
          serviceId: s.id,
          serviceName: s.name,
          priceSnapshot: s.startingPrice || 0,
          durationSnapshot: s.durationMinutes
        }))
      );
      return appt;
    });
    const fullAppt = await getAppointmentByCode(created.bookingCode);
    const servicesText = selectedServices.map((s) => s.name).join(", ");
    const clickToChatUrl = buildWhatsAppConfirmationLink({
      salonWhatsappNumber: settings.whatsappNumber,
      bookingCode: created.bookingCode,
      customerName: created.customerName,
      date: created.appointmentDate,
      timeLabel: formatTime12h(created.startTime),
      servicesText
    });
    res.status(201).json({
      appointment: fullAppt,
      databaseConfigured: true,
      notifications: {
        whatsapp: { clickToChatUrl }
      }
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to complete booking.";
    res.status(400).json({ error: message });
  }
});
app.get("/api/appointments/:bookingCode", async (req, res) => {
  try {
    const code = req.params.bookingCode.trim().toUpperCase();
    if (!isDatabaseConfigured()) {
      const localAppt = fallbackAppointments.find((a) => a.bookingCode === code);
      if (!localAppt) {
        return res.status(404).json({ error: "Booking not found." });
      }
      return res.json({
        appointment: localAppt,
        settings: {
          salonName: FALLBACK_CATALOG.settings.salonName,
          addressLine: FALLBACK_CATALOG.settings.addressLine,
          phone: FALLBACK_CATALOG.settings.phone,
          whatsappNumber: FALLBACK_CATALOG.settings.whatsappNumber
        }
      });
    }
    const appt = await getAppointmentByCode(code);
    if (!appt) {
      return res.status(404).json({ error: "Booking not found." });
    }
    const settings = await getSalonSettings();
    res.json({
      appointment: appt,
      settings: {
        salonName: settings.salonName,
        addressLine: settings.addressLine,
        phone: settings.phone,
        whatsappNumber: settings.whatsappNumber
      }
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch booking.";
    res.status(500).json({ error: message });
  }
});
app.post("/api/appointments/lookup", async (req, res) => {
  try {
    const code = String(req.body?.bookingCode || "").trim().toUpperCase();
    const phone = normalizePhone10(String(req.body?.customerPhone || ""));
    if (!code || phone.length !== 10) {
      return res.status(400).json({ error: "Enter your Booking ID and 10-digit mobile number." });
    }
    const appt = await getAppointmentByCode(code);
    if (!appt || normalizePhone10(appt.customerPhone) !== phone) {
      return res.status(404).json({ error: "No matching appointment found for these details." });
    }
    res.json({ appointment: appt });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Lookup failed.";
    res.status(500).json({ error: message });
  }
});
app.post("/api/appointments/:bookingCode/cancel", async (req, res) => {
  try {
    const code = req.params.bookingCode.trim().toUpperCase();
    const phone = normalizePhone10(String(req.body?.customerPhone || ""));
    const reason = String(req.body?.reason || "Cancelled by guest").trim();
    const appt = await getAppointmentByCode(code);
    if (!appt || normalizePhone10(appt.customerPhone) !== phone) {
      return res.status(404).json({ error: "Booking not found or mobile number does not match." });
    }
    if (["Completed", "Cancelled"].includes(appt.status)) {
      return res.status(400).json({ error: `Appointment is already ${appt.status}.` });
    }
    await db.update(appointments).set({ status: "Cancelled", cancellationReason: reason, updatedAt: /* @__PURE__ */ new Date() }).where(eq2(appointments.id, appt.id));
    const updated = await getAppointmentByCode(code);
    res.json({ appointment: updated });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to cancel booking.";
    res.status(500).json({ error: message });
  }
});
app.post("/api/appointments/:bookingCode/reschedule", async (req, res) => {
  try {
    const code = req.params.bookingCode.trim().toUpperCase();
    const phone = normalizePhone10(String(req.body?.customerPhone || ""));
    const newDate = String(req.body?.appointmentDate || "").trim();
    const newStartTime = String(req.body?.startTime || "").trim();
    const appt = await getAppointmentByCode(code);
    if (!appt || normalizePhone10(appt.customerPhone) !== phone) {
      return res.status(404).json({ error: "Booking not found or mobile number does not match." });
    }
    if (["Completed", "Cancelled"].includes(appt.status)) {
      return res.status(400).json({ error: `Cannot reschedule a ${appt.status} appointment.` });
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(newDate) || !/^\d{2}:\d{2}$/.test(newStartTime)) {
      return res.status(400).json({ error: "Please select a valid new date and time slot." });
    }
    const availability = await computeAvailability({
      date: newDate,
      durationMinutes: appt.totalDurationMinutes,
      staffId: appt.staffId
    });
    if (availability.closed) {
      return res.status(400).json({ error: availability.closedReason || "Salon closed on date." });
    }
    const slot = availability.slots.find((s) => s.startTime === newStartTime);
    if (!slot || !slot.available) {
      return res.status(400).json({ error: "Requested time slot is unavailable." });
    }
    const newEndTime = minutesToTime(timeToMinutes(newStartTime) + appt.totalDurationMinutes);
    await db.update(appointments).set({
      appointmentDate: newDate,
      startTime: newStartTime,
      endTime: newEndTime,
      status: "Pending",
      updatedAt: /* @__PURE__ */ new Date()
    }).where(eq2(appointments.id, appt.id));
    const updated = await getAppointmentByCode(code);
    res.json({ appointment: updated });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to reschedule booking.";
    res.status(500).json({ error: message });
  }
});
app.post("/api/inquiries", async (req, res) => {
  if (!isDatabaseConfigured()) {
    return res.status(503).json({
      error: "Database is not connected yet. Please add DATABASE_URL in Vercel Environment Variables or reach us on WhatsApp (+91 6263622745)."
    });
  }
  try {
    const { name, phone, email, subject, message } = req.body || {};
    if (!name || !phone || !message) {
      return res.status(400).json({ error: "Name, mobile number, and message are required." });
    }
    const saved = await createInquiry({
      name: String(name).trim(),
      phone: String(phone).trim(),
      email: email ? String(email).trim() : "",
      subject: subject ? String(subject).trim() : "General Inquiry",
      message: String(message).trim()
    });
    res.status(201).json({ inquiry: saved });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to submit inquiry.";
    res.status(500).json({ error: message });
  }
});
app.post("/api/testimonials", async (req, res) => {
  if (!isDatabaseConfigured()) {
    return res.status(503).json({
      error: "Database is not connected yet. Please add DATABASE_URL in Vercel Environment Variables to save guest reviews."
    });
  }
  try {
    const { customerName, serviceTaken, rating, review } = req.body || {};
    const cleanName = String(customerName || "").trim();
    const cleanReview = String(review || "").trim();
    const cleanService = String(serviceTaken || "").trim();
    const numericRating = Math.min(5, Math.max(1, Math.round(Number(rating) || 5)));
    if (cleanName.length < 2 || cleanName.length > 80) {
      return res.status(400).json({ error: "Please enter your name (2\u201380 characters)." });
    }
    if (cleanReview.length < 8 || cleanReview.length > 600) {
      return res.status(400).json({ error: "Please write a brief review (8\u2013600 characters)." });
    }
    const [created] = await db.insert(testimonials).values({
      customerName: cleanName,
      serviceTaken: cleanService.slice(0, 100),
      rating: numericRating,
      review: cleanReview,
      photoUrl: "",
      isPublished: true
    }).returning();
    res.status(201).json({ testimonial: created });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to submit review.";
    res.status(500).json({ error: message });
  }
});
app.get("/api/admin/me", (_req, res) => {
  res.json({ user: { id: 1, name: "Salon Admin", role: "admin" } });
});
app.get("/api/admin/overview", async (_req, res) => {
  const sendFallbackOverview = () => res.json({
    settings: FALLBACK_CATALOG.settings,
    appointments: fallbackAppointments,
    services: FALLBACK_CATALOG.services,
    staff: FALLBACK_CATALOG.staff,
    gallery: FALLBACK_CATALOG.gallery,
    offers: FALLBACK_CATALOG.offers,
    testimonials: FALLBACK_CATALOG.testimonials,
    blockedSlots: [],
    inquiries: [],
    integrations: {
      googleMapsConfigured: Boolean(process.env.VITE_GOOGLE_MAPS_API_KEY)
    },
    databaseConfigured: false
  });
  if (!isDatabaseConfigured()) {
    return sendFallbackOverview();
  }
  try {
    await ensureSeeded();
    const [
      settingsRows,
      allAppointments,
      allItems,
      allServices,
      allStaff,
      allGallery,
      allOffers,
      allTestimonials,
      allBlocked,
      allInquiries
    ] = await Promise.all([
      db.select().from(salonSettings).limit(1),
      db.select().from(appointments).orderBy(desc2(appointments.appointmentDate), asc2(appointments.startTime)),
      db.select().from(appointmentServices),
      db.select().from(services).orderBy(asc2(services.sortOrder), asc2(services.id)),
      db.select().from(staff).orderBy(asc2(staff.id)),
      db.select().from(galleryItems).orderBy(asc2(galleryItems.sortOrder), asc2(galleryItems.id)),
      db.select().from(offers).orderBy(desc2(offers.id)),
      db.select().from(testimonials).orderBy(desc2(testimonials.id)),
      db.select().from(blockedSlots).orderBy(asc2(blockedSlots.blockDate)),
      db.select().from(inquiries).orderBy(desc2(inquiries.createdAt))
    ]);
    const itemsByAppt = /* @__PURE__ */ new Map();
    for (const item of allItems) {
      const list = itemsByAppt.get(item.appointmentId) || [];
      list.push(item);
      itemsByAppt.set(item.appointmentId, list);
    }
    const enrichedAppointments = allAppointments.map((a) => ({
      ...a,
      items: itemsByAppt.get(a.id) || []
    }));
    res.json({
      settings: settingsRows[0] || FALLBACK_CATALOG.settings,
      appointments: enrichedAppointments,
      services: allServices,
      staff: allStaff,
      gallery: allGallery,
      offers: allOffers,
      testimonials: allTestimonials,
      blockedSlots: allBlocked,
      inquiries: allInquiries,
      integrations: {
        googleMapsConfigured: Boolean(process.env.VITE_GOOGLE_MAPS_API_KEY)
      },
      databaseConfigured: true
    });
  } catch (error) {
    console.warn("Database unavailable for admin overview, returning fallback data:", error);
    return sendFallbackOverview();
  }
});
app.patch("/api/admin/appointments/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid appointment ID." });
    if (!isDatabaseConfigured()) {
      const idx = fallbackAppointments.findIndex((a) => a.id === id);
      if (idx === -1) return res.status(404).json({ error: "Appointment not found." });
      const b = req.body || {};
      fallbackAppointments[idx] = {
        ...fallbackAppointments[idx],
        status: b.status || fallbackAppointments[idx].status,
        paymentStatus: b.paymentStatus || fallbackAppointments[idx].paymentStatus
      };
      return res.json({ appointment: fallbackAppointments[idx] });
    }
    const existingRows = await db.select().from(appointments).where(eq2(appointments.id, id)).limit(1);
    if (existingRows.length === 0) return res.status(404).json({ error: "Appointment not found." });
    const existing = existingRows[0];
    const {
      status,
      staffId,
      appointmentDate,
      startTime,
      paymentStatus,
      amountPaid,
      cancellationReason
    } = req.body || {};
    const nextDate = appointmentDate || existing.appointmentDate;
    const nextStart = startTime || existing.startTime;
    const nextEnd = startTime && startTime !== existing.startTime ? minutesToTime(timeToMinutes(startTime) + existing.totalDurationMinutes) : existing.endTime;
    const [updated] = await db.update(appointments).set({
      status: status || existing.status,
      staffId: staffId === void 0 ? existing.staffId : staffId ? Number(staffId) : null,
      appointmentDate: nextDate,
      startTime: nextStart,
      endTime: nextEnd,
      paymentStatus: paymentStatus || existing.paymentStatus,
      amountPaid: amountPaid !== void 0 ? Number(amountPaid) : existing.amountPaid,
      cancellationReason: cancellationReason !== void 0 ? String(cancellationReason) : existing.cancellationReason,
      updatedAt: /* @__PURE__ */ new Date()
    }).where(eq2(appointments.id, id)).returning();
    res.json({ appointment: updated });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update appointment.";
    res.status(500).json({ error: message });
  }
});
app.post("/api/admin/services", async (req, res) => {
  try {
    const {
      name,
      category,
      shortDescription,
      fullDescription,
      startingPrice,
      durationMinutes,
      imageUrl,
      highlights,
      isFeatured,
      isActive,
      sortOrder
    } = req.body || {};
    if (!name || !category || !shortDescription) {
      return res.status(400).json({ error: "Name, category, and short description are required." });
    }
    const baseSlug = slugify(String(name)) || `service-${Date.now()}`;
    const [created] = await db.insert(services).values({
      slug: `${baseSlug}-${crypto.randomInt(100, 999)}`,
      name: String(name).trim(),
      category: String(category).trim(),
      shortDescription: String(shortDescription).trim(),
      fullDescription: String(fullDescription || shortDescription).trim(),
      startingPrice: startingPrice === "" || startingPrice === null || startingPrice === void 0 ? null : Number(startingPrice),
      durationMinutes: Math.max(15, Number(durationMinutes) || 45),
      imageUrl: String(imageUrl || "").trim() || "/src/assets/images/service_hair_styling_1795784938906.jpg",
      highlights: Array.isArray(highlights) ? highlights : [],
      isFeatured: Boolean(isFeatured),
      isActive: isActive !== false,
      sortOrder: Number(sortOrder) || 99
    }).returning();
    res.status(201).json({ service: created });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create service.";
    res.status(500).json({ error: message });
  }
});
app.patch("/api/admin/services/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const {
      name,
      category,
      shortDescription,
      fullDescription,
      startingPrice,
      durationMinutes,
      imageUrl,
      highlights,
      isFeatured,
      isActive,
      sortOrder
    } = req.body || {};
    const updateData = { updatedAt: /* @__PURE__ */ new Date() };
    if (name !== void 0) updateData.name = String(name).trim();
    if (category !== void 0) updateData.category = String(category).trim();
    if (shortDescription !== void 0) updateData.shortDescription = String(shortDescription).trim();
    if (fullDescription !== void 0) updateData.fullDescription = String(fullDescription).trim();
    if (startingPrice !== void 0) {
      updateData.startingPrice = startingPrice === "" || startingPrice === null ? null : Number(startingPrice);
    }
    if (durationMinutes !== void 0) {
      updateData.durationMinutes = Math.max(15, Number(durationMinutes) || 45);
    }
    if (imageUrl !== void 0) updateData.imageUrl = String(imageUrl).trim();
    if (Array.isArray(highlights)) updateData.highlights = highlights;
    if (isFeatured !== void 0) updateData.isFeatured = Boolean(isFeatured);
    if (isActive !== void 0) updateData.isActive = Boolean(isActive);
    if (sortOrder !== void 0) updateData.sortOrder = Number(sortOrder) || 0;
    const [updated] = await db.update(services).set(updateData).where(eq2(services.id, id)).returning();
    if (!updated) return res.status(404).json({ error: "Service not found." });
    res.json({ service: updated });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update service.";
    res.status(500).json({ error: message });
  }
});
app.delete("/api/admin/services/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(services).where(eq2(services.id, id));
    res.json({ deleted: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to delete service.";
    res.status(500).json({ error: message });
  }
});
app.post("/api/admin/staff", async (req, res) => {
  try {
    const { name, roleTitle, specialization, bio, photoUrl, workingDays, startTime, endTime, isAvailable } = req.body || {};
    if (!name || !roleTitle || !specialization) {
      return res.status(400).json({ error: "Name, role title, and specialization are required." });
    }
    const [created] = await db.insert(staff).values({
      name: String(name).trim(),
      roleTitle: String(roleTitle).trim(),
      specialization: String(specialization).trim(),
      bio: String(bio || "").trim(),
      photoUrl: String(photoUrl || "").trim(),
      workingDays: Array.isArray(workingDays) ? workingDays.map(Number) : [1, 2, 3, 4, 5, 6],
      startTime: String(startTime || "10:00"),
      endTime: String(endTime || "20:30"),
      isAvailable: isAvailable !== false
    }).returning();
    res.status(201).json({ staff: created });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create staff profile.";
    res.status(500).json({ error: message });
  }
});
app.patch("/api/admin/staff/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { name, roleTitle, specialization, bio, photoUrl, workingDays, startTime, endTime, isAvailable } = req.body || {};
    const updateData = {};
    if (name !== void 0) updateData.name = String(name).trim();
    if (roleTitle !== void 0) updateData.roleTitle = String(roleTitle).trim();
    if (specialization !== void 0) updateData.specialization = String(specialization).trim();
    if (bio !== void 0) updateData.bio = String(bio).trim();
    if (photoUrl !== void 0) updateData.photoUrl = String(photoUrl).trim();
    if (Array.isArray(workingDays)) updateData.workingDays = workingDays.map(Number);
    if (startTime !== void 0) updateData.startTime = String(startTime);
    if (endTime !== void 0) updateData.endTime = String(endTime);
    if (isAvailable !== void 0) updateData.isAvailable = Boolean(isAvailable);
    const [updated] = await db.update(staff).set(updateData).where(eq2(staff.id, id)).returning();
    if (!updated) return res.status(404).json({ error: "Staff member not found." });
    res.json({ staff: updated });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update staff.";
    res.status(500).json({ error: message });
  }
});
app.delete("/api/admin/staff/:id", async (req, res) => {
  try {
    await db.delete(staff).where(eq2(staff.id, Number(req.params.id)));
    res.json({ deleted: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to delete staff.";
    res.status(500).json({ error: message });
  }
});
app.post("/api/admin/gallery", async (req, res) => {
  try {
    const { title, category, caption, imageUrl, beforeImageUrl, isBeforeAfter, isActive } = req.body || {};
    if (!title || !category || !imageUrl) {
      return res.status(400).json({ error: "Title, category, and image URL are required." });
    }
    const [created] = await db.insert(galleryItems).values({
      title: String(title).trim(),
      category: String(category).trim(),
      caption: String(caption || "").trim(),
      imageUrl: String(imageUrl).trim(),
      beforeImageUrl: beforeImageUrl ? String(beforeImageUrl).trim() : null,
      isBeforeAfter: Boolean(isBeforeAfter),
      isActive: isActive !== false
    }).returning();
    res.status(201).json({ item: created });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to add gallery image.";
    res.status(500).json({ error: message });
  }
});
app.delete("/api/admin/gallery/:id", async (req, res) => {
  try {
    await db.delete(galleryItems).where(eq2(galleryItems.id, Number(req.params.id)));
    res.json({ deleted: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to delete gallery item.";
    res.status(500).json({ error: message });
  }
});
app.post("/api/admin/offers", async (req, res) => {
  try {
    const { title, offerType, description, discountLabel, promoCode, validUntil, imageUrl, isActive } = req.body || {};
    if (!title || !offerType || !description || !discountLabel) {
      return res.status(400).json({ error: "Title, type, discount label, and description are required." });
    }
    const [created] = await db.insert(offers).values({
      title: String(title).trim(),
      offerType: String(offerType).trim(),
      description: String(description).trim(),
      discountLabel: String(discountLabel).trim(),
      promoCode: String(promoCode || "").trim().toUpperCase(),
      validUntil: String(validUntil || "").trim(),
      imageUrl: String(imageUrl || "").trim() || "/src/assets/images/salon_reception_desk_1795798282584.jpg",
      isActive: isActive !== false
    }).returning();
    res.status(201).json({ offer: created });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create offer.";
    res.status(500).json({ error: message });
  }
});
app.patch("/api/admin/offers/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { title, offerType, description, discountLabel, promoCode, validUntil, imageUrl, isActive } = req.body || {};
    const updateData = {};
    if (title !== void 0) updateData.title = String(title).trim();
    if (offerType !== void 0) updateData.offerType = String(offerType).trim();
    if (description !== void 0) updateData.description = String(description).trim();
    if (discountLabel !== void 0) updateData.discountLabel = String(discountLabel).trim();
    if (promoCode !== void 0) updateData.promoCode = String(promoCode).trim().toUpperCase();
    if (validUntil !== void 0) updateData.validUntil = String(validUntil).trim();
    if (imageUrl !== void 0) updateData.imageUrl = String(imageUrl).trim();
    if (isActive !== void 0) updateData.isActive = Boolean(isActive);
    const [updated] = await db.update(offers).set(updateData).where(eq2(offers.id, id)).returning();
    if (!updated) return res.status(404).json({ error: "Offer not found." });
    res.json({ offer: updated });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update offer.";
    res.status(500).json({ error: message });
  }
});
app.delete("/api/admin/offers/:id", async (req, res) => {
  try {
    await db.delete(offers).where(eq2(offers.id, Number(req.params.id)));
    res.json({ deleted: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to delete offer.";
    res.status(500).json({ error: message });
  }
});
app.post("/api/admin/testimonials", async (req, res) => {
  try {
    const { customerName, serviceTaken, rating, review, photoUrl, isPublished } = req.body || {};
    if (!customerName || !review) {
      return res.status(400).json({ error: "Customer name and review text are required." });
    }
    const [created] = await db.insert(testimonials).values({
      customerName: String(customerName).trim(),
      serviceTaken: String(serviceTaken || "").trim(),
      rating: Math.min(5, Math.max(1, Number(rating) || 5)),
      review: String(review).trim(),
      photoUrl: String(photoUrl || "").trim(),
      isPublished: isPublished !== false
    }).returning();
    res.status(201).json({ testimonial: created });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to add testimonial.";
    res.status(500).json({ error: message });
  }
});
app.patch("/api/admin/testimonials/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { customerName, serviceTaken, rating, review, photoUrl, isPublished } = req.body || {};
    const updateData = {};
    if (customerName !== void 0) updateData.customerName = String(customerName).trim();
    if (serviceTaken !== void 0) updateData.serviceTaken = String(serviceTaken).trim();
    if (rating !== void 0) updateData.rating = Math.min(5, Math.max(1, Number(rating) || 5));
    if (review !== void 0) updateData.review = String(review).trim();
    if (photoUrl !== void 0) updateData.photoUrl = String(photoUrl).trim();
    if (isPublished !== void 0) updateData.isPublished = Boolean(isPublished);
    const [updated] = await db.update(testimonials).set(updateData).where(eq2(testimonials.id, id)).returning();
    if (!updated) return res.status(404).json({ error: "Testimonial not found." });
    res.json({ testimonial: updated });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update testimonial.";
    res.status(500).json({ error: message });
  }
});
app.delete("/api/admin/testimonials/:id", async (req, res) => {
  try {
    await db.delete(testimonials).where(eq2(testimonials.id, Number(req.params.id)));
    res.json({ deleted: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to delete testimonial.";
    res.status(500).json({ error: message });
  }
});
app.post("/api/admin/blocked-slots", async (req, res) => {
  try {
    const { blockDate, isFullDay, startTime, endTime, staffId, reason } = req.body || {};
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(blockDate || ""))) {
      return res.status(400).json({ error: "Valid date (YYYY-MM-DD) is required." });
    }
    const [created] = await db.insert(blockedSlots).values({
      blockDate,
      isFullDay: Boolean(isFullDay),
      startTime: isFullDay ? null : String(startTime || "10:00"),
      endTime: isFullDay ? null : String(endTime || "12:00"),
      staffId: staffId ? Number(staffId) : null,
      reason: String(reason || "").trim()
    }).returning();
    res.status(201).json({ blockedSlot: created });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create blocked slot.";
    res.status(500).json({ error: message });
  }
});
app.delete("/api/admin/blocked-slots/:id", async (req, res) => {
  try {
    await db.delete(blockedSlots).where(eq2(blockedSlots.id, Number(req.params.id)));
    res.json({ deleted: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to remove blocked slot.";
    res.status(500).json({ error: message });
  }
});
app.patch("/api/admin/inquiries/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { status } = req.body || {};
    const [updated] = await db.update(inquiries).set({ status: String(status || "Replied") }).where(eq2(inquiries.id, id)).returning();
    if (!updated) return res.status(404).json({ error: "Inquiry not found." });
    res.json({ inquiry: updated });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update inquiry.";
    res.status(500).json({ error: message });
  }
});
app.put("/api/admin/settings", async (req, res) => {
  try {
    const current = await getSalonSettings();
    const b = req.body || {};
    const [updated] = await db.update(salonSettings).set({
      salonName: b.salonName ?? current.salonName,
      tagline: b.tagline ?? current.tagline,
      addressLine: b.addressLine ?? current.addressLine,
      city: b.city ?? current.city,
      state: b.state ?? current.state,
      pincode: b.pincode ?? current.pincode,
      latitude: b.latitude !== void 0 ? Number(b.latitude) : current.latitude,
      longitude: b.longitude !== void 0 ? Number(b.longitude) : current.longitude,
      phone: b.phone ?? current.phone,
      whatsappNumber: b.whatsappNumber ?? current.whatsappNumber,
      email: b.email ?? current.email,
      instagramUrl: b.instagramUrl ?? current.instagramUrl,
      facebookUrl: b.facebookUrl ?? current.facebookUrl,
      openingTime: b.openingTime ?? current.openingTime,
      closingTime: b.closingTime ?? current.closingTime,
      weeklyHolidays: Array.isArray(b.weeklyHolidays) ? b.weeklyHolidays.map(Number) : current.weeklyHolidays,
      bufferMinutes: b.bufferMinutes !== void 0 ? Number(b.bufferMinutes) : current.bufferMinutes,
      slotIntervalMinutes: b.slotIntervalMinutes !== void 0 ? Number(b.slotIntervalMinutes) : current.slotIntervalMinutes,
      allowStylistSelection: b.allowStylistSelection !== void 0 ? Boolean(b.allowStylistSelection) : current.allowStylistSelection,
      advancePaymentPercent: b.advancePaymentPercent !== void 0 ? Number(b.advancePaymentPercent) : current.advancePaymentPercent,
      updatedAt: /* @__PURE__ */ new Date()
    }).where(eq2(salonSettings.id, current.id)).returning();
    res.json({ settings: updated });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update settings.";
    res.status(500).json({ error: message });
  }
});
async function startServer() {
  const port = Number(process.env.PORT) || 3e3;
  if (process.env.NODE_ENV !== "production") {
    const vitePkg = ["vi", "te"].join("");
    const { createServer: createViteServer } = await import(vitePkg);
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      const indexFile = path.join(distPath, "index.html");
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send("Build not found.");
      }
    });
  }
  app.listen(port, "0.0.0.0", () => {
    console.log(`Shree ji Unisex Salon server running on http://0.0.0.0:${port}`);
  });
}
if (!process.env.VERCEL && !process.env.AWS_LAMBDA_FUNCTION_NAME) {
  startServer();
}
var server_default = app;
export {
  server_default as default
};
