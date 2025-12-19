// ========================================
// Project Page - Collage Gallery & Lightbox
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const collageItems = document.querySelectorAll('.collage-item');
    const lightbox = document.getElementById('lightbox');
    const lightboxImage = document.querySelector('.lightbox-image');
    const lightboxClose = document.querySelector('.lightbox-close');
    const lightboxPrev = document.querySelector('.lightbox-prev');
    const lightboxNext = document.querySelector('.lightbox-next');
    const lightboxCurrent = document.querySelector('.lightbox-counter .current');
    const lightboxTotal = document.querySelector('.lightbox-counter .total');
    const slideshowToggle = document.getElementById('slideshowToggle');
    const startSlideshowBtn = document.getElementById('startSlideshow');
    
    let currentIndex = 0;
    let totalImages = collageItems.length;
    let slideshowInterval = null;
    let isPlaying = false;
    
    // Update total count
    if (lightboxTotal) {
        lightboxTotal.textContent = totalImages;
    }
    
    // ========================================
    // Scroll Reveal for Collage Items
    // ========================================
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                // Stagger the animation based on position in row
                setTimeout(() => {
                    entry.target.classList.add('visible');
                }, index * 100);
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        root: null,
        rootMargin: '0px 0px -50px 0px',
        threshold: 0.1
    });
    
    collageItems.forEach(item => {
        revealObserver.observe(item);
    });
    
    // ========================================
    // Lightbox Functions
    // ========================================
    function openLightbox(index) {
        currentIndex = index;
        updateLightboxImage();
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
    
    function closeLightbox() {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
        stopSlideshow();
    }
    
    function updateLightboxImage() {
        const item = collageItems[currentIndex];
        const img = item.querySelector('.collage-image');
        const placeholder = item.querySelector('.placeholder-image');
        
        let imageSrc;
        if (img) {
            imageSrc = img.getAttribute('src');
        } else if (placeholder) {
            imageSrc = placeholder.getAttribute('data-src');
        }
        
        // Update lightbox with actual image
        const lightboxContainer = document.querySelector('.lightbox-image-container');
        if (imageSrc && lightboxContainer) {
            lightboxContainer.innerHTML = `<img src="${imageSrc}" alt="Editorial image ${currentIndex + 1}" class="lightbox-image">`;
        }
        
        // Update counter
        if (lightboxCurrent) {
            lightboxCurrent.textContent = currentIndex + 1;
        }
    }
    
    function nextImage() {
        currentIndex = (currentIndex + 1) % totalImages;
        updateLightboxImage();
    }
    
    function prevImage() {
        currentIndex = (currentIndex - 1 + totalImages) % totalImages;
        updateLightboxImage();
    }
    
    // ========================================
    // Slideshow Functions
    // ========================================
    function startSlideshow() {
        if (!isPlaying) {
            isPlaying = true;
            slideshowToggle.classList.add('playing');
            slideshowInterval = setInterval(nextImage, 3000);
        }
    }
    
    function stopSlideshow() {
        if (isPlaying) {
            isPlaying = false;
            slideshowToggle.classList.remove('playing');
            clearInterval(slideshowInterval);
            slideshowInterval = null;
        }
    }
    
    function toggleSlideshow() {
        if (isPlaying) {
            stopSlideshow();
        } else {
            startSlideshow();
        }
    }
    
    // ========================================
    // Event Listeners
    // ========================================
    
    // Click on collage items
    collageItems.forEach((item, index) => {
        item.addEventListener('click', () => {
            openLightbox(index);
        });
    });
    
    // Start slideshow button (in description)
    if (startSlideshowBtn) {
        startSlideshowBtn.addEventListener('click', () => {
            openLightbox(0);
            setTimeout(startSlideshow, 500);
        });
    }
    
    // Close lightbox
    if (lightboxClose) {
        lightboxClose.addEventListener('click', closeLightbox);
    }
    
    // Click outside to close
    if (lightbox) {
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox || e.target.classList.contains('lightbox-content')) {
                closeLightbox();
            }
        });
    }
    
    // Navigation
    if (lightboxPrev) {
        lightboxPrev.addEventListener('click', (e) => {
            e.stopPropagation();
            prevImage();
        });
    }
    
    if (lightboxNext) {
        lightboxNext.addEventListener('click', (e) => {
            e.stopPropagation();
            nextImage();
        });
    }
    
    // Slideshow toggle
    if (slideshowToggle) {
        slideshowToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleSlideshow();
        });
    }
    
    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (!lightbox || !lightbox.classList.contains('active')) return;
        
        switch(e.key) {
            case 'Escape':
                closeLightbox();
                break;
            case 'ArrowLeft':
                prevImage();
                break;
            case 'ArrowRight':
                nextImage();
                break;
            case ' ':
                e.preventDefault();
                toggleSlideshow();
                break;
        }
    });
    
    // Touch/swipe support
    let touchStartX = 0;
    let touchEndX = 0;
    
    if (lightbox) {
        lightbox.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });
        
        lightbox.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            handleSwipe();
        }, { passive: true });
    }
    
    function handleSwipe() {
        const swipeThreshold = 50;
        const diff = touchStartX - touchEndX;
        
        if (Math.abs(diff) > swipeThreshold) {
            if (diff > 0) {
                nextImage();
            } else {
                prevImage();
            }
        }
    }
    
    // ========================================
    // Parallax effect on scroll for collage
    // ========================================
    const parallaxItems = document.querySelectorAll('.collage-item');
    
    window.addEventListener('scroll', () => {
        parallaxItems.forEach(item => {
            const rect = item.getBoundingClientRect();
            const scrolled = window.innerHeight - rect.top;
            
            if (scrolled > 0 && rect.top < window.innerHeight) {
                const parallaxValue = scrolled * 0.05;
                const image = item.querySelector('.placeholder-image');
                if (image) {
                    image.style.transform = `translateY(${parallaxValue}px)`;
                }
            }
        });
    }, { passive: true });
});
