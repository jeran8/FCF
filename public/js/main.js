/*
 * Front‑end interactions and animations
 *
 * This script uses GSAP and its ScrollTrigger plugin to animate elements
 * as they scroll into view. It also implements a simple sticky navigation
 * bar that changes background opacity when the user scrolls.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Sticky nav – darken background on scroll
  const nav = document.querySelector('nav');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 10) {
      nav.classList.add('bg-black/80', 'backdrop-blur');
    } else {
      nav.classList.remove('bg-black/80', 'backdrop-blur');
    }
  });

  // Check that GSAP and ScrollTrigger are loaded via CDN
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);

    // Animate each element with the class `.reveal` when it enters the viewport
    gsap.utils.toArray('.reveal').forEach((section) => {
      gsap.from(section, {
        opacity: 0,
        y: 50,
        duration: 0.8,
        ease: 'power1.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 80%',
          toggleActions: 'play none none reverse'
        }
      });
    });
  }
});