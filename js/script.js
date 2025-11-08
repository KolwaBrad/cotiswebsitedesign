// Cotis Safaris Website - Main JavaScript

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize all features
    initMobileMenu();
    initSafariFiltering();
    initQuoteModal();
    initSmoothScrolling();
    initLazyLoading();
    initAnimations();
    initBackToTop();
});

// Mobile Menu Toggle
function initMobileMenu() {
    const mobileToggle = document.querySelector('.mobile-menu-toggle');
    const nav = document.querySelector('.nav');
    
    if (mobileToggle && nav) {
        mobileToggle.addEventListener('click', function(e) {
            e.stopPropagation();
            const isActive = nav.classList.contains('active');
            
            nav.classList.toggle('active');
            this.classList.toggle('active');
            
            // Update ARIA attributes
            this.setAttribute('aria-expanded', !isActive);
            
            // Prevent body scroll when menu is open
            if (!isActive) {
                document.body.style.overflow = 'hidden';
            } else {
                document.body.style.overflow = '';
            }
        });
        
        // Close menu when clicking on links
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                nav.classList.remove('active');
                mobileToggle.classList.remove('active');
                mobileToggle.setAttribute('aria-expanded', 'false');
                document.body.style.overflow = '';
            });
        });
        
        // Close menu when clicking outside
        document.addEventListener('click', function(e) {
            if (!nav.contains(e.target) && !mobileToggle.contains(e.target)) {
                nav.classList.remove('active');
                mobileToggle.classList.remove('active');
                mobileToggle.setAttribute('aria-expanded', 'false');
                document.body.style.overflow = '';
            }
        });
        
        // Close menu on window resize if screen becomes larger
        window.addEventListener('resize', function() {
            if (window.innerWidth > 768) {
                nav.classList.remove('active');
                mobileToggle.classList.remove('active');
                mobileToggle.setAttribute('aria-expanded', 'false');
                document.body.style.overflow = '';
            }
        });
        
        // Close menu with Escape key
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && nav.classList.contains('active')) {
                nav.classList.remove('active');
                mobileToggle.classList.remove('active');
                mobileToggle.setAttribute('aria-expanded', 'false');
                document.body.style.overflow = '';
                mobileToggle.focus(); // Return focus to toggle button
            }
        });
    }
}

// Safari Package Filtering System
function initSafariFiltering() {
    const filterDestination = document.getElementById('filter-destination');
    const filterDuration = document.getElementById('filter-duration');
    const filterExperience = document.getElementById('filter-experience');
    const safariCards = document.querySelectorAll('.safari-card');
    const noResultsMessage = document.getElementById('no-results');
    
    if (!filterDestination || !filterDuration || !filterExperience) return;
    
    function filterPackages() {
        const destination = filterDestination.value.toLowerCase();
        const duration = filterDuration.value;
        const experience = filterExperience.value.toLowerCase();
        
        let visibleCount = 0;
        
        safariCards.forEach(card => {
            const cardDestination = card.dataset.country?.toLowerCase() || '';
            const cardDuration = parseInt(card.dataset.duration) || 0;
            const cardExperiences = card.dataset.experience?.toLowerCase() || '';
            
            let showCard = true;
            
            // Filter by destination
            if (destination && destination !== 'all') {
                showCard = showCard && cardDestination.includes(destination);
            }
            
            // Filter by duration
            if (duration && duration !== 'all') {
                switch (duration) {
                    case '1-3':
                        showCard = showCard && (cardDuration >= 1 && cardDuration <= 3);
                        break;
                    case '4-6':
                        showCard = showCard && (cardDuration >= 4 && cardDuration <= 6);
                        break;
                    case '7-9':
                        showCard = showCard && (cardDuration >= 7 && cardDuration <= 9);
                        break;
                    case '10+':
                        showCard = showCard && (cardDuration >= 10);
                        break;
                }
            }
            
            // Filter by experience
            if (experience && experience !== 'all') {
                showCard = showCard && cardExperiences.includes(experience);
            }
            
            // Show/hide card with animation
            if (showCard) {
                card.style.display = 'block';
                setTimeout(() => {
                    card.style.opacity = '1';
                    card.style.transform = 'translateY(0)';
                }, 50);
                visibleCount++;
            } else {
                card.style.opacity = '0';
                card.style.transform = 'translateY(20px)';
                setTimeout(() => {
                    card.style.display = 'none';
                }, 300);
            }
        });
        
        // Show/hide no results message
        if (noResultsMessage) {
            noResultsMessage.style.display = visibleCount === 0 ? 'block' : 'none';
        }
        
        // Update URL parameters for deep linking
        updateURLParams(destination, duration, experience);
    }
    
    // Add event listeners
    filterDestination.addEventListener('change', filterPackages);
    filterDuration.addEventListener('change', filterPackages);
    filterExperience.addEventListener('change', filterPackages);
    
    // Initialize filters from URL parameters
    initFiltersFromURL();
    
    function updateURLParams(destination, duration, experience) {
        const url = new URL(window.location);
        
        if (destination && destination !== 'all') {
            url.searchParams.set('destination', destination);
        } else {
            url.searchParams.delete('destination');
        }
        
        if (duration && duration !== 'all') {
            url.searchParams.set('duration', duration);
        } else {
            url.searchParams.delete('duration');
        }
        
        if (experience && experience !== 'all') {
            url.searchParams.set('experience', experience);
        } else {
            url.searchParams.delete('experience');
        }
        
        window.history.replaceState({}, '', url);
    }
    
    function initFiltersFromURL() {
        const urlParams = new URLSearchParams(window.location.search);
        
        const destination = urlParams.get('destination');
        const duration = urlParams.get('duration');
        const experience = urlParams.get('experience');
        
        if (destination) filterDestination.value = destination;
        if (duration) filterDuration.value = duration;
        if (experience) filterExperience.value = experience;
        
        // Apply filters if any were set
        if (destination || duration || experience) {
            filterPackages();
        }
    }
}

