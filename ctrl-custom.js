function initDetectScrollingDirection() {
  let lastScrollTop = 0;
  const threshold = 10; // Minimal scroll distance to switch to up/down 
  const thresholdTop = 50; // Minimal scroll distance from top of window to start

  window.addEventListener('scroll', () => {
    const nowScrollTop = window.scrollY;

    if (Math.abs(lastScrollTop - nowScrollTop) >= threshold) {
      // Update Scroll Direction
      const direction = nowScrollTop > lastScrollTop ? 'down' : 'up';
      document.querySelectorAll('[data-scrolling-direction]').forEach(el => 
        el.setAttribute('data-scrolling-direction', direction)
      );

      // Update Scroll Started
      const started = nowScrollTop > thresholdTop;
      document.querySelectorAll('[data-scrolling-started]').forEach(el => 
        el.setAttribute('data-scrolling-started', started ? 'true' : 'false')
      );

      lastScrollTop = nowScrollTop;
    }
  });
}

function initScrollToAnchorLenis(lenis) {
  document.querySelectorAll("[data-anchor-target]").forEach(element => {
    element.addEventListener("click", function () {
      const targetScrollToAnchorLenis = this.getAttribute("data-anchor-target");

      lenis.scrollTo(targetScrollToAnchorLenis, {
        easing: (x) => (x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2),
        duration: 1.2,
        offset: 0 // Option to create an offset when there is a fixed navigation for example
      });
    });
  });
}

function initMobileHamburgerNav() {
  const header = document.querySelector('.header');
  const toggle = document.querySelector('[data-mobile-nav-toggle]');

  if (!header || !toggle) return;

  toggle.addEventListener('click', () => {
    const isActive = header.getAttribute('data-mobile-nav') === 'active';
    header.setAttribute('data-mobile-nav', isActive ? 'inactive' : 'active');
  });

  // Cerrar al hacer click en un link
  document.querySelectorAll('.nav a').forEach(link => {
    link.addEventListener('click', () => {
      header.setAttribute('data-mobile-nav', 'inactive');
    });
  });

  // ESC
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      header.setAttribute('data-mobile-nav', 'inactive');
    }
  });
}

function initModalBasic() {

  const modalGroup = document.querySelector('[data-modal-group-status]');
  const modals = document.querySelectorAll('[data-modal-name]');
  const modalTargets = document.querySelectorAll('[data-modal-target]');

  // Open modal
  modalTargets.forEach((modalTarget) => {
    modalTarget.addEventListener('click', function () {
      const modalTargetName = this.getAttribute('data-modal-target');

      // Close all modals
      modalTargets.forEach((target) => target.setAttribute('data-modal-status', 'not-active'));
      modals.forEach((modal) => modal.setAttribute('data-modal-status', 'not-active'));

      // Activate clicked modal
      document.querySelector(`[data-modal-target="${modalTargetName}"]`).setAttribute('data-modal-status', 'active');
      document.querySelector(`[data-modal-name="${modalTargetName}"]`).setAttribute('data-modal-status', 'active');

      // Set group to active
      if (modalGroup) {
        modalGroup.setAttribute('data-modal-group-status', 'active');
      }
    });
  });

  // Close modal
  document.querySelectorAll('[data-modal-close]').forEach((closeBtn) => {
    closeBtn.addEventListener('click', closeAllModals);
  });

  // Close modal on `Escape` key
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      closeAllModals();
    }
  });

  // Function to close all modals
  function closeAllModals() {
    modalTargets.forEach((target) => target.setAttribute('data-modal-status', 'not-active'));
    
    if (modalGroup) {
      modalGroup.setAttribute('data-modal-group-status', 'not-active');
    }
  }
}

