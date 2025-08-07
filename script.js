// Restaurant Website JavaScript

// Global variables
let menuData = [];
let currentCategory = 'all';

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeWebsite();
});

// Initialize website functionality
function initializeWebsite() {
    // Initialize navigation
    initializeNavigation();
    
    // Load menu data
    loadMenu();
    
    // Initialize forms
    initializeForms();
    
    // Initialize date picker
    initializeDatePicker();
    
    // Initialize smooth scrolling
    initializeSmoothScrolling();
    
    // Initialize animations
    initializeAnimations();
}

// Navigation functionality
function initializeNavigation() {
    const navbar = document.querySelector('.navbar');
    
    // Navbar scroll effect
    window.addEventListener('scroll', function() {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
    
    // Mobile menu close on link click
    const navLinks = document.querySelectorAll('.nav-link');
    const navbarCollapse = document.querySelector('.navbar-collapse');
    
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (navbarCollapse.classList.contains('show')) {
                const bsCollapse = new bootstrap.Collapse(navbarCollapse);
                bsCollapse.hide();
            }
        });
    });
}

// Load menu from API
async function loadMenu() {
    try {
        showLoading(true);
        const response = await fetch('/api/menu');
        const data = await response.json();
        
        if (data.success) {
            menuData = data.menu;
            displayMenu(menuData);
            setupMenuFilters();
        } else {
            showMessage('Error loading menu: ' + data.error, 'error');
        }
    } catch (error) {
        console.error('Error loading menu:', error);
        showMessage('Failed to load menu. Please try again later.', 'error');
    } finally {
        showLoading(false);
    }
}