// Multi-Step Quote Request Modal
function initQuoteModal() {
    const modal = document.getElementById('quote-modal');
    const openButtons = document.querySelectorAll('[data-modal="quote"]');
    const closeButton = document.querySelector('.modal-close');
    const steps = document.querySelectorAll('.modal-step');
    const nextButtons = document.querySelectorAll('.btn-next');
    const prevButtons = document.querySelectorAll('.btn-prev');
    const progressFill = document.querySelector('.progress-fill');
    const form = document.getElementById('quote-form');
    
    let currentStep = 1;
    const totalSteps = 3;
    
    // Open modal
    openButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            openModal();
        });
    });
    
    // Close modal
    if (closeButton) {
        closeButton.addEventListener('click', closeModal);
    }
    
    // Close modal when clicking outside
    if (modal) {
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                closeModal();
            }
        });
    }
    
    // Close modal with Escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && modal && modal.classList.contains('active')) {
            closeModal();
        }
    });
    
    // Next step buttons
    nextButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            if (validateStep(currentStep)) {
                nextStep();
            }
        });
    });
    
    // Previous step buttons
    prevButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            prevStep();
        });
    });
    
    // Form submission
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            if (validateStep(currentStep)) {
                submitForm();
            }
        });
    }
    
    function openModal() {
        if (modal) {
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
            resetModal();
        }
    }
    
    function closeModal() {
        if (modal) {
            modal.classList.remove('active');
            document.body.style.overflow = '';
        }
    }
    
    function resetModal() {
        currentStep = 1;
        showStep(currentStep);
        updateProgress();
    }
    
    function nextStep() {
        if (currentStep < totalSteps) {
            currentStep++;
            showStep(currentStep);
            updateProgress();
        }
    }
    
    function prevStep() {
        if (currentStep > 1) {
            currentStep--;
            showStep(currentStep);
            updateProgress();
        }
    }
    
    function showStep(step) {
        steps.forEach((stepEl, index) => {
            stepEl.style.display = (index + 1) === step ? 'block' : 'none';
        });
    }
    
    function updateProgress() {
        if (progressFill) {
            const progress = (currentStep / totalSteps) * 100;
            progressFill.style.width = progress + '%';
        }
    }
    
    function validateStep(step) {
        const currentStepEl = document.querySelector(`.modal-step:nth-child(${step})`);
        if (!currentStepEl) return true;
        
        const requiredFields = currentStepEl.querySelectorAll('[required]');
        let isValid = true;
        
        requiredFields.forEach(field => {
            if (!field.value.trim()) {
                field.classList.add('error');
                isValid = false;
            } else {
                field.classList.remove('error');
            }
        });
        
        // Email validation for step 2
        if (step === 2) {
            const emailField = currentStepEl.querySelector('input[type="email"]');
            if (emailField && !isValidEmail(emailField.value)) {
                emailField.classList.add('error');
                isValid = false;
            }
        }
        
        return isValid;
    }
    
    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }
    
    function submitForm() {
        // Show loading state
        const submitBtn = document.querySelector('.btn-submit');
        if (submitBtn) {
            submitBtn.textContent = 'Sending...';
            submitBtn.disabled = true;
        }
        
        // Collect form data
        const formData = new FormData(form);
        const data = Object.fromEntries(formData);
        
        // Simulate form submission (replace with actual endpoint)
        setTimeout(() => {
            console.log('Form submitted:', data);
            showSuccessMessage();
            
            if (submitBtn) {
                submitBtn.textContent = 'Submit Request';
                submitBtn.disabled = false;
            }
        }, 2000);
    }
    
    function showSuccessMessage() {
        const modalContent = document.querySelector('.modal-content');
        if (modalContent) {
            modalContent.innerHTML = `
                <div class="text-center">
                    <h2>Thank You!</h2>
                    <p>Your quote request has been submitted successfully. We'll get back to you within 24 hours.</p>
                    <button class="btn btn-primary" onclick="location.reload()">Close</button>
                </div>
            `;
        }
    }
}

