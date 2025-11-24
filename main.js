// Main JavaScript for West African Agricultural Support Platform

document.addEventListener('DOMContentLoaded', function() {
    // Initialize all components
    initializeNavigation();
    initializeAnimations();
    initializeCounters();
    initializeCarousel();
    initializeChart();
    initializeGrantFinder();
    initializeScrollEffects();
    initializeFormHandlers();
});

// Navigation functionality
function initializeNavigation() {
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    
    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', function() {
            mobileMenu.classList.toggle('hidden');
        });
    }
    
    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Animation system
function initializeAnimations() {
    // Animate elements on scroll
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);
    
    // Observe all fade-in elements
    document.querySelectorAll('.fade-in').forEach(el => {
        observer.observe(el);
    });
}

// Counter animations
function initializeCounters() {
    const counters = document.querySelectorAll('.stats-counter');
    
    const animateCounter = (counter) => {
        const target = parseFloat(counter.getAttribute('data-target'));
        const duration = 2000;
        const increment = target / (duration / 16);
        let current = 0;
        
        const updateCounter = () => {
            if (current < target) {
                current += increment;
                if (current > target) current = target;
                
                if (target % 1 !== 0) {
                    counter.textContent = current.toFixed(1);
                } else {
                    counter.textContent = Math.floor(current).toLocaleString();
                }
                
                requestAnimationFrame(updateCounter);
            }
        };
        
        updateCounter();
    };
    
    // Trigger counter animation when visible
    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                counterObserver.unobserve(entry.target);
            }
        });
    });
    
    counters.forEach(counter => {
        counterObserver.observe(counter);
    });
}

// Success stories carousel
function initializeCarousel() {
    if (document.getElementById('success-stories')) {
        new Splide('#success-stories', {
            type: 'loop',
            perPage: 1,
            perMove: 1,
            gap: '2rem',
            autoplay: true,
            interval: 5000,
            pauseOnHover: true,
            breakpoints: {
                768: {
                    perPage: 1,
                }
            }
        }).mount();
    }
}

// Impact chart using ECharts
function initializeChart() {
    const chartElement = document.getElementById('impact-chart');
    if (chartElement && typeof echarts !== 'undefined') {
        const chart = echarts.init(chartElement);
        
        const option = {
            backgroundColor: 'transparent',
            tooltip: {
                trigger: 'item',
                backgroundColor: 'rgba(0,0,0,0.8)',
                textStyle: {
                    color: '#fff'
                }
            },
            legend: {
                orient: 'vertical',
                left: 'left',
                textStyle: {
                    color: '#fff'
                }
            },
            series: [
                {
                    name: 'Grant Distribution',
                    type: 'pie',
                    radius: '50%',
                    data: [
                        { value: 35, name: 'Crop Cultivation', itemStyle: { color: '#DAA520' } },
                        { value: 25, name: 'Livestock Farming', itemStyle: { color: '#2D5016' } },
                        { value: 20, name: 'Fish Farming', itemStyle: { color: '#8B4513' } },
                        { value: 12, name: 'Piggery', itemStyle: { color: '#CD853F' } },
                        { value: 8, name: 'Agro-processing', itemStyle: { color: '#228B22' } }
                    ],
                    emphasis: {
                        itemStyle: {
                            shadowBlur: 10,
                            shadowOffsetX: 0,
                            shadowColor: 'rgba(0, 0, 0, 0.5)'
                        }
                    },
                    label: {
                        color: '#fff'
                    }
                }
            ]
        };
        
        chart.setOption(option);
        
        // Responsive chart
        window.addEventListener('resize', function() {
            chart.resize();
        });
    }
}

// Grant finder functionality
function initializeGrantFinder() {
    const findGrantsBtn = document.getElementById('find-grants');
    const grantTypeSelect = document.getElementById('grant-type');
    const locationSelect = document.getElementById('location');
    
    if (findGrantsBtn) {
        findGrantsBtn.addEventListener('click', function() {
            const grantType = grantTypeSelect.value;
            const location = locationSelect.value;
            
            if (!grantType || !location) {
                showNotification('Please select both grant type and location', 'warning');
                return;
            }
            
            // Simulate grant search
            showLoadingAnimation();
            
            setTimeout(() => {
                hideLoadingAnimation();
                showGrantResults(grantType, location);
            }, 1500);
        });
    }
}

