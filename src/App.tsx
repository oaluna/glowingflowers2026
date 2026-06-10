import { useEffect } from 'react';
import { Routes, Route } from 'react-router';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CartProvider } from '@/context/CartContext';
import Navigation from '@/sections/Navigation';
import Hero from '@/sections/Hero';
import Shop from "@/sections/Shop"
import Checkout from "@/sections/Checkout";
import CuratedPicks from '@/sections/CuratedPicks';
import BuildBouquet from '@/sections/BuildBouquet';
import HowItWorks from '@/sections/HowItWorks';
import CollectionSpotlight from '@/sections/CollectionSpotlight';
import SeasonalFavorites from '@/sections/SeasonalFavorites';
import Gifting from '@/sections/Gifting';
import Footer from '@/sections/Footer';
import CartPanel from '@/sections/CartPanel';
import ProductDetail from "@/sections/ProductDetail"
import CheckoutSuccess from '@/pages/CheckoutSuccess';
import CheckoutCancel from '@/pages/CheckoutCancel';
import './App.css';

gsap.registerPlugin(ScrollTrigger);

interface PinnedRange {
  start: number;
  end: number;
  center: number;
}

function HomePage() {
  useEffect(() => {
    document.documentElement.style.scrollBehavior = 'smooth';

    const setupGlobalSnap = () => {
      const pinned = ScrollTrigger.getAll()
        .filter((st: ScrollTrigger) => st.vars.pin)
        .sort((a: ScrollTrigger, b: ScrollTrigger) => a.start - b.start);

      const maxScroll = ScrollTrigger.maxScroll(window);

      if (!maxScroll || pinned.length === 0) return;

      const pinnedRanges: PinnedRange[] = pinned.map((st: ScrollTrigger) => ({
        start: st.start / maxScroll,
        end: (st.end ?? st.start) / maxScroll,
        center: (st.start + ((st.end ?? st.start) - st.start) * 0.5) / maxScroll,
      }));

      ScrollTrigger.create({
        snap: {
          snapTo: (value: number) => {
            const inPinned = pinnedRanges.some(
              (r: PinnedRange) => value >= r.start - 0.02 && value <= r.end + 0.02
            );
            if (!inPinned) return value;

            const target = pinnedRanges.reduce(
              (closest: number, r: PinnedRange) =>
                Math.abs(r.center - value) < Math.abs(closest - value)
                  ? r.center
                  : closest,
              pinnedRanges[0]?.center ?? 0
            );
            return target;
          },
          duration: { min: 0.15, max: 0.35 },
          delay: 0,
          ease: 'power2.out',
        },
      });
    };

    const timer = setTimeout(setupGlobalSnap, 100);

    return () => {
      clearTimeout(timer);
      ScrollTrigger.getAll().forEach((st: ScrollTrigger) => st.kill());
    };
  }, []);

  return (
    <>
      <Navigation />
      
      <main>
        <Hero />
        <CuratedPicks />
        <BuildBouquet />
        <HowItWorks />
        <CollectionSpotlight />
        <SeasonalFavorites />
        <Gifting />
        <Footer />
      </main>
      <CartPanel />
    </>
  );
}

function App() {
  return (
    <CartProvider>
      <div className="relative min-h-screen bg-blush-100">
        <div className="grain-overlay" />
        <Navigation/>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/shop/:id" element={<ProductDetail />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/checkout/success" element={<CheckoutSuccess />} />
          <Route path="/checkout/cancel" element={<CheckoutCancel />} />
        </Routes>
      </div>
    </CartProvider>
  );
}

export default App;
