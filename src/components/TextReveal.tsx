import React, { useRef, useLayoutEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const TextReveal = ({ text, className = "" }: { text: string, className?: string }) => {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const words = gsap.utils.toArray<HTMLElement>('.reveal-word');
      gsap.fromTo(words, 
        { y: '120%', opacity: 0, rotate: 10 },
        { 
          y: '0%', 
          opacity: 1, 
          rotate: 0,
          duration: 1.2, 
          stagger: 0.05, 
          ease: 'power4.out',
          scrollTrigger: {
            trigger: ref.current,
            start: 'top 90%',
          }
        }
      );
    }, ref);
    return () => ctx.revert();
  }, [text]);

  return (
    <div ref={ref} className={className}>
      {text.split(' ').map((word, i) => (
        <span key={i} className="inline-block overflow-hidden pt-[0.2em] -mt-[0.2em] pb-[0.3em] -mb-[0.3em] mr-4 last:mr-0">
          <span className="reveal-word inline-block origin-bottom-left">{word}</span>
        </span>
      ))}
    </div>
  );
};