// Scroll effects
function initializeScrollEffects() {
    let ticking = false;
    
    function updateScrollEffects() {
        const scrolled = window.pageYOffset;
        const parallaxElements = document.querySelectorAll('.hero-image');
        
        parallaxElements.forEach(element => {
            const speed = 0.5;
            element.style.transform = `translateY(${scrolled * speed}px)`;
        });
        
        ticking = false;
    }
    
    function requestTick() {
        if (!ticking) {
            requestAnimationFrame(updateScrollEffects);
            ticking = true;
        }
    }
    
    window.addEventListener('scroll', requestTick);
}

// Form handlers
function initializeFormHandlers() {
    // Contact form
    const contactForm = document.querySelector('#contact form');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleContactForm(this);
        });
    }
    
    // Newsletter signup
    const newsletterForms = document.querySelectorAll('.newsletter-form');
    newsletterForms.forEach(form => {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            handleNewsletterSignup(this);
        });
    });
}

// Grant application handler
function applyForGrant(grantType) {
    // Store grant type in session storage for the application process
    sessionStorage.setItem('selectedGrantType', grantType);
    
    // Show application modal or redirect to application page
    showApplicationModal(grantType);
}

// Modal system
function showApplicationModal(grantType) {
    const modal = createModal(`
        <div class="bg-white rounded-2xl p-8 max-w-md mx-auto">
            <h3 class="font-display text-2xl font-bold text-primary mb-6">Apply for ${formatGrantType(grantType)} Grant</h3>
            <p class="text-gray-600 mb-6">
                Ready to start your application? We'll guide you through the process step by step.
            </p>
            <div class="space-y-4">
                <button onclick="startApplication('${grantType}')" class="w-full btn-primary py-3 rounded-lg font-accent font-semibold">
                    Start Application
                </button>
                <button onclick="closeModal()" class="w-full border-2 border-gray-300 text-gray-700 py-3 rounded-lg font-accent font-semibold hover:bg-gray-50 transition-all">
                    Learn More First
                </button>
            </div>
        </div>
    `);
    
    document.body.appendChild(modal);
    
    // Animate modal appearance
    anime({
        targets: modal,
        opacity: [0, 1],
        scale: [0.8, 1],
        duration: 300,
        easing: 'easeOutQuad'
    });
}

// Utility functions
function formatGrantType(type) {
    const types = {
        'livestock': 'Livestock Farming',
        'crops': 'Crop Cultivation',
        'fish': 'Fish Farming',
        'piggery': 'Piggery & Small Ruminants',
        'processing': 'Agro-processing',
        'integrated': 'Integrated Farming'
    };
    return types[type] || type;
}

function startApplication(grantType) {
    closeModal();
    window.location.href = 'signup.html';
}

function closeModal() {
    const modal = document.querySelector('.modal-overlay');
    if (modal) {
        anime({
            targets: modal,
            opacity: [1, 0],
            scale: [1, 0.8],
            duration: 200,
            easing: 'easeInQuad',
            complete: () => {
                modal.remove();
            }
        });
    }
}

function createModal(content) {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4';
    overlay.style.opacity = '0';
    
    const modal = document.createElement('div');
    modal.innerHTML = content;
    
    overlay.appendChild(modal);
    
    // Close on overlay click
    overlay.addEventListener('click', function(e) {
        if (e.target === overlay) {
            closeModal();
        }
    });
    
    return overlay;
}

function showLoadingAnimation() {
    const loading = document.createElement('div');
    loading.id = 'loading-overlay';
    loading.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
    loading.innerHTML = `
        <div class="bg-white rounded-lg p-8 text-center">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p class="text-gray-700">Searching for grants...</p>
        </div>
    `;
    document.body.appendChild(loading);
}

function hideLoadingAnimation() {
    const loading = document.getElementById('loading-overlay');
    if (loading) {
        loading.remove();
    }
}

