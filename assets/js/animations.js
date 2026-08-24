document.addEventListener("DOMContentLoaded", () => {
    // Master timeline for initial load
    const tl = gsap.timeline();
    
    // 1. Header Drops In (Softly)
    tl.fromTo("#main-header", 
        { y: -50, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.5, ease: "power3.out" }
    )
    
    // 2. Track slowly fades in
    .fromTo(".gallery-track-container",
        { opacity: 0 },
        { opacity: 1, duration: 2, ease: "power2.out" },
        "-=1"
    )
    
    // 3. Bottom Right Text fades up
    .fromTo(".hero-bottom-right",
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 1.5, ease: "power3.out" },
        "-=1.5"
    )
    
    // 3.5 Bottom Left Text fades up
    .fromTo(".hero-bottom-left",
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 1.5, ease: "power3.out" },
        "-=1.2"
    )
    
    // 4. Decorative Frame fades in
    .fromTo(".hero-frame",
        { opacity: 0, scale: 0.95 },
        { opacity: 1, scale: 1, duration: 2, ease: "power2.out" },
        "-=1"
    );

    // Smooth Scroll for Hash Links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            
            // Close mobile menu if open
            const mobileToggle = document.getElementById('mobile-toggle');
            const mobileMenu = document.getElementById('mobile-menu');
            if(mobileToggle && mobileMenu) {
                mobileToggle.classList.remove('open');
                mobileMenu.classList.remove('open');
            }
            
            const target = document.querySelector(this.getAttribute('href'));
            if(target) {
                const targetPosition = target.getBoundingClientRect().top + window.scrollY;
                window.scrollTo({
                    top: targetPosition - 100, // Offset for fixed header
                    behavior: 'smooth'
                });
            }
        });
    });
    
    // Floating Love (Hearts) Spawner
    function spawnHeart() {
        const container = document.querySelector(".hero-floating-love");
        if (!container) return;

        // Create the heart element
        const heart = document.createElement("div");
        heart.classList.add("floating-heart");
        // Using an HTML entity for a solid heart. You can also use an SVG here.
        heart.innerHTML = "&#10084;"; 
        
        // Randomize starting properties
        const startLeft = Math.random() * 100; // 0% to 100%
        const startSize = 10 + Math.random() * 20; // 10px to 30px
        const duration = 10 + Math.random() * 10; // 10s to 20s
        const sway = (Math.random() - 0.5) * 200; // -100px to +100px horizontal sway
        
        heart.style.left = `${startLeft}%`;
        heart.style.fontSize = `${startSize}px`;
        
        container.appendChild(heart);
        
        // Animate using GSAP
        gsap.to(heart, {
            y: -window.innerHeight - 100, // Move past the top of the screen
            x: sway, // Sway side to side
            rotation: (Math.random() - 0.5) * 60, // Slight rotation
            opacity: 0, // Fade out as it goes up
            duration: duration,
            ease: "none",
            onComplete: () => {
                heart.remove(); // Clean up DOM
            }
        });
    }

    // Spawn a heart every 800ms
    setInterval(spawnHeart, 800);
    
    // Spawn a few immediately on load
    for(let i=0; i<5; i++) {
        setTimeout(spawnHeart, i * 200);
    }
    
    // Mobile Menu Toggle
    const mobileToggle = document.getElementById('mobile-toggle');
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileNavItems = document.querySelectorAll('.mobile-nav-item, .mobile-cta');

    if (mobileToggle && mobileMenu) {
        mobileToggle.addEventListener('click', () => {
            mobileToggle.classList.toggle('open');
            mobileMenu.classList.toggle('open');
        });

        // Close menu when clicking a link
        mobileNavItems.forEach(item => {
            item.addEventListener('click', () => {
                mobileToggle.classList.remove('open');
                mobileMenu.classList.remove('open');
            });
        });
    }

    // Scroll listener for expanding mobile header
    const mainHeader = document.getElementById('main-header');
    if (mainHeader) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                mainHeader.classList.add('scrolled');
            } else {
                mainHeader.classList.remove('scrolled');
                // Close menu if user scrolls back to very top
                if (mobileMenu && mobileMenu.classList.contains('open')) {
                    mobileToggle.classList.remove('open');
                    mobileMenu.classList.remove('open');
                }
            }
        });
    }

    // Premium Sliders logic: Drag to scroll & Arrows
    const carousels = document.querySelectorAll('.swipe-carousel-container');
    
    carousels.forEach(container => {
        const track = container.querySelector('.swipe-carousel-track');
        const leftBtn = container.querySelector('.slider-arrow-left');
        const rightBtn = container.querySelector('.slider-arrow-right');
        
        if(!track) return;

        // Arrow clicking
        if (leftBtn) {
            leftBtn.addEventListener('click', () => {
                track.scrollBy({ left: -400, behavior: 'smooth' });
            });
        }
        if (rightBtn) {
            rightBtn.addEventListener('click', () => {
                track.scrollBy({ left: 400, behavior: 'smooth' });
            });
        }

        // Drag to scroll logic for desktop
        let isDown = false;
        let startX;
        let scrollLeft;

        track.addEventListener('mousedown', (e) => {
            isDown = true;
            track.classList.add('active');
            startX = e.pageX - track.offsetLeft;
            scrollLeft = track.scrollLeft;
            // Disable scroll snapping during drag for smoother feel
            track.style.scrollSnapType = 'none';
        });

        track.addEventListener('mouseleave', () => {
            isDown = false;
            track.classList.remove('active');
            track.style.scrollSnapType = 'x mandatory';
        });

        track.addEventListener('mouseup', () => {
            isDown = false;
            track.classList.remove('active');
            track.style.scrollSnapType = 'x mandatory';
        });

        track.addEventListener('mousemove', (e) => {
            if (!isDown) return;
            e.preventDefault();
            const x = e.pageX - track.offsetLeft;
            const walk = (x - startX) * 2; // Scroll-fast multiplier
            track.scrollLeft = scrollLeft - walk;
        });
    });

    // Dynamic Thematic Background Glows
    const serviceRows = document.querySelectorAll('.service-feed-row');
    const servicesSection = document.querySelector('.services-feed-section');

    if (serviceRows.length > 0 && servicesSection) {
        // Define glow colors for each theme
        const themeColors = {
            'theme-romantic': {
                glow1: 'rgba(242, 196, 206, 0.7)', // Pink
                glow2: 'rgba(255, 228, 204, 0.7)'  // Peach
            },
            'theme-structural': {
                glow1: 'rgba(196, 213, 232, 0.7)', // Steel blue
                glow2: 'rgba(215, 222, 218, 0.7)'  // Cool grey
            },
            'theme-commercial': {
                glow1: 'rgba(245, 220, 175, 0.7)', // Golden amber
                glow2: 'rgba(219, 227, 214, 0.7)'  // Sage green
            },
            'theme-fashion': {
                glow1: 'rgba(230, 220, 210, 0.7)', // Warm cream
                glow2: 'rgba(210, 200, 210, 0.7)'  // Dusty lavender
            }
        };

        const observerOptions = {
            root: null,
            rootMargin: '0px',
            threshold: 0.5 // Trigger when row is 50% visible
        };

        const rowObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const theme = entry.target.getAttribute('data-theme');
                    if (themeColors[theme]) {
                        servicesSection.style.setProperty('--glow-color-1', themeColors[theme].glow1);
                        servicesSection.style.setProperty('--glow-color-2', themeColors[theme].glow2);
                    }
                }
            });
        }, observerOptions);

        serviceRows.forEach(row => {
            rowObserver.observe(row);
        });
    }
});