// Smooth Scrolling for Anchor Links
function initSmoothScrolling() {
    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    
    anchorLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href === '#') return;
            
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                const headerHeight = document.querySelector('.header')?.offsetHeight || 0;
                const targetPosition = target.offsetTop - headerHeight - 20;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Lazy Loading for Images
function initLazyLoading() {
    const images = document.querySelectorAll('img[data-src]');
    
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.remove('lazy');
                observer.unobserve(img);
            }
        });
    });
    
    images.forEach(img => imageObserver.observe(img));
}

// Scroll Animations
function initAnimations() {
    const animatedElements = document.querySelectorAll('.fade-in');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });
    
    animatedElements.forEach(el => observer.observe(el));
}

// Back to Top Button
function initBackToTop() {
    const backToTopBtn = document.getElementById('back-to-top');
    
    if (backToTopBtn) {
        window.addEventListener('scroll', function() {
            if (window.pageYOffset > 300) {
                backToTopBtn.classList.add('visible');
            } else {
                backToTopBtn.classList.remove('visible');
            }
        });
        
        backToTopBtn.addEventListener('click', function(e) {
            e.preventDefault();
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
}

// Safari Map Initialization (for individual safari pages)
function initSafariMap(locations, mapId = 'safari-map') {
    const mapContainer = document.getElementById(mapId);
    if (!mapContainer || !locations || locations.length === 0) return;
    
    // Initialize Leaflet map
    const map = L.map(mapId).setView([locations[0].lat, locations[0].lng], 8);
    
    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);
    
    // Add markers and create route
    const markers = [];
    const routeCoords = [];
    
    locations.forEach((location, index) => {
        // Add marker
        const marker = L.marker([location.lat, location.lng])
            .addTo(map)
            .bindPopup(`
                <div>
                    <h4>${location.name}</h4>
                    <p>${location.description || ''}</p>
                    ${index > 0 ? `<small>Day ${index}</small>` : '<small>Starting Point</small>'}
                </div>
            `);
        
        markers.push(marker);
        routeCoords.push([location.lat, location.lng]);
    });
    
    // Draw route line
    if (routeCoords.length > 1) {
        L.polyline(routeCoords, {
            color: '#D4A017',
            weight: 3,
            opacity: 0.8
        }).addTo(map);
    }
    
    // Fit map to show all markers
    if (markers.length > 1) {
        const group = new L.featureGroup(markers);
        map.fitBounds(group.getBounds().pad(0.1));
    }
}

// Image Carousel/Slider
function initImageCarousel(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    const slides = container.querySelectorAll('.carousel-slide');
    const prevBtn = container.querySelector('.carousel-prev');
    const nextBtn = container.querySelector('.carousel-next');
    const dots = container.querySelectorAll('.carousel-dot');
    
    let currentSlide = 0;
    const totalSlides = slides.length;
    
    function showSlide(index) {
        slides.forEach((slide, i) => {
            slide.style.display = i === index ? 'block' : 'none';
        });
        
        dots.forEach((dot, i) => {
            dot.classList.toggle('active', i === index);
        });
        
        currentSlide = index;
    }
    
    function nextSlide() {
        const next = (currentSlide + 1) % totalSlides;
        showSlide(next);
    }
    
    function prevSlide() {
        const prev = (currentSlide - 1 + totalSlides) % totalSlides;
        showSlide(prev);
    }
    
    // Event listeners
    if (nextBtn) nextBtn.addEventListener('click', nextSlide);
    if (prevBtn) prevBtn.addEventListener('click', prevSlide);
    
    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => showSlide(index));
    });
    
    // Auto-play (optional)
    setInterval(nextSlide, 5000);
    
    // Initialize
    showSlide(0);
}

// Utility Functions
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    }
}

// Export functions for use in individual pages
window.CotisSafaris = {
    initSafariMap,
    initImageCarousel
};
