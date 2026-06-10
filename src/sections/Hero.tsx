import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import logo from "../assets/logo.png";
gsap.registerPlugin(ScrollTrigger);

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const centerPillRef = useRef<HTMLDivElement>(null);
  const leftPillRef = useRef<HTMLDivElement>(null);
  const rightPillRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const centerPill = centerPillRef.current;
    const leftPill = leftPillRef.current;
    const rightPill = rightPillRef.current;
    const headline = headlineRef.current;
    const cta = ctaRef.current;

    if (!section || !centerPill || !leftPill || !rightPill || !headline || !cta)
      return;

    const ctx = gsap.context(() => {
      // Entrance animation (auto-play on load)
      const entranceTl = gsap.timeline({ defaults: { ease: "power2.out" } });

      entranceTl
        .fromTo(
          centerPill,
          { opacity: 0, scale: 0.92, y: "6vh" },
          { opacity: 0.65, scale: 4, y: 0, duration: 1.2 }
        )
        .fromTo(
          leftPill,
          { opacity: 0, x: "-12vw" },
          { opacity: 1, x: 0, duration: 1 },
          0.2
        )
        .fromTo(
          rightPill,
          { opacity: 0, x: "12vw" },
          { opacity: 1, x: 0, duration: 1 },
          0.2
        )
        .fromTo(
          headline,
          { opacity: 0, y: "-2vh" },
          { opacity: 1, y: 0, duration: 0.8 },
          0.4
        )
        .fromTo(
          cta,
          { opacity: 0, y: "2vh" },
          { opacity: 1, y: 0, duration: 0.8 },
          0.6
        );

      // Scroll-driven exit animation
      const scrollTl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=130%",
          pin: true,
          scrub: 0.6,
          onLeaveBack: () => {
            // Reset all elements to visible when scrolling back to top
            gsap.set([centerPill, leftPill, rightPill, headline, cta], {
              opacity: 1,
              x: 0,
              y: 0,
              scale: 1,
              rotation: 0,
            });
          },
        },
      });

      // EXIT phase (70% - 100%)
      scrollTl
        .fromTo(
          centerPill,
          { y: 0, scale: 4, opacity: 0.65 },
          { y: "-18vh", scale: 1, ease: "power2.in" },
          0.7
        )
        .fromTo(centerPill, { opacity: 0.65 }, { opacity: 0 }, 0.7)
        .fromTo(
          leftPill,
          { x: 0, rotation: 0, opacity: 1 },
          { x: "-28vw", rotation: -6, opacity: 0, ease: "power2.in" },
          0.7
        )
        .fromTo(
          rightPill,
          { x: 0, rotation: 0, opacity: 1 },
          { x: "28vw", rotation: 6, opacity: 0, ease: "power2.in" },
          0.7
        )
        .fromTo(
          headline,
          { y: 0, opacity: 1 },
          { y: "-10vh", opacity: 0, ease: "power2.in" },
          0.7
        )
        .fromTo(
          cta,
          { y: 0, opacity: 1 },
          { y: "-10vh", opacity: 0, ease: "power2.in" },
          0.7
        );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative w-full h-screen overflow-hidden bg-blush-100"
    >
      {/* Subtle vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(43,31,27,0.03)_100%)]" />

      {/* Content Container */}
      <div className="w-full h-full flex flex-row items-center justify-between px-6 lg:px-12">
        {/* Left Floating Pill */}
        <div
          ref={leftPillRef}
          className="absolute left-0 top-1/2 -translate-y-1/2 w-[24vw] lg:w-[22vw] h-[56vh] lg:h-[72vh] z-10"
        >
          <div className="pill-image w-[30vw] h-full shadow-pill">
            <img
              src="https://ik.imagekit.io/glowingflowers/left-side.jpeg?updatedAt=1780349423495"
              alt="Tall stems arrangement"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Center Hero Pill */}
        <div
          ref={centerPillRef}
          className="absolute left-1/2 top-[52vh] -translate-x-1/2 -translate-y-1/2 w-[60vw] lg:w-[30vw] h-[55vh] lg:h-[78vh] z-0"
        >
          <div className="pill-image w-full h-full shadow-pill">
            <img
              src="https://images.pexels.com/photos/21928747/pexels-photo-21928747.jpeg"
              alt="Beautiful bouquet"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Right Floating Pill */}
        <div
          ref={rightPillRef}
          className="absolute right-[10%] top-1/2 -translate-y-1/2 w-[24vw] lg:w-[22vw] h-[56vh] lg:h-[72vh] z-10"
        >
          <div className="pill-image w-[30vw] h-full shadow-pill">
            <img
              src="https://ik.imagekit.io/glowingflowers/right-side.jpeg?updatedAt=1780349423514"
              alt="Flower detail"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Text Content */}
        <div
          ref={headlineRef}
          className="flex flex-col justify-center items-center mt-[8vh] lg:top-[14vh] lg:mx-auto w-full lg:w-2/5 text-center z-30"
        >
          <img
            src={logo}
            className="w-72 h-auto mx-auto lg:w-96 lg:h-auto object-contain mb-4 lg:mb-6 bg-transparent"
          />
          <h1 className="font-serif text-6xl lg:text-[clamp(34px,4.2vw,56px)] text-[#c42d43] leading-tight mb-4">
            The Artistry of Blooms
          </h1>
          <p className="text-espresso font-sans font-regular text-sm leading-0 tracking-tighter lg:mt-8 lg:max-w-lg lg:mx-auto lg:px-2 lg:pb-16 lg:h-auto object-contain mb-4 lg:mb-6 bg-transparent">
            Every stem I touch carries a story of resilience, transformation, longing, celebration of
love and joy. My floral work isn’t about perfection. It’s about feeling. I design the way an
artist paints across a canvas, intuitively, fearlessly, and with deep respect for texture,
shape, color and space.
Inspired by the energy of Balinese culture and San Francisco’ weather, it’s warm, foggy,
architectural, diversity’s , tropical, and raw creativity. My floral composition moves
between modern sculpture and living poetry. As a florist and an artist, authenticity is the
center of my practice. I create from instinct, cultural influence, and emotional story
telling. Every curve, every unexpected bloom exists to create movement and evoke
emotion. Each arrangement becomes a floating installation, a life for a moment and
unforgettable forever.
Flowers are temporary by nature and that impermanence is what makes them scared.
My work honors that feeling of beauty. I want people to remember not only what they
saw but what they felt standing in front of my design. This is more than floral design. It’s
“LIVING ART”.
          </p>
</div>
        </div>

        {/* CTA */}
        <div
          ref={ctaRef}
          className="absolute bottom-[4vh] lg:bottom-[6vh] left-1/2 -translate-x-1/2 z-30"
        >
          <a href="#curated-picks" className="btn-primary inline-block">
            Explore the Collection
          </a>
        </div>
    
    </section>
  );
}