function initBasicFormValidation() {
  const forms = document.querySelectorAll('[data-form-validate]');

  forms.forEach((form) => {
    const fields = form.querySelectorAll('[data-validate] input, [data-validate] textarea');
    const submitButtonDiv = form.querySelector('[data-submit]'); // The div wrapping the submit button
    const submitInput = submitButtonDiv.querySelector('input[type="submit"]'); // The actual submit button

    // Capture the form load time
    const formLoadTime = new Date().getTime(); // Timestamp when the form was loaded

    // Function to validate individual fields (input or textarea)
    const validateField = (field) => {
      const parent = field.closest('[data-validate]'); // Get the parent div
      const minLength = field.getAttribute('min');
      const maxLength = field.getAttribute('max');
      const type = field.getAttribute('type');
      let isValid = true;

      // Check if the field has content
      if (field.value.trim() !== '') {
        parent.classList.add('is--filled');
      } else {
        parent.classList.remove('is--filled');
      }

      // Validation logic for min and max length
      if (minLength && field.value.length < minLength) {
        isValid = false;
      }

      if (maxLength && field.value.length > maxLength) {
        isValid = false;
      }

      // Validation logic for email input type
      if (type === 'email' && !/\S+@\S+\.\S+/.test(field.value)) {
        isValid = false;
      }

      // Add or remove success/error classes on the parent div
      if (isValid) {
        parent.classList.remove('is--error');
        parent.classList.add('is--success');
      } else {
        parent.classList.remove('is--success');
        parent.classList.add('is--error');
      }

      return isValid;
    };

    // Function to start live validation for a field
    const startLiveValidation = (field) => {
      field.addEventListener('input', function () {
        validateField(field);
      });
    };

    // Function to validate and start live validation for all fields, focusing on the first field with an error
    const validateAndStartLiveValidationForAll = () => {
      let allValid = true;
      let firstInvalidField = null;

      fields.forEach((field) => {
        const valid = validateField(field);
        if (!valid && !firstInvalidField) {
          firstInvalidField = field; // Track the first invalid field
        }
        if (!valid) {
          allValid = false;
        }
        startLiveValidation(field); // Start live validation for all fields
      });

      // If there is an invalid field, focus on the first one
      if (firstInvalidField) {
        firstInvalidField.focus();
      }

      return allValid;
    };

    // Anti-spam: Check if form was filled too quickly
    const isSpam = () => {
      const currentTime = new Date().getTime();
      const timeDifference = (currentTime - formLoadTime) / 1000; // Convert milliseconds to seconds
      return timeDifference < 5; // Return true if form is filled within 5 seconds
    };

    // Handle clicking the custom submit button
    submitButtonDiv.addEventListener('click', function () {
      // Validate the form first
      if (validateAndStartLiveValidationForAll()) {
        // Only check for spam after all fields are valid
        if (isSpam()) {
          alert('Form submitted too quickly. Please try again.');
          return; // Stop form submission
        }
        submitInput.click(); // Simulate a click on the <input type="submit">
      }
    });

    // Handle pressing the "Enter" key
    form.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' && event.target.tagName !== 'TEXTAREA') {
        event.preventDefault(); // Prevent the default form submission

        // Validate the form first
        if (validateAndStartLiveValidationForAll()) {
          // Only check for spam after all fields are valid
          if (isSpam()) {
            alert('Form submitted too quickly. Please try again.');
            return; // Stop form submission
          }
          submitInput.click(); // Trigger our custom form submission
        }
      }
    });
  });
}

function initAppearElements() {
  document.querySelectorAll('[data-appear]').forEach(el => {
    const appearType = el.getAttribute('data-appear');

    if (appearType === 'scale') {
      gsap.fromTo(el,
        { scale: 0 },
        {
          scale: 1,
          duration: 1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: "top 80%",
            toggleActions: "play none none reverse"
          }
        }
      );
    }

    if (appearType === 'width') {
      const finalWidth = getComputedStyle(el).width;

      gsap.fromTo(el,
        { width: '0%' },
        {
          width: finalWidth,
          duration: 1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: "top 80%",
            toggleActions: "play none none reverse"
          }
        }
      );
    }
  });
}