// Display menu items
function displayMenu(items) {
    const menuContainer = document.getElementById('menu-items');
    
    if (!items || items.length === 0) {
        menuContainer.innerHTML = '<div class="col-12 text-center"><p>No menu items available.</p></div>';
        return;
    }
    
    const menuHTML = items.map(item => `
        <div class="col-lg-6 col-xl-4 mb-4 menu-item-wrapper" data-category="${item.category}">
            <div class="menu-item h-100">
                <img src="${item.image || 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'}" 
                     alt="${item.name}" 
                     onerror="this.src='https://images.unsplash.com/photo-1546833999-b9f581a1996d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'">
                <div class="menu-item-content">
                    <div class="menu-item-category">${item.category}</div>
                    <h5 class="menu-item-title">${item.name}</h5>
                    <p class="menu-item-description">${item.description}</p>
                    <div class="d-flex justify-content-between align-items-center">
                        <span class="menu-item-price">$${item.price.toFixed(2)}</span>
                        <span class="badge bg-success">Available</span>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
    
    menuContainer.innerHTML = menuHTML;
    
    // Add animation to menu items
    const menuItems = document.querySelectorAll('.menu-item-wrapper');
    menuItems.forEach((item, index) => {
        item.style.opacity = '0';
        item.style.transform = 'translateY(20px)';
        setTimeout(() => {
            item.style.transition = 'all 0.5s ease';
            item.style.opacity = '1';
            item.style.transform = 'translateY(0)';
        }, index * 100);
    });
}

// Setup menu category filters
function setupMenuFilters() {
    const categoryButtons = document.querySelectorAll('.category-btn');
    
    categoryButtons.forEach(button => {
        button.addEventListener('click', function() {
            const category = this.getAttribute('data-category');
            
            // Update active button
            categoryButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            // Filter menu items
            filterMenuByCategory(category);
        });
    });
}

// Filter menu by category
function filterMenuByCategory(category) {
    currentCategory = category;
    
    if (category === 'all') {
        displayMenu(menuData);
    } else {
        const filteredItems = menuData.filter(item => item.category === category);
        displayMenu(filteredItems);
    }
}

// Initialize forms
function initializeForms() {
    // Reservation form
    const reservationForm = document.getElementById('reservation-form');
    if (reservationForm) {
        reservationForm.addEventListener('submit', handleReservationSubmit);
    }
    
    // Contact form
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', handleContactSubmit);
    }
    
    // Date change handler for availability
    const dateInput = document.getElementById('date');
    if (dateInput) {
        dateInput.addEventListener('change', checkAvailability);
    }
}

// Handle reservation form submission
async function handleReservationSubmit(event) {
    event.preventDefault();
    
    if (!validateForm(event.target)) {
        return;
    }
    
    const formData = new FormData(event.target);
    const reservationData = Object.fromEntries(formData.entries());
    
    try {
        showLoading(true);
        const response = await fetch('/api/reservations', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(reservationData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            showMessage('Reservation created successfully! We will contact you soon to confirm.', 'success');
            event.target.reset();
            // Reset time options
            const timeSelect = document.getElementById('time');
            timeSelect.innerHTML = '<option value="">Select time</option>';
        } else {
            showMessage('Error: ' + data.error, 'error');
        }
    } catch (error) {
        console.error('Error submitting reservation:', error);
        showMessage('Failed to submit reservation. Please try again.', 'error');
    } finally {
        showLoading(false);
    }
}

// Handle contact form submission
async function handleContactSubmit(event) {
    event.preventDefault();
    
    if (!validateForm(event.target)) {
        return;
    }
    
    const formData = new FormData(event.target);
    const contactData = Object.fromEntries(formData.entries());
    
    try {
        showLoading(true);
        const response = await fetch('/api/contact', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(contactData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            showMessage(data.message, 'success');
            event.target.reset();
        } else {
            showMessage('Error: ' + data.error, 'error');
        }
    } catch (error) {
        console.error('Error submitting contact form:', error);
        showMessage('Failed to send message. Please try again.', 'error');
    } finally {
        showLoading(false);
    }
}

// Check availability for selected date
async function checkAvailability() {
    const dateInput = document.getElementById('date');
    const timeSelect = document.getElementById('time');
    const selectedDate = dateInput.value;
    
    if (!selectedDate) {
        timeSelect.innerHTML = '<option value="">Select time</option>';
        return;
    }
    
    try {
        const response = await fetch(`/api/reservations/availability?date=${selectedDate}`);
        const data = await response.json();
        
        if (data.success) {
            populateTimeOptions(data.available_times);
        } else {
            showMessage('Error checking availability: ' + data.error, 'error');
        }
    } catch (error) {
        console.error('Error checking availability:', error);
        showMessage('Failed to check availability.', 'error');
    }
}

// Populate time options
function populateTimeOptions(availableTimes) {
    const timeSelect = document.getElementById('time');
    
    let optionsHTML = '<option value="">Select time</option>';
    
    availableTimes.forEach(time => {
        optionsHTML += `<option value="${time}">${formatTime(time)}</option>`;
    });
    
    timeSelect.innerHTML = optionsHTML;
}

// Format time for display
function formatTime(time) {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
}

// Initialize date picker
function initializeDatePicker() {
    const dateInput = document.getElementById('date');
    if (dateInput) {
        // Set minimum date to today
        const today = new Date().toISOString().split('T')[0];
        dateInput.setAttribute('min', today);
        
        // Set maximum date to 3 months from now
        const maxDate = new Date();
        maxDate.setMonth(maxDate.getMonth() + 3);
        dateInput.setAttribute('max', maxDate.toISOString().split('T')[0]);
    }
}

// Form validation
function validateForm(form) {
    const inputs = form.querySelectorAll('input[required], select[required], textarea[required]');
    let isValid = true;
    
    inputs.forEach(input => {
        if (!input.value.trim()) {
            input.classList.add('is-invalid');
            isValid = false;
        } else {
            input.classList.remove('is-invalid');
            input.classList.add('is-valid');
        }
        
        // Email validation
        if (input.type === 'email' && input.value) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(input.value)) {
                input.classList.add('is-invalid');
                isValid = false;
            }
        }
    });
    
    return isValid;
}

// Initialize smooth scrolling
function initializeSmoothScrolling() {
    const links = document.querySelectorAll('a[href^="#"]');
    
    links.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            
            if (targetSection) {
                const offsetTop = targetSection.offsetTop - 80; // Account for fixed navbar
                
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Initialize animations
function initializeAnimations() {
    // Intersection Observer for scroll animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
            }
        });
    }, observerOptions);
    
    // Observe elements for animation
    const animateElements = document.querySelectorAll('.section-title, .about-content, .contact-info');
    animateElements.forEach(el => observer.observe(el));
}

// Show loading spinner
function showLoading(show) {
    const spinner = document.getElementById('loading-spinner');
    if (spinner) {
        spinner.style.display = show ? 'flex' : 'none';
    }
}

// Show toast message
function showMessage(message, type = 'info') {
    const messageContainer = document.getElementById('message-container');
    
    const toastHTML = `
        <div class="toast ${type}" role="alert" aria-live="assertive" aria-atomic="true">
            <div class="toast-header">
                <i class="fas fa-${type === 'success' ? 'check-circle text-success' : type === 'error' ? 'exclamation-circle text-danger' : 'info-circle text-info'} me-2"></i>
                <strong class="me-auto">${type === 'success' ? 'Success' : type === 'error' ? 'Error' : 'Info'}</strong>
                <button type="button" class="btn-close" data-bs-dismiss="toast"></button>
            </div>
            <div class="toast-body">
                ${message}
            </div>
        </div>
    `;
    
    messageContainer.insertAdjacentHTML('beforeend', toastHTML);
    
    const toast = messageContainer.lastElementChild;
    const bsToast = new bootstrap.Toast(toast, {
        autohide: true,
        delay: 5000
    });
    
    bsToast.show();
    
    // Remove toast element after it's hidden
    toast.addEventListener('hidden.bs.toast', () => {
        toast.remove();
    });
}

// Utility functions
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

// Add CSS animation classes
const style = document.createElement('style');
style.textContent = `
    .animate-in {
        opacity: 1 !important;
        transform: translateY(0) !important;
        transition: all 0.8s ease !important;
    }
    
    .section-title,
    .about-content,
    .contact-info {
        opacity: 0;
        transform: translateY(30px);
    }
`;
document.head.appendChild(style);

// Handle window resize
window.addEventListener('resize', debounce(() => {
    // Handle any resize-specific functionality
}, 250));

// Handle scroll events
window.addEventListener('scroll', debounce(() => {
    // Handle scroll-specific functionality
}, 100));

