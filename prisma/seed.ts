import { PrismaClient } from '../src/generated/prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! })
const prisma = new PrismaClient({ adapter })

function slug(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

const products = [
  // Surface Cleaners
  {
    name: 'Pro-Grade All-Purpose Cleaner',
    description: 'Concentrated multi-surface cleaner. Safe on tiles, benchtops, bathrooms and kitchens. Leaves a fresh citrus scent.',
    longDescription: 'Our go-to daily cleaner. Dilute 1:10 for light cleaning or 1:5 for heavy-duty jobs. Biodegradable formula, safe for septic systems.',
    price: 18.95,
    compareAtPrice: 24.95,
    category: 'Surface Cleaners',
    sku: 'SC-APC-5L',
    inventory: 48,
    featured: true,
    unit: 'per bottle',
    volume: '5L',
    tags: ['all-purpose', 'concentrate', 'citrus'],
  },
  {
    name: 'Heavy-Duty Degreaser',
    description: 'Industrial-strength degreaser for kitchens, workshops and commercial spaces. Cuts through grease fast.',
    price: 22.50,
    category: 'Surface Cleaners',
    sku: 'SC-DEG-5L',
    inventory: 30,
    featured: false,
    unit: 'per bottle',
    volume: '5L',
    tags: ['degreaser', 'industrial', 'kitchen'],
  },
  {
    name: 'Bathroom & Tile Spray',
    description: 'Removes soap scum, hard water stains and mildew from tiles, glass and fixtures. Ready to use.',
    price: 9.95,
    category: 'Surface Cleaners',
    sku: 'SC-BAT-750ML',
    inventory: 80,
    featured: false,
    unit: 'per bottle',
    volume: '750ml',
    tags: ['bathroom', 'tiles', 'mildew'],
  },
  {
    name: 'Glass & Mirror Cleaner',
    description: 'Streak-free formula for glass, mirrors and stainless steel. Ammonia-free, dries instantly.',
    price: 7.50,
    category: 'Surface Cleaners',
    sku: 'SC-GLS-500ML',
    inventory: 60,
    featured: false,
    unit: 'per bottle',
    volume: '500ml',
    tags: ['glass', 'mirrors', 'streak-free'],
  },

  // Disinfectants
  {
    name: 'Hospital-Grade Disinfectant',
    description: 'TGA-registered disinfectant. Kills 99.9% of bacteria and viruses. Used in our commercial cleaning jobs.',
    price: 32.00,
    compareAtPrice: 38.00,
    category: 'Disinfectants',
    sku: 'DIS-HG-5L',
    inventory: 25,
    featured: true,
    unit: 'per bottle',
    volume: '5L',
    tags: ['hospital-grade', 'TGA', 'antibacterial'],
  },
  {
    name: 'Disinfectant Spray 750ml',
    description: 'Ready-to-use disinfectant spray for high-touch surfaces. Fast-acting, no rinse required.',
    price: 11.95,
    category: 'Disinfectants',
    sku: 'DIS-SPR-750ML',
    inventory: 120,
    featured: false,
    unit: 'per bottle',
    volume: '750ml',
    tags: ['spray', 'ready-to-use', 'antibacterial'],
  },
  {
    name: 'Sanitising Hand Gel',
    description: '70% ethanol hand sanitiser. Kills 99.99% of germs without water. Fast-drying, non-sticky.',
    price: 6.95,
    category: 'Disinfectants',
    sku: 'DIS-HND-500ML',
    inventory: 200,
    featured: false,
    unit: 'per bottle',
    volume: '500ml',
    tags: ['hand sanitiser', 'ethanol', 'hygiene'],
  },

  // Floor Care
  {
    name: 'Neutral Floor Cleaner',
    description: 'pH-neutral cleaner safe for timber, vinyl, tiles and polished concrete. No residue, no streaks.',
    price: 24.95,
    category: 'Floor Care',
    sku: 'FL-NEU-5L',
    inventory: 35,
    featured: true,
    unit: 'per bottle',
    volume: '5L',
    tags: ['floors', 'neutral', 'timber', 'vinyl'],
  },
  {
    name: 'Floor Stripper',
    description: 'Removes old wax and floor finish quickly. Strong formula for commercial and industrial floors.',
    price: 28.50,
    category: 'Floor Care',
    sku: 'FL-STR-5L',
    inventory: 15,
    featured: false,
    unit: 'per bottle',
    volume: '5L',
    tags: ['floor stripper', 'wax removal', 'commercial'],
  },
  {
    name: 'Floor Polish & Sealer',
    description: 'Acrylic floor polish that protects and shines hard floors. Builds up to a high-gloss finish.',
    price: 34.00,
    category: 'Floor Care',
    sku: 'FL-POL-5L',
    inventory: 20,
    featured: false,
    unit: 'per bottle',
    volume: '5L',
    tags: ['floor polish', 'sealer', 'gloss'],
  },

  // Consumables
  {
    name: 'Microfibre Cloths (Pack of 10)',
    description: 'Premium GSM microfibre cloths. Highly absorbent, machine washable up to 60°C. Used by our team daily.',
    price: 19.95,
    compareAtPrice: 24.95,
    category: 'Consumables',
    sku: 'CON-MFC-10PK',
    inventory: 75,
    featured: true,
    unit: 'pack of 10',
    volume: null,
    tags: ['microfibre', 'cloths', 'washable'],
  },
  {
    name: 'Heavy-Duty Scrubbing Pads (12 Pack)',
    description: 'Non-scratch green scrubbing pads for tough grease and grime. Suitable for most surfaces.',
    price: 12.50,
    category: 'Consumables',
    sku: 'CON-SCR-12PK',
    inventory: 90,
    featured: false,
    unit: 'pack of 12',
    volume: null,
    tags: ['scrubbing pads', 'scourer', 'non-scratch'],
  },
  {
    name: 'Bin Liners 80L (100 Pack)',
    description: 'Extra-strong 80L bin liners. Puncture resistant, fits most commercial bins.',
    price: 24.00,
    category: 'Consumables',
    sku: 'CON-BIN-80L',
    inventory: 50,
    featured: false,
    unit: 'pack of 100',
    volume: '80L',
    tags: ['bin liners', 'rubbish bags', 'heavy duty'],
  },
  {
    name: 'Paper Hand Towels (Case of 16)',
    description: 'Soft, 2-ply paper hand towels. Z-fold for easy dispensing. Compatible with most dispensers.',
    price: 38.00,
    category: 'Consumables',
    sku: 'CON-PAP-CASE',
    inventory: 40,
    featured: false,
    unit: 'case of 16 rolls',
    volume: null,
    tags: ['paper towels', 'hand towels', 'z-fold'],
  },

  // Specialty
  {
    name: 'Stainless Steel Polish',
    description: 'Cleans, shines and protects stainless steel surfaces. Leaves a fingerprint-resistant coating.',
    price: 13.95,
    category: 'Specialty',
    sku: 'SP-SS-500ML',
    inventory: 45,
    featured: false,
    unit: 'per bottle',
    volume: '500ml',
    tags: ['stainless steel', 'polish', 'fingerprint'],
  },
  {
    name: 'Carpet Spot Remover',
    description: 'Fast-acting spot treatment for coffee, wine, grease and organic stains on carpet and upholstery.',
    price: 14.95,
    category: 'Specialty',
    sku: 'SP-CAR-500ML',
    inventory: 55,
    featured: false,
    unit: 'per bottle',
    volume: '500ml',
    tags: ['carpet', 'stain remover', 'upholstery'],
  },
  {
    name: 'Odour Neutraliser Spray',
    description: 'Eliminates odours at the source rather than masking them. Safe for fabric, carpet and hard surfaces.',
    price: 11.50,
    category: 'Specialty',
    sku: 'SP-ODR-750ML',
    inventory: 65,
    featured: false,
    unit: 'per bottle',
    volume: '750ml',
    tags: ['odour', 'deodoriser', 'neutraliser'],
  },
]

async function main() {
  console.log('Seeding products...')

  for (const p of products) {
    await prisma.product.upsert({
      where: { sku: p.sku },
      update: {},
      create: {
        name: p.name,
        slug: slug(p.name),
        description: p.description,
        longDescription: p.longDescription ?? null,
        price: p.price,
        compareAtPrice: p.compareAtPrice ?? null,
        images: [],
        category: p.category,
        sku: p.sku,
        inventory: p.inventory,
        isActive: true,
        featured: p.featured,
        unit: p.unit ?? null,
        volume: p.volume ?? null,
        tags: p.tags,
      },
    })
  }

  console.log(`✓ Seeded ${products.length} products`)
}

main()
  .catch(e => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
