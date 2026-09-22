import { useRef, useLayoutEffect, useEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Mail } from 'lucide-react';
import { TextReveal } from './components/TextReveal';

gsap.registerPlugin(ScrollTrigger);

const basePath = import.meta.env.BASE_URL;
// 25 Local High-Res Editorial Images
const images = Array.from({ length: 25 }, (_, i) => `${basePath}images/${i + 1}.jpg`);

function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const horizontalRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const approachRef = useRef<HTMLElement>(null);

  const trailRefs = useRef<(HTMLDivElement | null)[]>([]);
  const lastMousePos = useRef({ x: 0, y: 0 });
  const imgIndex = useRef(0);
  const trailZIndex = useRef(100);

  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.08,
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);

    setTimeout(() => ScrollTrigger.refresh(), 500);

    return () => {
      lenis.destroy();
      gsap.ticker.remove(lenis.raf);
    };
  }, []);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      
      // 1. Hero Text Entrance
      gsap.from('.hero-char', {
        y: 150,
        rotateX: -90,
        opacity: 0,
        duration: 1.2,
        stagger: 0.04,
        ease: 'power4.out',
        delay: 0.2
      });

      // 2. Approach Text Animation
      gsap.from('.approach-line', {
        y: 100,
        opacity: 0,
        duration: 1.5,
        stagger: 0.2,
        ease: 'power4.out',
        scrollTrigger: {
          trigger: approachRef.current,
          start: 'top 60%',
        }
      });

      // 3. Narrative Horizontal Scroll
      if (horizontalRef.current && trackRef.current) {
        const getScrollAmount = () => -(trackRef.current!.scrollWidth - window.innerWidth);
        
        const scrollTween = gsap.to(trackRef.current, {
          x: getScrollAmount,
          ease: "none",
          scrollTrigger: {
            trigger: horizontalRef.current,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
            end: () => `+=${trackRef.current!.scrollWidth}`
          }
        });

        gsap.utils.toArray<HTMLElement>('.archive-img-inner').forEach((img) => {
          gsap.fromTo(img, 
            { x: '-10%' },
            { 
              x: '10%', 
              ease: 'none',
              scrollTrigger: {
                trigger: img.parentElement,
                containerAnimation: scrollTween,
                start: 'left right',
                end: 'right left',
                scrub: true
              }
            }
          );
        });
      }

      // 4. Clip-Path Reveal
      gsap.utils.toArray<HTMLElement>('.reveal-img-container').forEach((container) => {
        const img = container.querySelector('img');
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: container,
            start: 'top 85%',
          }
        });

        tl.fromTo(container, 
          { clipPath: 'polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)' },
          { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', duration: 1.4, ease: 'power4.inOut' }
        );

        if (img) {
          tl.fromTo(img, 
            { scale: 1.4 },
            { scale: 1, duration: 1.4, ease: 'power4.out' },
            "<"
          );
        }
      });

    }, containerRef);

    return () => ctx.revert();
  }, []);

  const handlePointerMove = (clientX: number, clientY: number) => {
    const dist = Math.hypot(clientX - lastMousePos.current.x, clientY - lastMousePos.current.y);
    
    if (dist > 60) {
      lastMousePos.current = { x: clientX, y: clientY };
      const el = trailRefs.current[imgIndex.current];
      if (el) {
        gsap.killTweensOf(el);
        const rot = Math.random() * 20 - 10;
        
        gsap.set(el, { 
          x: clientX - el.offsetWidth / 2, 
          y: clientY - el.offsetHeight / 2, 
          scale: 0.5, 
          rotation: rot,
          opacity: 1, 
          zIndex: trailZIndex.current++ 
        });
        
        gsap.to(el, { scale: 1, duration: 0.6, ease: 'back.out(1.2)' });
        gsap.to(el, { opacity: 0, y: "+=200", duration: 1.2, delay: 1, ease: 'power3.in' });
      }
      imgIndex.current = (imgIndex.current + 1) % 10; 
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => handlePointerMove(e.clientX, e.clientY);
  const handleTouchMove = (e: React.TouchEvent) => handlePointerMove(e.touches[0].clientX, e.touches[0].clientY);

  const heroTitle = "ARTHUR & CO".split('');

  return (
    <div ref={containerRef} className="min-h-screen bg-[#F4F4F0] text-[#111111] overflow-hidden selection:bg-[#111111] selection:text-[#F4F4F0]">
      
      {/* Navigation - scope header to only appear in hero with absolute */}
      <nav className="absolute top-0 left-0 w-full p-4 md:p-8 flex justify-between items-center z-50 mix-blend-difference text-[#F4F4F0] pointer-events-none">
        <div className="font-mono text-[10px] md:text-xs uppercase tracking-widest pointer-events-auto">Est. 2018</div>
        <div className="pointer-events-auto">
          <div className="font-mono text-[10px] md:text-xs uppercase tracking-widest cursor-pointer hover:underline px-4 py-2">Inquire</div>
        </div>
      </nav>

      {/* HERO */}
      <section 
        className="hero-section h-[100svh] w-full relative flex flex-col items-center justify-center cursor-crosshair"
        onMouseMove={handleMouseMove}
        onTouchMove={handleTouchMove}
      >
        {images.slice(15, 25).map((src, i) => (
          <div 
            key={i} 
            ref={(el) => { trailRefs.current[i] = el; }}
            className="absolute top-0 left-0 w-[50vw] md:w-[20vw] aspect-[3/4] opacity-0 pointer-events-none overflow-hidden border border-[#111111] bg-[#F4F4F0]"
            style={{ transform: 'translate(-50%, -50%)' }}
          >
            <img src={src} className="w-full h-full object-cover" alt="Trail" />
          </div>
        ))}

        <div className="z-20 text-center pointer-events-none w-full px-4 mix-blend-difference text-[#F4F4F0]">
          <div className="font-mono text-[10px] md:text-xs uppercase tracking-widest mb-6 md:mb-12">
            <span className="hidden md:inline">Move cursor to reveal</span>
            <span className="inline md:hidden">Swipe to reveal</span>
          </div>
          <h1 className="font-serif text-[18vw] md:text-[15vw] leading-[0.8] tracking-tighter uppercase flex justify-center flex-wrap overflow-hidden w-full" style={{ perspective: '1000px' }}>
            {heroTitle.map((char, i) => (
              <span key={i} className="hero-char inline-block whitespace-pre" style={{ transformOrigin: '50% 50% -50px' }}>
                {char}
              </span>
            ))}
          </h1>
          <div className="font-serif text-[5vw] md:text-[3vw] italic mt-8 opacity-80">Documentary Photography</div>
        </div>
      </section>

      {/* APPROACH SECTION (CINEMATIC VIDEO LOOP) */}
      <section 
        ref={approachRef}
        className="h-[100svh] md:h-[120vh] w-full flex flex-col items-center justify-center relative bg-[#0a0a0a] overflow-hidden"
      >
        {/* Cinematic Video Background */}
        <div className="absolute inset-0 w-full h-full z-0 opacity-40">
          <video 
            autoPlay 
            loop 
            muted 
            playsInline 
            className="w-full h-full object-cover grayscale"
            poster={images[12]} // Fallback image if video is missing
          >
            <source src={`${basePath}77929-564459462_medium.mp4`} type="video/mp4" />
          </video>
          {/* Overlay to ensure text readability */}
          <div className="absolute inset-0 bg-[#0a0a0a]/50 mix-blend-multiply"></div>
        </div>

        {/* Massive Poetic Typography */}
        <div className="relative z-10 text-center max-w-6xl px-4 flex flex-col items-center pointer-events-none drop-shadow-2xl">
          <span className="font-mono text-xs uppercase tracking-widest text-[#F4F4F0]/70 mb-12 md:mb-16 block">
            [ The Approach ]
          </span>
          <div className="flex flex-col items-center justify-center gap-2 md:gap-4 w-full">
            <div className="overflow-hidden pt-[0.2em] -mt-[0.2em] pb-[0.3em] -mb-[0.3em] w-full text-center">
              <div className="approach-line font-serif text-[10vw] md:text-[6vw] leading-[0.9] tracking-tighter text-[#F4F4F0] uppercase drop-shadow-lg">
                We reject the forced pose.
              </div>
            </div>
            <div className="overflow-hidden pt-[0.2em] -mt-[0.2em] pb-[0.3em] -mb-[0.3em] w-full text-center">
              <div className="approach-line font-serif text-[10vw] md:text-[6vw] leading-[0.9] tracking-tighter text-[#cccccc] italic drop-shadow-lg">
                We hunt for the raw,
              </div>
            </div>
            <div className="overflow-hidden pt-[0.2em] -mt-[0.2em] pb-[0.3em] -mb-[0.3em] w-full text-center">
              <div className="approach-line font-serif text-[10vw] md:text-[6vw] leading-[0.9] tracking-tighter text-[#F4F4F0] uppercase drop-shadow-lg">
                unscripted elegance.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* THE ARCHIVE - NARRATIVE JOURNEY */}
      <section ref={horizontalRef} className="h-[100svh] md:h-screen w-full bg-[#111111] text-[#F4F4F0] relative overflow-hidden z-30">
        
        <div className="absolute top-4 md:top-8 left-4 md:left-8 font-mono text-[10px] md:text-xs uppercase tracking-widest z-40 text-neutral-500 mix-blend-difference">
          [ The Narrative ]
        </div>
        
        <div ref={trackRef} className="flex h-[100svh] md:h-screen w-[500vw]">
          
          <div className="w-screen h-full flex flex-col justify-center px-6 md:px-[10vw] relative archive-img-container overflow-hidden">
            <img src={images[24]} className="archive-img-inner w-[120%] h-full object-cover absolute inset-0 opacity-40 grayscale" alt="Intro Background" />
            
            <div className="relative z-10 mt-8 md:mt-0">
              <h2 className="font-serif text-[15vw] md:text-[6vw] leading-[0.9] tracking-tighter uppercase mb-6 md:mb-8 text-[#F4F4F0]">
                More than<br/>just frames.
              </h2>
              <p className="font-sans text-base md:text-xl max-w-lg text-neutral-300 leading-relaxed">
                We approach every wedding as a distinct narrative. It is a cinematic progression from the quiet morning light to the chaotic euphoria of midnight.
              </p>
            </div>
          </div>

          <div className="w-screen h-full flex flex-col md:flex-row items-center justify-center px-6 md:px-[10vw] gap-8 md:gap-[5vw]">
            <div className="w-full md:w-[40%] flex flex-col order-2 md:order-1 text-center md:text-left items-center md:items-start">
                <span className="font-mono text-[10px] md:text-xs uppercase tracking-widest text-neutral-500 mb-4 md:mb-6">Chapter 01</span>
                <h3 className="font-serif text-[12vw] md:text-7xl mb-4 md:mb-6 leading-tight tracking-tighter">The<br/>Anticipation</h3>
                <p className="font-sans text-sm md:text-lg text-neutral-400 max-w-xs leading-relaxed">
                  Stillness. The weight of the impending moment. A deep breath before the vow.
                </p>
            </div>
            <div className="w-full md:w-[60%] h-[40vh] md:h-[70vh] archive-img-container overflow-hidden relative order-1 md:order-2">
                <img src={images[2]} className="archive-img-inner w-[120%] h-full object-cover absolute top-0 -left-[10%] grayscale" alt="Getting Ready" />
            </div>
          </div>

          <div className="w-screen h-full relative archive-img-container overflow-hidden flex items-center justify-center">
            <img src={images[1]} className="archive-img-inner w-[120%] h-full object-cover absolute inset-0 opacity-70" alt="Ceremony" />
            <div className="relative z-10 text-center mix-blend-difference pointer-events-none px-4">
              <span className="font-mono text-[10px] md:text-xs uppercase tracking-widest text-[#F4F4F0] mb-4 md:mb-6 block drop-shadow-md">Chapter 02</span>
              <h3 className="font-serif text-[16vw] md:text-[10vw] text-[#F4F4F0] uppercase tracking-tighter leading-none">The Vow</h3>
            </div>
          </div>

          <div className="w-screen h-full flex items-center justify-center px-6 md:px-[10vw] relative">
            <div className="absolute top-[15%] left-[5%] md:top-[20%] md:left-[10%] w-[55vw] md:w-[25vw] h-[35vh] md:h-[50vh] archive-img-container overflow-hidden z-20 border border-[#222]">
                <img src={images[3]} className="archive-img-inner w-[120%] h-full object-cover absolute top-0 -left-[10%]" alt="Details" />
            </div>
            <div className="absolute bottom-[15%] right-[5%] md:bottom-[20%] md:right-[10%] w-[60vw] md:w-[35vw] h-[40vh] md:h-[60vh] archive-img-container overflow-hidden z-10">
                <img src={images[4]} className="archive-img-inner w-[120%] h-full object-cover absolute top-0 -left-[10%]" alt="Couple" />
            </div>
            
            <div className="relative z-30 mix-blend-difference pointer-events-none text-center bg-black/20 p-4 rounded-xl backdrop-blur-sm md:bg-transparent md:p-0 md:backdrop-blur-none">
                <span className="font-mono text-[10px] md:text-xs uppercase tracking-widest text-[#F4F4F0] mb-4 md:mb-6 block">Chapter 03</span>
                <h3 className="font-serif text-[14vw] md:text-8xl text-[#F4F4F0] tracking-tighter leading-none">The Connection</h3>
            </div>
          </div>

          <div className="w-screen h-full flex flex-col md:flex-row items-center justify-center px-6 md:px-[10vw] gap-8 md:gap-[10vw]">
            <div className="w-full md:w-[50%] h-[45vh] md:h-[80vh] archive-img-container overflow-hidden relative">
                <img src={images[5]} className="archive-img-inner w-[120%] h-full object-cover absolute top-0 -left-[10%]" alt="Party" />
            </div>
            <div className="w-full md:w-[50%] flex flex-col justify-center text-center md:text-left items-center md:items-start">
                <span className="font-mono text-[10px] md:text-xs uppercase tracking-widest text-neutral-500 mb-4 md:mb-6">Chapter 04</span>
                <h3 className="font-serif text-[14vw] md:text-8xl mb-4 md:mb-6 leading-none tracking-tighter">The<br/>Aftermath</h3>
                <p className="font-sans text-sm md:text-lg text-neutral-400 max-w-sm leading-relaxed">
                  Blurry lights, unfiltered joy. The night descends into a beautiful, kinetic chaos.
                </p>
            </div>
          </div>

        </div>
      </section>

      {/* MASSIVE MASONRY GRID */}
      <section className="py-20 md:py-32 px-4 md:px-8 z-30 relative bg-[#F4F4F0]">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-16 md:mb-24 gap-6">
          <TextReveal text="Selected Works" className="font-serif text-5xl md:text-9xl tracking-tighter uppercase" />
          <p className="font-mono text-[10px] md:text-xs uppercase tracking-widest max-w-xs text-neutral-600 md:pb-4 border-b border-[#111111] pb-2">
            Available worldwide. From intimate elopements to multi-day celebrations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-6 mt-12">
          
          <div className="flex flex-col gap-4 md:gap-6 md:mt-24">
            <div className="reveal-img-container aspect-[3/4] w-full group overflow-hidden">
               <img src={images[6]} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000" alt="Work" onLoad={() => ScrollTrigger.refresh()} />
            </div>
            <div className="font-mono text-[10px] md:text-xs uppercase tracking-widest text-neutral-500 mb-4 md:mb-8">Villa Balbiano, IT</div>
            
            <div className="reveal-img-container aspect-square w-full group overflow-hidden">
               <img src={images[7]} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000" alt="Work" />
            </div>
          </div>
          
          <div className="flex flex-col gap-4 md:gap-6">
            <div className="reveal-img-container aspect-[4/5] w-full group overflow-hidden">
               <img src={images[8]} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000" alt="Work" />
            </div>
            <div className="font-mono text-[10px] md:text-xs uppercase tracking-widest text-neutral-500 mb-4 md:mb-8">Paris, FR</div>

            <div className="reveal-img-container aspect-[2/3] w-full group overflow-hidden">
               <img src={images[9]} className="w-full h-full object-cover grayscale group-hover:scale-105 transition-transform duration-1000" alt="Work" />
            </div>
          </div>

          <div className="flex flex-col gap-4 md:gap-6 md:mt-48">
            <div className="reveal-img-container aspect-[3/4] w-full group overflow-hidden">
               <img src={images[10]} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000" alt="Work" />
            </div>
            <div className="font-mono text-[10px] md:text-xs uppercase tracking-widest text-neutral-500 mb-4 md:mb-8">Amalfi Coast, IT</div>

            <div className="reveal-img-container aspect-video w-full group overflow-hidden">
               <img src={images[11]} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000" alt="Work" />
            </div>
          </div>

          <div className="flex flex-col gap-4 md:gap-6 md:mt-12">
            <div className="reveal-img-container aspect-square w-full group overflow-hidden">
               <img src={images[12]} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000" alt="Work" />
            </div>
            <div className="font-mono text-[10px] md:text-xs uppercase tracking-widest text-neutral-500 mb-4 md:mb-8">London, UK</div>

            <div className="reveal-img-container aspect-[3/4] w-full group overflow-hidden">
               <img src={images[13]} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000" alt="Work" />
            </div>
          </div>

        </div>
      </section>

      {/* Footer / CTA */}
      <footer className="pt-32 md:pt-48 pb-8 md:pb-12 px-4 md:px-8 bg-[#111111] text-[#F4F4F0] relative z-30 overflow-hidden">
        <div className="flex flex-col items-center justify-center text-center mb-24 md:mb-32 relative z-10">
          <div className="font-mono text-[10px] md:text-xs uppercase tracking-widest mb-12 text-neutral-400">Secure your date</div>
          
          <div className="relative group cursor-pointer overflow-hidden px-4 md:-mt-[2vw] md:-mb-[4vw]">
            <h2 className="font-serif text-[18vw] md:text-[12vw] leading-[0.8] tracking-tighter uppercase flex items-center gap-2 md:gap-4 pt-[4vw] pb-[8vw] md:pt-[2vw] md:pb-[4vw] group-hover:-translate-y-full transition-transform duration-700 ease-[cubic-bezier(0.76,0,0.24,1)]">
              Inquire <ArrowRight className="w-[12vw] h-[12vw] md:w-[8vw] md:h-[8vw]" strokeWidth={1} />
            </h2>
            <h2 className="font-serif text-[18vw] md:text-[12vw] leading-[0.8] tracking-tighter uppercase flex items-center gap-2 md:gap-4 pt-[4vw] pb-[8vw] md:pt-[2vw] md:pb-[4vw] absolute top-full left-0 px-4 text-[#F4F4F0] group-hover:-translate-y-full transition-transform duration-700 ease-[cubic-bezier(0.76,0,0.24,1)]">
              Inquire <ArrowRight className="w-[12vw] h-[12vw] md:w-[8vw] md:h-[8vw] -rotate-45" strokeWidth={1} />
            </h2>
          </div>
          
        </div>

        <div className="flex flex-col md:flex-row justify-between items-center border-t border-neutral-800 pt-8 mt-16 md:mt-24 font-mono text-[10px] md:text-xs uppercase tracking-widest gap-6 md:gap-0 relative z-10">
          <div className="flex gap-8">
            <a href="#" className="flex items-center gap-2 p-2">Instagram</a>
            <a href="#" className="flex items-center gap-2 p-2"><Mail size={14} /> Email</a>
          </div>
          <div className="text-center opacity-70 md:opacity-100">&copy; 2026 Arthur & Co.</div>
          <div className="text-center opacity-70 md:opacity-100">Designed by utkcode</div>
        </div>
      </footer>

    </div>
  );
}

export default App;
