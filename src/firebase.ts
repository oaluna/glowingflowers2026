import { getAuth } from "firebase/auth";
const firebaseConfig = {
  apiKey: "AIzaSyC8NmJMIkLNbVIn8pjWuEYkmgzpTb3vTHk",
  authDomain: "glowing-flower-dc00b.firebaseapp.com",
  databaseURL: "https://glowing-flower-dc00b-default-rtdb.firebaseio.com",
  projectId: "glowing-flower-dc00b",
  storageBucket: "glowing-flower-dc00b.firebasestorage.app",
  messagingSenderId: "549979508222",
  appId: "1:549979508222:web:2a9baf7fbaaa2538cb44af",
  measurementId: "G-6ZWY9975JX"
};

async function addProductsToRealtimeDatabase(productsData) {
  const auth = getAuth();
  const user = auth.currentUser;

  if (user) {
    const idToken = await user.getIdToken();
    const databaseUrl = 'https://glowing-flower-dc00b-default-rtdb.firebaseio.com';
    const path = '/products.json'; // Target the products node
    const url = `${databaseUrl}${path}?auth=${idToken}`;

    // Transform the array into an object with product IDs as keys
    const productsObject = productsData.reduce((acc, product) => {
      acc[product.id] = product;
      return acc;
    }, {});

    try {
      const response = await fetch(url, {
        method: 'POST', // or 'POST' if you want to push individual products with generated keys
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(productsObject),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Error adding products:', errorData);
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const responseData = await response.json();
      console.log('Products added successfully:', responseData);
      return responseData;

    } catch (error) {
      console.error('Failed to add products to Realtime Database:', error);
      throw error;
    }
  } else {
    console.warn('No authenticated user found. Cannot write to products node.');
    // Handle the case where no user is signed in.
  }
}

// Your JSON data
const productsArray = [
  {
    "id": "0",
    "category": "Anytime & Any Occasion",
    "description": "A floral design inspired by sophisticated, diversity, and energy of modern metropolitan lifestyle. A blend of elegance with artistic edge, combining seasonal blooms wrapped beautifully. It is a reflection of the spirit of the big city lifestyle.",
    "imgUrl": "https://ik.imagekit.io/glowingflowers/the-cosmopolitan-bouquet",
    "name": "The Cosmopolitan Bouquet",
    "price": 79
  },
  {
    "id": "1",
    "category": "Anytime & Any Occasion",
    "description": "The arrangement with layered textures, sculptural movement and refined floral composition. The floral arrangement transforms a table decor into a modern landscape of living art.",
    "imgUrl": "https://ik.imagekit.io/glowingflowers/city-centerpiece",
    "name": "City Centerpiece",
    "price": 59
  },
  {
    "id": "2",
    "category": "Anytime & Any Occasion",
    "description": "Its flower arrangement includes balance, elegance, with bold creativity combining luxurious blooms, modern color pallets and natural elements to create design to feel both timeless and fashion forward as ideally for modern interior design.",
    "imgUrl": "https://ik.imagekit.io/glowingflowers/metropolitan",
    "name": "Metropolitan",
    "price": 109
  },
  {
    "id": "4",
    "category": "Special Made to Order",
    "description": "A bouquet that becomes an expression of the beauty in motion, movement, story telling as result beauty that lives, breathes, and leaves a lasting impression.",
    "imgUrl": "https://ik.imagekit.io/glowingflowers/the-art-of-bouquet",
    "name": "The Art of Bouquet",
    "price": 225
  },
  {
    "id": "5",
    "category": "Special Made to Order",
    "description": "The floral composition arrangement is inspired by the rhythm, energy, sacred movement and vibrant beauty of Balinese culture. The design celebrates the lush landscape of Bali where tropical flowers bloom in rich color, bold texture such as Heliconia, Orchids, Antherium, Ginger Flowers, Cushion button and cascading foliage come together in dynamic flows.",
    "imgUrl": "https://ik.imagekit.io/glowingflowers/tropical-bali-dance",
    "name": "Tropical Bali Dance",
    "price": 179
  },
  {
    "id": "7",
    "category": "New Arrangements",
    "description": "Contemporary floral arrangement.",
    "imgUrl": "https://ik.imagekit.io/glowingflowers/modern-contemporary",
    "name": "Contemporary",
    "price": 179
  },
  {
    "id": "8",
    "category": "Special Made to Order",
    "description": "An elegant, refined composition built around the graceful beauty of moth orchids with succulents and ornaments to feel airy, sculptural, and often designed to bring a sense of calm luxury into any space.",
    "imgUrl": "https://ik.imagekit.io/glowingflowers/modern-contemporary",
    "name": "Phalaenopsis Orchids",
    "price": 149
  },
  {
    "id": "9",
    "category": "Events",
    "description": "Comprehensive wedding floral package with bridal and bridesmaid bouquets, centerpieces, and a welcome arrangement.",
    "imgUrl": "https://ik.imagekit.io/glowingflowers/wedding-package",
    "name": "Wedding Package",
    "price": 1750
  },
  {
    "id": "10",
    "category": "Events",
    "description": "Respectful funeral package including a half cascade, 2 praying table arrangements, and 1 cross photo frame.",
    "imgUrl": "https://ik.imagekit.io/glowingflowers/funeral-package",
    "name": "Funeral Package",
    "price": 2250
  },
  {
    "id": "11",
    "category": "New Arrangements",
    "description": "Soft yellow, buttery creams, and golden tones come together in a light, airy composition that feels like morning sunlight. The bouquet captures the effortless beauty of nature in its most joyful state. In floral form such as Sun Flower, Chamomile, Yellow Roses, Daisies, Chrysanthemum and yellow grasses blend organically.",
    "imgUrl": "https://ik.imagekit.io/glowingflowers/mellow-yellow",
    "name": "Yellow Meadow Bouquet",
    "price": 89
  },
  {
    "id":"12",
    "category": "Special Made To Order",
    "description": "A custom made floral arrangement especially for your favorite, preference and something more personal than standard arrangement. It’s designed to feel elevated, artistic and customizable.",
    "imgUrl": "https://ik.imagekit.io/glowingflowers/special-order",
    "name": "Special Order Arrangement",
    "price": 200
  }
];

// Call the function to add the products
 addProductsToRealtimeDatabase(productsArray);