document.addEventListener('DOMContentLoaded', () => {
    // Lightbox Functionality with Navigation
    const lightbox = document.getElementById('image-lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const closeBtn = document.querySelector('.lightbox-close');
    const prevBtn = document.querySelector('.lightbox-nav.prev');
    const nextBtn = document.querySelector('.lightbox-nav.next');
    
    let currentGallery = [];
    let currentLightboxIndex = 0;
    
    // Group images by their carousel track
    const tracks = document.querySelectorAll('.swipe-carousel-track, .hero-gallery-track');
    
    tracks.forEach(track => {
        const imagesInTrack = track.querySelectorAll('.swipe-img, .g-img');
        
        imagesInTrack.forEach((img, index) => {
            img.style.cursor = 'zoom-in';
            
            img.addEventListener('click', () => {
                // Populate current gallery with URLs from this track
                currentGallery = Array.from(imagesInTrack).map(i => {
                    const match = i.style.backgroundImage.match(/url\(["']?(.*?)["']?\)/);
                    return match ? match[1] : '';
                }).filter(url => url !== '');
                
                currentLightboxIndex = index;
                showLightboxImage(currentLightboxIndex);
            });
        });
    });
    
    function showLightboxImage(index) {
        if(currentGallery.length === 0) return;
        
        // Handle wrap around
        if (index < 0) index = currentGallery.length - 1;
        if (index >= currentGallery.length) index = 0;
        
        currentLightboxIndex = index;
        
        // Add a tiny fade effect during transition
        lightboxImg.style.opacity = '0';
        setTimeout(() => {
            lightboxImg.src = currentGallery[currentLightboxIndex];
            lightboxImg.style.opacity = '1';
        }, 150);
        
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
    
    // Function to close lightbox
    const closeLightbox = () => {
        lightbox.classList.remove('active');
        document.body.style.overflow = ''; // Restore scrolling
        
        setTimeout(() => {
            if(!lightbox.classList.contains('active')) {
                lightboxImg.src = '';
            }
        }, 500); 
    };
    
    // Navigation Listeners
    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    
    if (prevBtn) {
        prevBtn.addEventListener('click', (e) => { 
            e.stopPropagation(); 
            showLightboxImage(currentLightboxIndex - 1); 
        });
    }
    
    if (nextBtn) {
        nextBtn.addEventListener('click', (e) => { 
            e.stopPropagation(); 
            showLightboxImage(currentLightboxIndex + 1); 
        });
    }
    
    // Close when clicking outside the image (on the overlay backdrop)
    if (lightbox) {
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox || e.target.classList.contains('lightbox-content')) {
                closeLightbox();
            }
        });
    }
    
    // Keyboard support for Arrow keys and Escape
    document.addEventListener('keydown', (e) => {
        if (lightbox && lightbox.classList.contains('active')) {
            if (e.key === 'Escape') closeLightbox();
            if (e.key === 'ArrowLeft') showLightboxImage(currentLightboxIndex - 1);
            if (e.key === 'ArrowRight') showLightboxImage(currentLightboxIndex + 1);
        }
    });
});

document.addEventListener('DOMContentLoaded', () => {
    // Studio On Hire Slider
    const studioSlides = document.querySelectorAll('.studio-slide');
    const studioDots = document.querySelectorAll('.studio-dot');
    
    if (studioSlides.length > 0) {
        let currentSlide = 0;
        let slideInterval;
        
        const goToSlide = (index) => {
            // Remove active from all
            studioSlides.forEach(slide => slide.classList.remove('active'));
            studioDots.forEach(dot => dot.classList.remove('active'));
            
            // Add active to current
            studioSlides[index].classList.add('active');
            studioDots[index].classList.add('active');
            currentSlide = index;
        };
        
        const nextSlide = () => {
            let next = currentSlide + 1;
            if (next >= studioSlides.length) next = 0;
            goToSlide(next);
        };
        
        // Start auto slide
        const startSlide = () => {
            slideInterval = setInterval(nextSlide, 4000); // 4 seconds per slide
        };
        
        // Stop on hover
        const studioSliderContainer = document.querySelector('.studio-gallery-col');
        if (studioSliderContainer) {
            studioSliderContainer.addEventListener('mouseenter', () => clearInterval(slideInterval));
            studioSliderContainer.addEventListener('mouseleave', startSlide);
        }
        
        // Click dots to navigate
        studioDots.forEach((dot, index) => {
            dot.addEventListener('click', () => {
                goToSlide(index);
            });
        });
        
        startSlide();
    }
});

/* ==========================================================================
   Golden Sprinkles Particle Animation
   ========================================================================== */
const canvas = document.getElementById('gold-particles');
if (canvas) {
    const ctx = canvas.getContext('2d');
    
    let width, height;
    let particles = [];
    
    function initCanvas() {
        width = canvas.parentElement.offsetWidth;
        height = canvas.parentElement.offsetHeight;
        canvas.width = width;
        canvas.height = height;
        
        // Recreate particles on resize
        particles = [];
        const numParticles = Math.floor((width * height) / 15000); // Density
        for (let i = 0; i < numParticles; i++) {
            particles.push({
                x: Math.random() * width,
                y: Math.random() * height,
                radius: Math.random() * 2.5 + 0.5,
                opacity: Math.random() * 0.5 + 0.1,
                speedY: Math.random() * 1.5 + 0.5,
                speedX: (Math.random() - 0.5) * 1
            });
        }
    }
    
    function animateParticles() {
        ctx.clearRect(0, 0, width, height);
        
        particles.forEach(p => {
            // Move particles upwards
            p.y -= p.speedY;
            p.x += p.speedX;
            
            // Loop particles back to bottom
            if (p.y < -10) {
                p.y = height + 10;
                p.x = Math.random() * width;
            }
            
            // Draw particle
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(203, 170, 106, " + p.opacity + ")"; // Gold color: #CBAA6A
            ctx.fill();
        });
        
        requestAnimationFrame(animateParticles);
    }
    
    initCanvas();
    animateParticles();
    
    window.addEventListener('resize', initCanvas);
}

document.addEventListener('DOMContentLoaded', () => {
    // Ultimate Custom Cursor Logic
    const cursorDot = document.querySelector('.cursor-dot');
    const cursorOutline = document.querySelector('.cursor-outline');
    
    // Only run on non-touch devices
    if (cursorDot && cursorOutline && window.matchMedia("(pointer: fine)").matches) {
        let mouseX = window.innerWidth / 2;
        let mouseY = window.innerHeight / 2;
        let outlineX = mouseX;
        let outlineY = mouseY;
        
        window.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            
            // Move inner dot instantly
            cursorDot.style.top = mouseY + 'px';
            cursorDot.style.left = mouseX + 'px';
        });
        
        // Smooth trailing loop (Linear Interpolation)
        const renderCursor = () => {
            outlineX += (mouseX - outlineX) * 0.15;
            outlineY += (mouseY - outlineY) * 0.15;
            
            cursorOutline.style.top = outlineY + 'px';
            cursorOutline.style.left = outlineX + 'px';
            
            requestAnimationFrame(renderCursor);
        };
        renderCursor();
        
        // Setup Hover Effects for interactable elements
        const setupHoverEffects = () => {
            const interactables = document.querySelectorAll('a, button, .swipe-img, .lightbox-nav, .lightbox-close, .g-img');
            
            interactables.forEach(el => {
                if(el.dataset.cursorAttached) return;
                el.dataset.cursorAttached = 'true';
                
                el.addEventListener('mouseenter', () => {
                    cursorOutline.classList.add('hover');
                    cursorDot.classList.add('hover');
                });
                
                el.addEventListener('mouseleave', () => {
                    cursorOutline.classList.remove('hover');
                    cursorDot.classList.remove('hover');
                });
            });
        };
        
        // Initial setup and fallback for dynamic elements
        setupHoverEffects();
        
        // Fallback event delegation for anything missed or dynamically added (like lightbox)
        document.addEventListener('mouseover', (e) => {
            const target = e.target.closest('a, button, .swipe-img, .lightbox-nav, .lightbox-close, .g-img');
            if (target) {
                cursorOutline.classList.add('hover');
                cursorDot.classList.add('hover');
            }
        });
        
        document.addEventListener('mouseout', (e) => {
            const target = e.target.closest('a, button, .swipe-img, .lightbox-nav, .lightbox-close, .g-img');
            if (target) {
                cursorOutline.classList.remove('hover');
                cursorDot.classList.remove('hover');
            }
        });
    }
});

