/**
 * Tharindu Madusanka — Portfolio Interactions
 * Main JavaScript Controller
 */

document.addEventListener('DOMContentLoaded', () => {
  // --- DOM ELEMENTS ---
  const ham = document.getElementById('navHam');
  const mobileNav = document.getElementById('navMobile');
  const mobLinks = document.querySelectorAll('.mob-link');
  const scrollBtn = document.getElementById('scrollTop');
  const navBar = document.getElementById('nav');
  const contactForm = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccess');

  // --- 1. MOBILE NAVIGATION TOGGLE ---
  if (ham && mobileNav) {
    ham.addEventListener('click', () => {
      ham.classList.toggle('open');
      mobileNav.classList.toggle('open');
      // Prevent background scrolling when menu is active
      document.body.style.overflow = mobileNav.classList.contains('open') ? 'hidden' : '';
    });

    // Close mobile menu when clicking a link
    mobLinks.forEach(link => {
      link.addEventListener('click', () => {
        ham.classList.remove('open');
        mobileNav.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  // --- 2. SCROLL EVENTS (NAVBAR & BACK TO TOP BUTTON) ---
  window.addEventListener('scroll', () => {
    const scrollPos = window.scrollY;

    // Toggle Visibility of "Scroll to Top" button
    if (scrollBtn) {
      scrollBtn.classList.toggle('show', scrollPos > 500);
    }

    // Shrink and add solid background to Navbar on scroll
    if (navBar) {
      if (scrollPos > 50) {
        navBar.style.padding = '0.5rem 0';
        navBar.style.background = 'rgba(5, 8, 17, 0.98)';
        navBar.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.2)';
      } else {
        navBar.style.padding = '';
        navBar.style.background = 'rgba(5, 8, 17, 0.75)';
        navBar.style.boxShadow = 'none';
      }
    }
  }, { passive: true });

  // Smooth scroll back to top on button click
  if (scrollBtn) {
    scrollBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // --- 3. CONTACT FORM PIPELINE (ASYNCHRONOUS SIMULATION) ---
  if (contactForm && formSuccess) {
    contactForm.addEventListener('submit', function(e) {
      e.preventDefault();
      
      // Target text fields for future integration with EmailJS / Netlify Forms / Custom Backend API
      const name = document.getElementById('formName')?.value;
      const email = document.getElementById('formEmail')?.value;
      const message = document.getElementById('formMessage')?.value;

      // Smooth transition to Success state
      contactForm.style.opacity = '0';
      setTimeout(() => {
        contactForm.style.display = 'none';
        formSuccess.style.display = 'block';
        formSuccess.style.opacity = '1';
      }, 200);
    });
  }
});