function showGrantResults(grantType, location) {
    const results = generateMockResults(grantType, location);
    
    const modal = createModal(`
        <div class="bg-white rounded-2xl p-8 max-w-2xl mx-auto max-h-96 overflow-y-auto">
            <h3 class="font-display text-2xl font-bold text-primary mb-6">Available Grants</h3>
            <div class="space-y-4">
                ${results.map(result => `
                    <div class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                        <div class="flex justify-between items-start mb-2">
                            <h4 class="font-semibold text-gray-900">${result.name}</h4>
                            <span class="text-primary font-bold">${result.amount}</span>
                        </div>
                        <p class="text-gray-600 text-sm mb-3">${result.description}</p>
                        <div class="flex justify-between items-center text-sm">
                            <span class="text-gray-500">Deadline: ${result.deadline}</span>
                            <button onclick="applyForGrant('${grantType}')" class="btn-primary px-4 py-2 rounded text-sm">
                                Apply Now
                            </button>
                        </div>
                    </div>
                `).join('')}
            </div>
            <button onclick="closeModal()" class="mt-6 w-full border-2 border-gray-300 text-gray-700 py-3 rounded-lg font-accent font-semibold hover:bg-gray-50 transition-all">
                Close
            </button>
        </div>
    `);
    
    document.body.appendChild(modal);
    
    anime({
        targets: modal,
        opacity: [0, 1],
        scale: [0.8, 1],
        duration: 300,
        easing: 'easeOutQuad'
    });
}

function generateMockResults(grantType, location) {
    const baseResults = [
        {
            name: `${formatGrantType(grantType)} Development Grant`,
            amount: '$25,000 - $50,000',
            description: 'Comprehensive funding for ${formatGrantType(grantType).toLowerCase()} operations including equipment, infrastructure, and training.',
            deadline: 'December 31, 2024'
        },
        {
            name: `Women in ${formatGrantType(grantType)} Program`,
            amount: '$15,000 - $35,000',
            description: 'Specialized grant program supporting women entrepreneurs in ${formatGrantType(grantType).toLowerCase()}.',
            deadline: 'January 15, 2025'
        },
        {
            name: `Youth ${formatGrantType(grantType)} Initiative`,
            amount: '$20,000 - $40,000',
            description: 'Grant program for young farmers (18-35) starting or expanding ${formatGrantType(grantType).toLowerCase()} businesses.',
            deadline: 'February 28, 2025'
        }
    ];
    
    return baseResults;
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `fixed top-20 right-4 z-50 p-4 rounded-lg shadow-lg max-w-sm ${getNotificationStyles(type)}`;
    notification.innerHTML = `
        <div class="flex items-center">
            <div class="flex-shrink-0">
                ${getNotificationIcon(type)}
            </div>
            <div class="ml-3">
                <p class="text-sm font-medium">${message}</p>
            </div>
            <div class="ml-auto pl-3">
                <button onclick="this.parentElement.parentElement.remove()" class="text-gray-400 hover:text-gray-600">
                    <svg class="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"/>
                    </svg>
                </button>
            </div>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
    
    // Animate in
    anime({
        targets: notification,
        translateX: [300, 0],
        opacity: [0, 1],
        duration: 300,
        easing: 'easeOutQuad'
    });
}

function getNotificationStyles(type) {
    const styles = {
        'info': 'bg-blue-50 border border-blue-200 text-blue-800',
        'success': 'bg-green-50 border border-green-200 text-green-800',
        'warning': 'bg-yellow-50 border border-yellow-200 text-yellow-800',
        'error': 'bg-red-50 border border-red-200 text-red-800'
    };
    return styles[type] || styles.info;
}

function getNotificationIcon(type) {
    const icons = {
        'info': '<svg class="h-5 w-5 text-blue-400" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd"/></svg>',
        'success': '<svg class="h-5 w-5 text-green-400" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/></svg>',
        'warning': '<svg class="h-5 w-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/></svg>',
        'error': '<svg class="h-5 w-5 text-red-400" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"/></svg>'
    };
    return icons[type] || icons.info;
}

// Form handlers
function handleContactForm(form) {
    const formData = new FormData(form);
    
    // Simulate form submission
    showLoadingAnimation();
    
    setTimeout(() => {
        hideLoadingAnimation();
        showNotification('Thank you for your message! We will get back to you soon.', 'success');
        form.reset();
    }, 1500);
}

function handleNewsletterSignup(form) {
    const email = form.querySelector('input[type="email"]').value;
    
    if (!email) {
        showNotification('Please enter a valid email address', 'warning');
        return;
    }
    
    // Simulate subscription
    showNotification('Successfully subscribed to our newsletter!', 'success');
    form.reset();
}

// Utility function to handle responsive navigation
function handleResize() {
    const mobileMenu = document.getElementById('mobile-menu');
    if (window.innerWidth >= 768 && mobileMenu) {
        mobileMenu.classList.add('hidden');
    }
}

window.addEventListener('resize', handleResize);