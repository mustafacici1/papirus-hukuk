/* ==========================================================================
   PAPİRÜS HUKUK & DANIŞMANLIK — INTERACTION & ANIMATION ENGINE
   GSAP + ScrollTrigger • Lenis Smooth Scroll • Lucide SVG Icons • Theme Toggle
   ========================================================================== */

(function () {
  // 1. Initialize Theme Preference (Default: Light Warm Editorial, with Dark Mode toggle)
  const savedTheme = localStorage.getItem('papirus_theme');
  if (savedTheme === 'dark') {
    document.documentElement.classList.add('dark-theme');
  }

  document.addEventListener('DOMContentLoaded', function () {
    // 2. Render Lucide SVG Icons
    if (window.lucide) {
      window.lucide.createIcons();
    }

    // 3. Theme Toggle Logic
    const themeToggleBtns = document.querySelectorAll('[data-theme-toggle]');
    function updateThemeIcons() {
      const isDark = document.documentElement.classList.contains('dark-theme');
      themeToggleBtns.forEach(btn => {
        const sunIcon = btn.querySelector('.icon-sun');
        const moonIcon = btn.querySelector('.icon-moon');
        if (sunIcon && moonIcon) {
          sunIcon.style.display = isDark ? 'block' : 'none';
          moonIcon.style.display = isDark ? 'none' : 'block';
        }
      });
    }
    updateThemeIcons();

    themeToggleBtns.forEach(btn => {
      btn.addEventListener('click', function () {
        document.documentElement.classList.toggle('dark-theme');
        const isDark = document.documentElement.classList.contains('dark-theme');
        localStorage.setItem('papirus_theme', isDark ? 'dark' : 'light');
        updateThemeIcons();
      });
    });

    // 4. Mobile Navigation Menu Toggle
    const mobileBtn = document.getElementById('mobileMenuBtn');
    const mobileMenu = document.getElementById('mobileMenu');
    const iconOpen = document.getElementById('menuIconOpen');
    const iconClose = document.getElementById('menuIconClose');

    if (mobileBtn && mobileMenu) {
      mobileBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        const isHidden = mobileMenu.classList.contains('hidden');
        if (isHidden) {
          mobileMenu.classList.remove('hidden');
          if (iconOpen) iconOpen.classList.add('hidden');
          if (iconClose) iconClose.classList.remove('hidden');
          mobileBtn.setAttribute('aria-expanded', 'true');
        } else {
          mobileMenu.classList.add('hidden');
          if (iconOpen) iconOpen.classList.remove('hidden');
          if (iconClose) iconClose.classList.add('hidden');
          mobileBtn.setAttribute('aria-expanded', 'false');
        }
      });

      document.addEventListener('click', function (e) {
        if (!mobileMenu.contains(e.target) && !mobileBtn.contains(e.target)) {
          mobileMenu.classList.add('hidden');
          if (iconOpen) iconOpen.classList.remove('hidden');
          if (iconClose) iconClose.classList.add('hidden');
          mobileBtn.setAttribute('aria-expanded', 'false');
        }
      });
    }

    // 5. Fast Page Loader Dismissal
    const loader = document.getElementById('pageLoader');
    if (loader) {
      const hideLoader = () => {
        loader.style.opacity = '0';
        loader.style.pointerEvents = 'none';
        setTimeout(() => {
          loader.style.display = 'none';
        }, 280);
      };
      if (document.readyState === 'complete') {
        hideLoader();
      } else {
        window.addEventListener('load', hideLoader);
        setTimeout(hideLoader, 800); // Fallback guarantee
      }
    }

    // 5.1. Appointment / Consultation Form (Multi-layer Reliable Email System)
    const statusMsg = document.getElementById('statusMessage');
    const statusTitle = document.getElementById('statusTitle');
    const statusBody = document.getElementById('statusBody');
    const fallbackActions = document.getElementById('mailtoFallbackActions');
    const directMailtoLink = document.getElementById('directMailtoLink');
    const gmailComposeLink = document.getElementById('gmailComposeLink');

    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('gonderildi') === '1' && statusMsg) {
      statusMsg.classList.remove('hidden');
      window.scrollTo({ top: 220, behavior: 'smooth' });
    }

    const consultationForm = document.getElementById('preConsultationForm');
    if (consultationForm) {
      consultationForm.addEventListener('submit', async function (e) {
        e.preventDefault();

        // Honeypot check against bots
        const honey = document.getElementById('honeypotField');
        if (honey && honey.value) return;

        const recipient = consultationForm.getAttribute('data-recipient') || 'mustafa.cici12@hotmail.com';
        const web3Key = (consultationForm.getAttribute('data-web3forms-key') || '').trim();

        const firstName = (document.getElementById('firstName')?.value || '').trim();
        const lastName = (document.getElementById('lastName')?.value || '').trim();
        const email = (document.getElementById('email')?.value || '').trim();
        const phone = (document.getElementById('phone')?.value || '').trim();
        const category = (document.getElementById('category')?.value || 'Belirtilmedi').trim();
        const description = (document.getElementById('description')?.value || '').trim();

        const fullName = `${firstName} ${lastName}`.trim();
        const subjectText = `Ön Görüşme Talebi: ${fullName} (${category})`;
        const bodyLines = [
          `Yeni Ön Görüşme / İletişim Formu Talebi`,
          `----------------------------------------`,
          `Ad Soyad: ${fullName}`,
          `E-Posta: ${email}`,
          `Telefon: ${phone}`,
          `Hukuki Konu: ${category}`,
          ``,
          `Uyuşmazlık / Talep Özeti:`,
          description
        ].join('\n');

        const mailtoUrl = `mailto:${recipient}?subject=${encodeURIComponent(subjectText)}&body=${encodeURIComponent(bodyLines)}`;
        const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(recipient)}&su=${encodeURIComponent(subjectText)}&body=${encodeURIComponent(bodyLines)}`;

        if (directMailtoLink) directMailtoLink.href = mailtoUrl;
        if (gmailComposeLink) gmailComposeLink.href = gmailUrl;

        const submitBtn = consultationForm.querySelector('button[type="submit"]');
        const originalBtnHtml = submitBtn ? submitBtn.innerHTML : '';
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.innerHTML = '<span>İletiliyor...</span>';
        }

        let sentViaApi = false;

        // Layer 1: Web3Forms API (if access key is configured)
        if (web3Key) {
          try {
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), 5000);
            const res = await fetch('https://api.web3forms.com/submit', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
              body: JSON.stringify({
                access_key: web3Key,
                subject: subjectText,
                from_name: 'Papirüs Hukuk Web Sitesi',
                name: fullName,
                email: email,
                phone: phone,
                category: category,
                message: description
              }),
              signal: controller.signal
            });
            clearTimeout(timer);
            const data = await res.json();
            if (data && data.success) sentViaApi = true;
          } catch (_) {
            sentViaApi = false;
          }
        }

        // Layer 2: FormSubmit AJAX with strict 3.5s timeout (never hangs)
        if (!sentViaApi) {
          try {
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), 3500);
            const res = await fetch(`https://formsubmit.co/ajax/${recipient}`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
              body: JSON.stringify({
                _subject: subjectText,
                _captcha: 'false',
                Ad_Soyad: fullName,
                Email: email,
                Telefon: phone,
                Hukuki_Konu: category,
                Aciklama: description
              }),
              signal: controller.signal
            });
            clearTimeout(timer);
            const data = await res.json();
            if (data && (data.success === 'true' || data.success === true)) {
              sentViaApi = true;
            }
          } catch (_) {
            sentViaApi = false;
          }
        }

        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnHtml;
          if (window.lucide) window.lucide.createIcons();
        }

        if (sentViaApi) {
          if (statusTitle) statusTitle.textContent = 'Formunuz Başarıyla İletilmiştir';
          if (statusBody) {
            statusBody.textContent = 'Tarafımıza ulaştırdığınız ön bilgilendirme talebi doğrudan e-posta sistemimize iletilmiştir. En geç 1-3 iş günü içinde tarafınıza geri dönüş sağlanacaktır.';
          }
          if (fallbackActions) fallbackActions.classList.add('hidden');
          if (statusMsg) statusMsg.classList.remove('hidden');
          consultationForm.reset();
          const counter = document.getElementById('charCounter');
          if (counter) counter.textContent = '0 / 1200';
          window.scrollTo({ top: 200, behavior: 'smooth' });
        } else {
          // Layer 3: Guaranteed Direct Mail Client Launch (Zero third-party dependency)
          if (statusTitle) statusTitle.textContent = 'E-Posta Gönderim Ekranınız Açıldı';
          if (statusBody) {
            statusBody.textContent = 'Form bilgileriniz eksiksiz hazırlandı ve cihazınızın e-posta uygulamasına aktarıldı. Açılan pencerede "Gönder" butonuna basarak talebinizi anında iletebilirsiniz. Pencere açılmadıysa aşağıdaki butonları kullanabilirsiniz:';
          }
          if (fallbackActions) fallbackActions.classList.remove('hidden');
          if (statusMsg) statusMsg.classList.remove('hidden');
          window.scrollTo({ top: 200, behavior: 'smooth' });
          window.location.href = mailtoUrl;
        }
      });
    }

    // 6. Initialize Lenis Smooth Scroll
    let lenis = null;
    if (window.Lenis) {
      lenis = new window.Lenis({
        duration: 1.05,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        wheelMultiplier: 1.0,
        touchMultiplier: 1.5
      });

      if (window.gsap && window.ScrollTrigger) {
        lenis.on('scroll', window.ScrollTrigger.update);
        window.gsap.ticker.add((time) => {
          lenis.raf(time * 1000);
        });
        window.gsap.ticker.lagSmoothing(0);
      } else {
        function raf(time) {
          lenis.raf(time);
          requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);
      }
    }

    // 7. GSAP Editorial Animations (Subtle, purposeful, non-distracting)
    if (window.gsap) {
      const gsap = window.gsap;
      if (window.ScrollTrigger) {
        gsap.registerPlugin(window.ScrollTrigger);
      }

      // Hero reveal
      const heroItems = document.querySelectorAll('[data-gsap="hero"]');
      if (heroItems.length > 0) {
        gsap.fromTo(
          heroItems,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            stagger: 0.1,
            ease: 'power3.out',
            clearProps: 'transform'
          }
        );
      }

      // Section & Card Scroll Reveals
      const revealBlocks = document.querySelectorAll('[data-gsap="reveal"]');
      revealBlocks.forEach((block) => {
        gsap.fromTo(
          block,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: window.ScrollTrigger
              ? {
                  trigger: block,
                  start: 'top 88%',
                  toggleActions: 'play none none none'
                }
              : undefined
          }
        );
      });

      // Staggered Grids
      const staggerGrids = document.querySelectorAll('[data-gsap-stagger]');
      staggerGrids.forEach((grid) => {
        const children = grid.children;
        if (!children.length) return;
        gsap.fromTo(
          children,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            stagger: 0.09,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: window.ScrollTrigger
              ? {
                  trigger: grid,
                  start: 'top 86%',
                  toggleActions: 'play none none none'
                }
              : undefined
          }
        );
      });
    }
  });
})();
