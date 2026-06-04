import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useCart } from "@/context/CartContext";
import { ref, get } from "firebase/database";
import { rtdb } from "@/firebase";
import { ChevronLeft, Plus, Truck, ShieldCheck } from "lucide-react";
import type { Product } from "@/types"; // Adjust path if needed

const ProductDetail = () => {
  // Grab the dynamic 'id' from the URL
  const { id } = useParams<{ id: string }>();
  
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const { addToCart, setIsCartOpen } = useCart();

  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) return;
      
      try {
        // Fetch only the specific product using its ID
        const productRef = ref(rtdb, `products/${id}`);
        const snapshot = await get(productRef);

        if (snapshot.exists()) {
          setProduct({ id, ...snapshot.val() } as Product);
        } else {
          console.log("Product not found.");
        }
      } catch (error) {
        console.error("Error fetching product:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    if (product) {
      addToCart(product);
      // Optional: Open the cart drawer immediately after adding
      if (setIsCartOpen) setIsCartOpen(true); 
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(price);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#faf9f7] text-espresso/60 italic">
        Preparing your arrangement...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#faf9f7] px-6">
        <h2 className="font-serif text-3xl text-espresso mb-4">Arrangement Not Found</h2>
        <p className="font-sans text-taupe mb-8 text-center max-w-md">
          We couldn't find the blooms you're looking for. They may be out of season or no longer available.
        </p>
        <Link to="/shop" className="font-sans text-sm font-semibold tracking-widest uppercase text-coral hover:text-espresso transition-colors flex items-center gap-2">
          <ChevronLeft className="w-4 h-4" /> Back to Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#faf9f7] pt-24 pb-24">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        
        {/* Back Navigation */}
        <Link to="/shop" className="inline-flex items-center gap-2 font-sans text-sm text-taupe hover:text-coral transition-colors mb-8 md:mb-12 group">
          <ChevronLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
          Back to Collection
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-20 items-start">
          
          {/* Left Column: Product Image */}
          <div className="w-full animate-fade-in-up">
            <div className="pill-outline aspect-[4/5] relative overflow-hidden rounded-t-full rounded-b-full">
              <img
                src={product.imgUrl}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Right Column: Product Details */}
          <div className="flex flex-col animate-fade-in-up" style={{ animationDelay: "150ms" }}>
            <span className="eyebrow block text-coral mb-4">Fresh Collection</span>
            <h1 className="font-serif text-4xl lg:text-5xl text-espresso mb-4 leading-tight">
              {product.name}
            </h1>
            <p className="font-sans text-2xl text-taupe mb-8">
              {formatPrice(product.price)}
            </p>

            <div className="prose prose-stone mb-10">
              <p className="font-sans text-espresso/80 leading-relaxed text-lg">
                {product.description}
              </p>
            </div>

            {/* Add to Cart Button */}
            <button
              onClick={handleAddToCart}
              className="w-full bg-espresso hover:bg-coral text-white py-4 rounded-full font-sans text-sm font-semibold tracking-widest uppercase flex justify-center items-center gap-2 shadow-md transition-colors duration-300 mb-10"
            >
              <Plus className="w-5 h-5" />
              Add to Cart — {(product.price).toFixed(2)}
            </button>

            {/* Guarantees / Value Props */}
            <div className="border-t border-stone-200 pt-8 space-y-6">
              <div className="flex items-start gap-4">
                <Truck className="w-6 h-6 text-coral shrink-0" />
                <div>
                  <h4 className="font-serif text-lg text-espresso mb-1">Hand-Delivered in SF</h4>
                  <p className="font-sans text-sm text-taupe">
                    Climate-controlled delivery across San Francisco and the Bay Area. Same-day available before 12 PM.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <ShieldCheck className="w-6 h-6 text-coral shrink-0" />
                <div>
                  <h4 className="font-serif text-lg text-espresso mb-1">Freshness Guarantee</h4>
                  <p className="font-sans text-sm text-taupe">
                    Sourced directly from local growers. If your blooms aren't absolutely perfect, we'll replace them.
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetail