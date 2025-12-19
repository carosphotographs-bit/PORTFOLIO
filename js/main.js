// ========================================
// Custom Cursor
// ========================================
const cursor = document.querySelector('.cursor');
const cursorFollower = document.querySelector('.cursor-follower');

let mouseX = 0;
let mouseY = 0;
let cursorX = 0;
let cursorY = 0;
let followerX = 0;
let followerY = 0;

document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
});

function animateCursor() {
    // Cursor follows mouse directly
    cursorX += (mouseX - cursorX) * 0.2;
    cursorY += (mouseY - cursorY) * 0.2;
    cursor.style.left = cursorX - 4 + 'px';
    cursor.style.top = cursorY - 4 + 'px';
    
    // Follower has more lag
    followerX += (mouseX - followerX) * 0.1;
    followerY += (mouseY - followerY) * 0.1;
    cursorFollower.style.left = followerX - 16 + 'px';
    cursorFollower.style.top = followerY - 16 + 'px';
    
    requestAnimationFrame(animateCursor);
}
animateCursor();

// Cursor hover effects
const hoverElements = document.querySelectorAll('a, button, .gallery-item, .art-item, .slide-dot');
hoverElements.forEach(el => {
    el.addEventListener('mouseenter', () => {
        document.body.classList.add('cursor-hover');
    });
    el.addEventListener('mouseleave', () => {
        document.body.classList.remove('cursor-hover');
    });
});

// ========================================
// Hero Slideshow with Scroll-Based Flip
// ========================================
const slides = document.querySelectorAll('.slide');
const slideDots = document.querySelectorAll('.slide-dot');
const currentSlideEl = document.querySelector('.current-slide');
const totalSlides = slides.length;
let currentSlide = 0;
let isTransitioning = false;
let autoSlideInterval;
let lastScrollY = 0;
let scrollThreshold = 100;
let scrollAccumulator = 0;

// Initialize slideshow
function initSlideshow() {
    if (slides.length === 0) return;
    
    // Set initial state
    slides[0].classList.add('active');
    if (slideDots.length > 0) slideDots[0].classList.add('active');
    
    // Start auto-advance
    startAutoSlide();
    
    // Dot click handlers
    slideDots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            if (!isTransitioning && currentSlide !== index) {
                goToSlide(index);
            }
        });
    });
}

function goToSlide(newIndex, useFlip = true) {
    if (isTransitioning || newIndex === currentSlide) return;
    isTransitioning = true;
    
    const currentSlideEl = slides[currentSlide];
    const newSlideEl = slides[newIndex];
    
    if (useFlip) {
        // Flip animation
        currentSlideEl.classList.add('flip-exit');
        
        setTimeout(() => {
            currentSlideEl.classList.remove('active', 'flip-exit');
            newSlideEl.classList.add('flip-enter', 'active');
            
            setTimeout(() => {
                newSlideEl.classList.remove('flip-enter');
                isTransitioning = false;
            }, 800);
        }, 400);
    } else {
        // Fade transition
        currentSlideEl.classList.remove('active');
        newSlideEl.classList.add('active');
        
        setTimeout(() => {
            isTransitioning = false;
        }, 1200);
    }
    
    // Update dots
    slideDots.forEach((dot, i) => {
        dot.classList.toggle('active', i === newIndex);
    });
    
    // Update counter
    const counterEl = document.querySelector('.current-slide');
    if (counterEl) {
        counterEl.textContent = String(newIndex + 1).padStart(2, '0');
    }
    
    currentSlide = newIndex;
    
    // Reset auto-slide timer
    resetAutoSlide();
}

function nextSlide() {
    const next = (currentSlide + 1) % totalSlides;
    goToSlide(next, true);
}

function prevSlide() {
    const prev = (currentSlide - 1 + totalSlides) % totalSlides;
    goToSlide(prev, true);
}

function startAutoSlide() {
    autoSlideInterval = setInterval(() => {
        nextSlide();
    }, 6000);
}

function resetAutoSlide() {
    clearInterval(autoSlideInterval);
    startAutoSlide();
}

// Scroll-based slide change (only in hero section)
let heroSection = document.querySelector('.hero');

window.addEventListener('wheel', (e) => {
    if (!heroSection) return;
    
    const heroRect = heroSection.getBoundingClientRect();
    const isInHero = heroRect.top <= 0 && heroRect.bottom > window.innerHeight * 0.5;
    
    if (isInHero && !isTransitioning) {
        scrollAccumulator += Math.abs(e.deltaY);
        
        if (scrollAccumulator > scrollThreshold) {
            if (e.deltaY > 0) {
                nextSlide();
            } else {
                prevSlide();
            }
            scrollAccumulator = 0;
        }
    }
}, { passive: true });

// Initialize slideshow
initSlideshow();

// ========================================
// Scroll-Based Text Highlighting
// ========================================
const highlightElements = document.querySelectorAll('[data-scroll-highlight]');
let highlightIndex = 0;
let lastHighlightScroll = 0;
const highlightScrollStep = 50;

function updateTextHighlight() {
    const scrollY = window.scrollY;
    const heroHeight = heroSection ? heroSection.offsetHeight : window.innerHeight;
    
    // Only highlight within hero section
    if (scrollY < heroHeight) {
        const scrollProgress = scrollY / (heroHeight * 0.6);
        const targetIndex = Math.floor(scrollProgress * highlightElements.length);
        
        highlightElements.forEach((el, index) => {
            if (index <= targetIndex) {
                el.classList.add('highlight');
            } else {
                el.classList.remove('highlight');
            }
        });
    }
}

// Throttled scroll handler for highlighting
let highlightTicking = false;
window.addEventListener('scroll', () => {
    if (!highlightTicking) {
        requestAnimationFrame(() => {
            updateTextHighlight();
            updateAboutTextHighlight();
            highlightTicking = false;
        });
        highlightTicking = true;
    }
});

// ========================================
// About Section - Word-by-Word Highlight
// ========================================
const aboutSection = document.querySelector('.about-intro-section');
const animatedTextBlocks = document.querySelectorAll('.animated-text');

function updateAboutTextHighlight() {
    if (!aboutSection) return;
    
    const sectionRect = aboutSection.getBoundingClientRect();
    const sectionTop = sectionRect.top;
    const sectionHeight = sectionRect.height;
    const windowHeight = window.innerHeight;
    
    // Check if section is in view
    if (sectionTop < windowHeight && sectionTop > -sectionHeight) {
        animatedTextBlocks.forEach((block) => {
            const blockRect = block.getBoundingClientRect();
            const words = block.querySelectorAll('.word');
            const totalWords = words.length;
            
            // Calculate how far through the block we've scrolled
            const blockStart = blockRect.top - windowHeight * 0.7;
            const blockEnd = blockRect.top - windowHeight * 0.3;
            const blockProgress = Math.max(0, Math.min(1, -blockStart / (blockEnd - blockStart + blockRect.height * 0.5)));
            
            // Activate words based on scroll progress
            const activeCount = Math.floor(blockProgress * totalWords);
            
            words.forEach((word, index) => {
                if (index < activeCount) {
                    word.classList.add('active');
                } else {
                    word.classList.remove('active');
                }
            });
        });
    }
}

// Initial check on load
document.addEventListener('DOMContentLoaded', () => {
    updateAboutTextHighlight();
});

// ========================================
// Mobile Navigation
// ========================================
const navToggle = document.querySelector('.nav-toggle');
const navMenu = document.querySelector('.nav-menu');
const navLinks = document.querySelectorAll('.nav-link');

navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('active');
    navMenu.classList.toggle('active');
});

navLinks.forEach(link => {
    link.addEventListener('click', () => {
        navToggle.classList.remove('active');
        navMenu.classList.remove('active');
    });
});

// ========================================
// Active Navigation Link
// ========================================
const sections = document.querySelectorAll('section');

