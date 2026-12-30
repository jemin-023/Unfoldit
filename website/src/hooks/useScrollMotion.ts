import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLayoutEffect, type RefObject } from 'react';

gsap.registerPlugin(ScrollTrigger);

/**
 * Global GSAP + ScrollTrigger editorial motion engine.
 * - Masked line wipes ([data-gsap-line-wrap] > [data-gsap-line])
 * - Hairline rule draws ([data-gsap-rule])
 * - Hero depth split ([data-hero-stage])
 * - Multi-document fan-out parallax ([data-doc-fan])
 * - Image inner parallax ([data-img-parallax])
 * - Counter roll-ups ([data-count-to])
 * - Footer grand scale reveal ([data-footer-reveal])
 * Fully scoped via gsap.context() and disabled under prefers-reduced-motion.
 */
export function useScrollMotion(containerRef: RefObject<HTMLElement | null>, depsKey: string) {
  useLayoutEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      return;
    }

    const ctx = gsap.context(() => {
      // 1. Above-the-fold hero staggered entrance
      const heroItems = root.querySelectorAll('[data-hero-enter]');
      if (heroItems.length > 0) {
        gsap.from(heroItems, {
          y: 32,
          opacity: 0,
          duration: 0.92,
          stagger: 0.08,
          ease: 'power4.out',
          clearProps: 'transform,opacity',
        });
      }

      // 2. Hero scrubbed depth separation
      const heroSection = root.querySelector<HTMLElement>('[data-hero-stage]');
      if (heroSection) {
        const heroBg = heroSection.querySelector('[data-hero-bg]');
        const heroScan = heroSection.querySelector('[data-hero-scan]');
        const heroCard = heroSection.querySelector('[data-hero-card]');

        if (heroBg) {
          gsap.to(heroBg, {
            yPercent: 20,
            rotation: 12,
            scale: 1.08,
            ease: 'none',
            scrollTrigger: {
              trigger: heroSection,
              start: 'top top',
              end: 'bottom top',
              scrub: 1,
            },
          });
        }
        if (heroScan) {
          gsap.to(heroScan, {
            x: -36,
            y: -58,
            rotation: -10,
            ease: 'none',
            scrollTrigger: {
              trigger: heroSection,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.85,
            },
          });
        }
        if (heroCard) {
          gsap.to(heroCard, {
            y: -30,
            ease: 'none',
            scrollTrigger: {
              trigger: heroSection,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.85,
            },
          });
        }
      }

      // 3. Masked editorial headline line wipes
      root.querySelectorAll<HTMLElement>('[data-gsap-lines]').forEach((block) => {
        const lines = block.querySelectorAll<HTMLElement>('[data-gsap-line]');
        if (lines.length === 0) return;

        gsap.from(lines, {
          yPercent: 112,
          opacity: 0,
          duration: 0.9,
          stagger: 0.1,
          ease: 'power4.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: block,
            start: 'top 84%',
            once: true,
          },
        });
      });

      // 4. Sweeping hairline rule draws
      root.querySelectorAll<HTMLElement>('[data-gsap-rule]').forEach((rule) => {
        gsap.from(rule, {
          scaleX: 0,
          transformOrigin: 'left center',
          duration: 1.0,
          ease: 'power3.inOut',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: rule,
            start: 'top 88%',
            once: true,
          },
        });
      });

      // 5. Dual real-document fan-out parallax (Act II desk spread)
      root.querySelectorAll<HTMLElement>('[data-doc-fan]').forEach((stack) => {
        const back = stack.querySelector<HTMLElement>('[data-doc-back]');
        const front = stack.querySelector<HTMLElement>('[data-doc-front]');
        const tag = stack.querySelector<HTMLElement>('[data-doc-tag]');

        if (back) {
          gsap.fromTo(
            back,
            { x: -10, y: 24, rotation: 1.5, opacity: 0.85 },
            {
              x: 22,
              y: -14,
              rotation: 6.2,
              opacity: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: stack,
                start: 'top 90%',
                end: 'bottom 20%',
                scrub: 1,
              },
            },
          );
        }
        if (front) {
          gsap.fromTo(
            front,
            { y: 36, rotation: -3.6 },
            {
              y: -24,
              rotation: -1.1,
              ease: 'none',
              scrollTrigger: {
                trigger: stack,
                start: 'top 90%',
                end: 'bottom 20%',
                scrub: 0.9,
              },
            },
          );
        }
        if (tag) {
          gsap.from(tag, {
            x: 24,
            opacity: 0,
            duration: 0.72,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: stack,
              start: 'top 72%',
              once: true,
            },
          });
        }
      });

      // 6b. Act III: Sticky stacking rounded cards scale back smoothly as next card overlaps
      const stackSlots = Array.from(root.querySelectorAll<HTMLElement>('[data-stack-slot]'));
      stackSlots.forEach((slot, idx) => {
        const card = slot.querySelector<HTMLElement>('.stack-card');
        const nextSlot = stackSlots[idx + 1];
        if (!card || !nextSlot) return;

        gsap.to(card, {
          scale: idx === 0 ? 0.92 : 0.96,
          y: -14,
          opacity: 0.82,
          ease: 'none',
          scrollTrigger: {
            trigger: nextSlot,
            start: 'top 78%',
            end: 'top 22%',
            scrub: 0.65,
          },
        });
      });

      // 6. Generic scrubbed parallax elements
      root.querySelectorAll<HTMLElement>('[data-parallax-y]').forEach((el) => {
        const y = Number(el.dataset.parallaxY ?? '0');
        const x = Number(el.dataset.parallaxX ?? '0');
        const rot = Number(el.dataset.parallaxRot ?? '0');

        gsap.to(el, {
          y,
          x,
          rotation: rot,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.9,
          },
        });
      });

      // 6c. Act IV: Giant parallax watermarks + slab reveals
      root.querySelectorAll<HTMLElement>('[data-arch-slab]').forEach((slab) => {
        const watermark = slab.querySelector<HTMLElement>('[data-slab-watermark]');
        const words = slab.querySelectorAll<HTMLElement>('[data-slab-word]');

        if (watermark) {
          gsap.fromTo(
            watermark,
            { xPercent: -10 },
            {
              xPercent: 10,
              ease: 'none',
              scrollTrigger: {
                trigger: slab,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.9,
              },
            },
          );
        }

        if (words.length > 0) {
          gsap.from(words, {
            y: 28,
            opacity: 0,
            duration: 0.72,
            stagger: 0.065,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: slab,
              start: 'top 84%',
              once: true,
            },
          });
        }
      });

      // 7. Inner frame image parallax
      root.querySelectorAll<HTMLElement>('[data-img-parallax]').forEach((img) => {
        gsap.fromTo(
          img,
          { scale: 1.07, yPercent: -4 },
          {
            scale: 1,
            yPercent: 4,
            ease: 'none',
            scrollTrigger: {
              trigger: img.parentElement ?? img,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1,
            },
          },
        );
      });

      // 8. Staggered ScrollTrigger reveals
      root.querySelectorAll<HTMLElement>('[data-gsap-stagger]').forEach((group) => {
        const children = group.querySelectorAll<HTMLElement>('[data-gsap-item]');
        if (children.length === 0) return;

        gsap.from(children, {
          y: 30,
          opacity: 0,
          duration: 0.78,
          stagger: 0.085,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: group,
            start: 'top 84%',
            once: true,
          },
        });
      });

      // 9. Clip-path editorial reveals
      root.querySelectorAll<HTMLElement>('[data-gsap-clip]').forEach((el) => {
        gsap.fromTo(
          el,
          { clipPath: 'inset(12% 0% 0% 0%)', opacity: 0, y: 28 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            opacity: 1,
            y: 0,
            duration: 0.92,
            ease: 'power3.out',
            clearProps: 'clipPath,transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              once: true,
            },
          },
        );
      });

      // 10. Scroll-triggered numeric counters
      root.querySelectorAll<HTMLElement>('[data-count-to]').forEach((el) => {
        const target = Number(el.dataset.countTo ?? '0');
        const obj = { val: 0 };
        gsap.to(obj, {
          val: target,
          duration: 1.2,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true,
          },
          onUpdate: () => {
            el.textContent = Math.round(obj.val).toLocaleString('en-US');
          },
        });
      });

      // 11. Single-block lifts
      root.querySelectorAll<HTMLElement>('[data-gsap-up]').forEach((el) => {
        gsap.from(el, {
          y: 34,
          opacity: 0,
          duration: 0.85,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true,
          },
        });
      });

      // 12. Footer grand scroll reveal
      root.querySelectorAll<HTMLElement>('[data-footer-reveal]').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 54, opacity: 0.25, scale: 0.96 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'top 95%',
              end: 'top 52%',
              scrub: 0.8,
            },
          },
        );
      });

      ScrollTrigger.refresh();
    }, root);

    return () => {
      ctx.revert();
    };
  }, [containerRef, depsKey]);
}
