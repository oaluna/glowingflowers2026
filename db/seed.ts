import { drizzle } from "drizzle-orm/mysql2";
import { createConnection } from "mysql2/promise";
import * as schema from "./schema";
import { env } from "../api/lib/env";
import process from "node:process";

// Product data from the JSON file
const productsData = [
 {
      "category": "Anytime & Any Occasion",
      "description": "A floral design inspired by sophisticated, diversity, and energy of modern metropolitan lifestyle. A blend of elegance with artistic edge, combining seasonal blooms wrapped beautifully. It is a reflection of the spirit of the big city li festyle.",
      "id": "0",
      "imgUrl": "https://ik.imagekit.io/glowingflowers/the-cosmopolitan-bouquet",
      "name": "The Cosmopolitan Bouquet",
      "price": 79
    },
    {
      "category": "Anytime & Any Occasion",
      "description": "The arrangement with layered textures, sculptural movement and refined floral composition. The floral arrangement transforms a table decor into a modern landscape of living art.",
      "id": "1",
      "imgUrl": "https://ik.imagekit.io/glowingflowers/city-centerpiece",
      "name": "City Centerpiece",
      "price": 59
    },
    {
      "category": "Anytime & Any Occasion",
      "description": "Its flower arrangement includes balance, elegance, with bold creativity combining luxurious blooms, modern color pallets and natural elements to create design to feel both timeless and fashion forward as ideally for modern interior design.",
      "id": "2",
      "imgUrl": "https://ik.imagekit.io/glowingflowers/metropolitan",
      "name": "Metropolitan",
      "price": 109
    },
    {
      "category": "Special Made to Order",
      "description": "A bouquet that becomes an expression of the beauty in motion, movement, story telling as result beauty that lives, breathes, and leaves a lasting impression.",
      "id": "4",
      "imgUrl": "https://ik.imagekit.io/glowingflowers/the-art-of-bouquet",
      "name": "The Art of Bouquet",
      "price": 225
    },
    {
      "category": "Special Made to Order",
      "description": "The floral composition arrangement is inspired by the rhythm, energy, sacred movement and vibrant beauty of Balinese culture. The design celebrates the lush landscape of Bali where tropical flowers bloom in rich color, bold texture such as Heliconia, Orchids, Antherium, Ginger Flowers, Cushion button and cascading foliage come together in dynamic flows.",
      "id": "5",
      "imgUrl": "https://ik.imagekit.io/glowingflowers/tropical-bali-dance",
      "name": "Tropical Bali Dance",
      "price": 179
    },
    {
      "category": "New Arrangements",
      "description": "Contemporary floral arrangement.",
      "id": "7",
      "imgUrl": "https://ik.imagekit.io/glowingflowers/modern-contemporary",
      "name": "Contemporary",
      "price": 179
    },
    {
      "category": "Special Made to Order",
      "description": "An elegant, refined composition built around the graceful beauty of moth orchids with succulents and ornaments to feel airy, sculptural, and often designed to bring a sense of calm luxury into any space.",
      "id": "8",
      "imgUrl": "https://ik.imagekit.io/glowingflowers/modern-contemporary",
      "name": "Phalaenopsis Orchids",
      "price": 149
    },
    {
      "category": "Events",
      "description": "Comprehensive wedding floral package with bridal and bridesmaid bouquets, centerpieces, and a welcome arrangement.",
      "id": "9",
      "imgUrl": "https://ik.imagekit.io/glowingflowers/wedding-package",
      "name": "Wedding Package",
      "price": 1750
    },
    {
      "category": "Events",
      "description": "Respectful funeral package including a half cascade, 2 praying table arrangements, and 1 cross photo frame.",
      "id": "10",
      "imgUrl": "https://ik.imagekit.io/glowingflowers/funeral-package",
      "name": "Funeral Package",
      "price": 2250
    },
    {
      "category": "New Arrangements",
      "description": "Soft yellow, buttery creams, and golden tones come together in a light, airy composition that feels like morning sunlight. The bouquet captures the effortless beauty of nature in its most joyful state. In floral form such as Sun Flower, Chamomile, Yellow Roses, Daisies, Chrysanthemum and yellow grasses blend organically.",
      "id": "11",
      "imgUrl": "https://ik.imagekit.io/glowingflowers/mellow-yellow",
      "name": "Yellow Meadow Bouquet",
      "price": 89
    },
    {
      "category": "Special Made To Order",
      "description": "A custom made floral arrangement especially for your favorite, preference and something more personal than standard arrangement. It’s designed to feel elevated, artistic and customizable.",
      "id": "12",
      "imgUrl": "https://ik.imagekit.io/glowingflowers/special-order",
      "name": "Special Order Arrangement",
      "price": 200
    }
];

async function seed() {
  console.log("Seeding database...");

  const connection = await createConnection(env.databaseUrl);
  const db = drizzle(connection, { schema, mode: "planetscale" });

  // Clear existing products
  await db.delete(schema.products);
  console.log("Cleared existing products");

  // Insert all products
  for (const product of productsData) {
    await db.insert(schema.products).values({
      name: product.name,
      description: product.description,
      price: String(product.price),
      category: product.category,
      imgUrl: product.imgUrl,
    });
    console.log(`Inserted: ${product.name}`);
  }

  console.log("Seeding complete!");
  await connection.end();
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