document.addEventListener('DOMContentLoaded', () => {
    // Mobile Services Dropdown Toggle
    const mobileServicesBtn = document.getElementById('mobile-services-btn');
    const mobileServicesContent = document.getElementById('mobile-services-content');
    
    if(mobileServicesBtn && mobileServicesContent) {
        mobileServicesBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            mobileServicesContent.classList.toggle('open');
            // Toggle arrow direction if needed
            const arrow = mobileServicesBtn.querySelector('.arrow');
            if(arrow) {
                if(mobileServicesContent.classList.contains('open')) {
                    arrow.innerHTML = '&#9652;'; // Up arrow
                } else {
                    arrow.innerHTML = '&#9662;'; // Down arrow
                }
            }
        });
    }

    // Optional: Close dropdown when a sub-link is clicked
    if(mobileServicesContent) {
        const subLinks = mobileServicesContent.querySelectorAll('a');
        subLinks.forEach(link => {
            link.addEventListener('click', () => {
                const mobileToggle = document.getElementById('mobile-toggle');
                const mobileMenu = document.getElementById('mobile-menu');
                if(mobileToggle && mobileMenu) {
                    mobileToggle.classList.remove('open');
                    mobileMenu.classList.remove('open');
                }
            });
        });
    }
});

document.addEventListener('DOMContentLoaded', () => {
    // Floating Action Buttons (Scroll to Top)
    const fabTop = document.getElementById('fab-top');
    
    if (fabTop) {
        // Show/hide based on scroll position
        window.addEventListener('scroll', () => {
            if (window.scrollY > 400) {
                fabTop.classList.add('visible');
            } else {
                fabTop.classList.remove('visible');
            }
        });
        
        // Scroll to top on click
        fabTop.addEventListener('click', (e) => {
            e.preventDefault();
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
});

document.addEventListener('DOMContentLoaded', () => {
    // Studio Stats Counter Animation
    const counters = document.querySelectorAll('.stat-counter');
    if (counters.length === 0) return;

    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const counter = entry.target;
                const target = parseInt(counter.getAttribute('data-target'));
                const suffix = counter.getAttribute('data-suffix') || '';
                const duration = 2000; // 2 seconds
                let startTime = null;

                const step = (timestamp) => {
                    if (!startTime) startTime = timestamp;
                    const progress = Math.min((timestamp - startTime) / duration, 1);
                    const easeProgress = progress * (2 - progress); // ease-out quad
                    const current = Math.floor(easeProgress * target);
                    
                    counter.innerText = current + suffix;
                    
                    if (progress < 1) {
                        window.requestAnimationFrame(step);
                    } else {
                        counter.innerText = target + suffix;
                    }
                };
                window.requestAnimationFrame(step);
                obs.unobserve(counter);
            }
        });
    }, { threshold: 0.5 });

    counters.forEach(counter => observer.observe(counter));
});