function updateActiveNav() {
    const scrollPosition = window.scrollY + 100;
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.offsetHeight;
        const sectionId = section.getAttribute('id');
        
        if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${sectionId}`) {
                    link.classList.add('active');
                }
            });
        }
    });
}

window.addEventListener('scroll', updateActiveNav);

// ========================================
// Scroll Reveal Animations
// ========================================
const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.1
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, observerOptions);

// Observe sections
document.querySelectorAll('.section').forEach(section => {
    observer.observe(section);
});

// Observe gallery items
document.querySelectorAll('.gallery-item').forEach(item => {
    observer.observe(item);
});

// Observe art items
document.querySelectorAll('.art-item').forEach(item => {
    observer.observe(item);
});

// ========================================
// Smooth Scroll for Anchor Links
// ========================================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const headerOffset = 80;
            const elementPosition = target.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
        }
    });
});

// ========================================
// Parallax Effect for Floating Elements
// ========================================
const floatingLeaves = document.querySelectorAll('.float-leaf');
const floatingParticles = document.querySelectorAll('.float-particle');

window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const hero = document.querySelector('.hero');
    if (!hero) return;
    
    const heroHeight = hero.offsetHeight;
    
    if (scrolled < heroHeight) {
        // Parallax for floating elements
        floatingLeaves.forEach((leaf, index) => {
            const speed = 0.1 + (index * 0.05);
            leaf.style.transform = `translateY(${scrolled * speed}px)`;
        });
        
        floatingParticles.forEach((particle, index) => {
            const speed = 0.15 + (index * 0.03);
            particle.style.transform = `translateY(${scrolled * speed}px)`;
        });
    }
});

// ========================================
// Form Handling
// ========================================
const contactForm = document.querySelector('.contact-form');

contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Get form data
    const formData = new FormData(contactForm);
    const data = Object.fromEntries(formData);
    
    // Simple validation feedback
    const submitBtn = contactForm.querySelector('.btn-primary');
    const originalText = submitBtn.innerHTML;
    
    submitBtn.innerHTML = '<span>Sending...</span>';
    submitBtn.disabled = true;
    
    // Simulate form submission (replace with actual form handling)
    setTimeout(() => {
        submitBtn.innerHTML = '<span>Message Sent!</span>';
        submitBtn.style.background = '#9CAF88';
        
        // Reset form
        contactForm.reset();
        
        // Reset button after delay
        setTimeout(() => {
            submitBtn.innerHTML = originalText;
            submitBtn.style.background = '';
            submitBtn.disabled = false;
        }, 3000);
    }, 1500);
});

// ========================================
// Image Loading Animation
// ========================================
const placeholderImages = document.querySelectorAll('.placeholder-image');

placeholderImages.forEach(img => {
    img.style.opacity = '0';
    img.style.transition = 'opacity 0.6s ease';
    
    // Simulate image load
    setTimeout(() => {
        img.style.opacity = '1';
    }, 100);
});

// ========================================
// Magnetic Button Effect
// ========================================
const magneticButtons = document.querySelectorAll('.btn-primary, .btn-secondary, .hero-cta');

magneticButtons.forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        
        btn.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px)`;
    });
    
    btn.addEventListener('mouseleave', () => {
        btn.style.transform = 'translate(0, 0)';
    });
});

// ========================================
// Gallery Item Tilt Effect
// ========================================
const galleryItems = document.querySelectorAll('.gallery-item');

galleryItems.forEach(item => {
    item.addEventListener('mousemove', (e) => {
        const rect = item.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        
        const tiltX = (y - 0.5) * 10;
        const tiltY = (x - 0.5) * -10;
        
        item.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(1.02)`;
    });
    
    item.addEventListener('mouseleave', () => {
        item.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale(1)';
    });
});

// ========================================
// Text Split Animation (for titles)
// ========================================
function splitText(element) {
    const text = element.textContent;
    element.innerHTML = '';
    
    text.split('').forEach((char, i) => {
        const span = document.createElement('span');
        span.textContent = char === ' ' ? '\u00A0' : char;
        span.style.animationDelay = `${i * 0.03}s`;
        span.className = 'char';
        element.appendChild(span);
    });
}

// ========================================
// Scroll Progress Indicator
// ========================================
const progressBar = document.createElement('div');
progressBar.className = 'scroll-progress';
progressBar.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    height: 2px;
    background: linear-gradient(90deg, #9CAF88, #6B7B5E);
    z-index: 10001;
    transition: width 0.1s ease;
`;
document.body.appendChild(progressBar);

window.addEventListener('scroll', () => {
    const scrollTop = window.pageYOffset;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollPercent = (scrollTop / docHeight) * 100;
    progressBar.style.width = scrollPercent + '%';
});

// ========================================
// Initialize
// ========================================
document.addEventListener('DOMContentLoaded', () => {
    // Add loaded class to body
    document.body.classList.add('loaded');
    
    // Initial section visibility check
    document.querySelectorAll('.section').forEach(section => {
        const rect = section.getBoundingClientRect();
        if (rect.top < window.innerHeight) {
            section.classList.add('visible');
        }
    });
});

// ========================================
// Preloader (optional)
// ========================================
window.addEventListener('load', () => {
    // Page is fully loaded
    document.body.classList.add('page-loaded');
});