function initSplitText() {
  document.querySelectorAll('[data-split]').forEach(el => {
    const text = el.textContent;
    el.textContent = '';
    
    const letters = text.split('').map(char => {
      const wrapper = document.createElement('span');
      wrapper.style.display = 'inline-block';
      wrapper.style.overflow = 'hidden';
      wrapper.style.verticalAlign = 'baseline';

      const inner = document.createElement('span');
      inner.textContent = char;
      inner.style.display = 'inline-block';
      inner.style.transform = 'translateY(100%)';

      wrapper.appendChild(inner);
      el.appendChild(wrapper);

      return inner;
    });

    gsap.to(letters, {
      y: 0,
      duration: 0.6,
      ease: "power2.out",
      stagger: 0.08,
      scrollTrigger: {
        trigger: el,
        start: "top 80%",
        toggleActions: "play none none reverse"
      }
    });
  });
}

function initScrollSlides() {
  if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) return;

  const slides = document.querySelectorAll(".scroll-slide");
  const totalSlides = slides.length;

  slides.forEach((slide, index) => {
    const pin = slide.querySelector(".scroll-pin");
    const stage = slide.querySelector(".scroll-stage");

    if (!pin || !stage) return;

    const isLast = index === totalSlides - 1;

    // 1. Animación de Escala y Movimiento (Para todos)
    gsap.fromTo(stage, 
      { z: 0, scale: 1 },
      {
        z: -300,
        scale: 0.75,
        ease: "none",
        scrollTrigger: {
          trigger: slide,
          start: "top top",
          end: "+=100%",
          scrub: true,
          pin: pin,
          invalidateOnRefresh: true
        }
      }
    );

    // 2. Animación de Opacidad (SOLO si NO es el último slide)
    if (!isLast) {
      gsap.to(stage, {
        autoAlpha: 0,
        ease: "none",
        scrollTrigger: {
          trigger: slide,
          start: "top -50%", // Empieza a desvanecer a la mitad del scroll
          end: "top -100%",  // Termina de desvanecer al final
          scrub: true
        }
      });
    }
  });
}

function initSkeletonWords() {
  document.querySelectorAll("[data-skeleton]").forEach(target => {

    // Split into words
    const split = new SplitText(target, {
      type: "words",
      wordsClass: "word"
    });

    // Wrap each word
    split.words.forEach(word => {
      const wrap = document.createElement("span");
      wrap.classList.add("word-wrap");
      word.parentNode.insertBefore(wrap, word);
      wrap.appendChild(word);

      const overlay = document.createElement("span");
      overlay.classList.add("skeleton-overlay");
      wrap.appendChild(overlay);
    });

    const overlays = target.querySelectorAll(".skeleton-overlay");
    const words = target.querySelectorAll(".word");

    const pulseColor = gsap.getProperty(target, "--skeleton-pulse");

    gsap.timeline({
      scrollTrigger: {
        trigger: target,
        start: "top 85%",
        once: true
      }
    })
    .to(overlays, {
      backgroundColor: pulseColor,
      duration: 0.3,
      yoyo: true,
      repeat: 0.5,
      stagger: 0.05,
      ease: "power1.inOut"
    })
    .to(overlays, {
      opacity: 0,
      stagger: 0.05,
      onComplete: () => overlays.forEach(o => o.remove())
    })
    .to(words, {
      autoAlpha: 1,
      stagger: 0.05
    }, "<");
  });
}

document.addEventListener("DOMContentLoaded", async () => {

  const lenis = new Lenis();
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  initDetectScrollingDirection();
  initScrollToAnchorLenis(lenis);
  initMobileHamburgerNav();
  initModalBasic();
  initBasicFormValidation();
  initAppearElements();
  initScrollSlides();

  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }
  
  initSplitText();
  initSkeletonWords();

  ScrollTrigger.refresh();
});
