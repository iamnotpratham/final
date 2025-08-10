// Professional Portfolio JavaScript with Three.js and GSAP

// Register GSAP ScrollTrigger plugin
gsap.registerPlugin(ScrollTrigger);

// Global variables
let heroScene, skillsScene;
let heroRenderer, skillsRenderer;
let heroCamera, skillsCamera;
let heroParticles, skillsObjects = [];
let animationId;

// Initialize everything when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Initializing Portfolio...');
    
    // Check for WebGL support
    if (isWebGLAvailable()) {
        initThreeJS();
    } else {
        console.warn('WebGL not supported, using fallback animations');
        initFallbackAnimations();
    }
    
    // Initialize all functionality
    initNavigation();
    initGSAPAnimations();
    initContactForm();
    initScrollEffects();
    initSkillsAnimations();
    initPortfolioInteractions();
    initCounterAnimations();
    initParticleEffects();
    
    console.log('✅ Portfolio initialized successfully!');
});

// WebGL Support Check
function isWebGLAvailable() {
    try {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
        return !!context;
    } catch (e) {
        return false;
    }
}

// Initialize Three.js Scenes
function initThreeJS() {
    initHeroScene();
    initSkillsScene();
    startRenderLoop();
    handleWindowResize();
}

// Hero 3D Background Scene
function initHeroScene() {
    const canvas = document.getElementById('hero3d');
    if (!canvas) return;

    // Scene setup
    heroScene = new THREE.Scene();
    heroCamera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    heroRenderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    
    heroRenderer.setSize(window.innerWidth, window.innerHeight);
    heroRenderer.setClearColor(0x000000, 0);

    // Create floating geometric particles
    const particleCount = 100;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);

    // Create particles with different colors
    const colorPalette = [
        new THREE.Color(0x00ffff), // Cyan
        new THREE.Color(0x9945ff), // Purple  
        new THREE.Color(0xff00ff), // Magenta
        new THREE.Color(0xffff00), // Yellow
        new THREE.Color(0x39ff14)  // Green
    ];

    for (let i = 0; i < particleCount; i++) {
        // Random positions
        positions[i * 3] = (Math.random() - 0.5) * 50;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 50;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 50;

        // Random colors from palette
        const color = colorPalette[Math.floor(Math.random() * colorPalette.length)];
        colors[i * 3] = color.r;
        colors[i * 3 + 1] = color.g;
        colors[i * 3 + 2] = color.b;

        // Random sizes
        sizes[i] = Math.random() * 3 + 1;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    // Particle material with glow effect
    const material = new THREE.ShaderMaterial({
        uniforms: {
            time: { value: 0 }
        },
        vertexShader: `
            attribute float size;
            attribute vec3 color;
            varying vec3 vColor;
            uniform float time;
            
            void main() {
                vColor = color;
                vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
                
                // Add subtle movement
                mvPosition.y += sin(time * 0.5 + position.x * 0.01) * 2.0;
                mvPosition.x += cos(time * 0.3 + position.z * 0.01) * 1.5;
                
                gl_PointSize = size * (300.0 / -mvPosition.z);
                gl_Position = projectionMatrix * mvPosition;
            }
        `,
        fragmentShader: `
            varying vec3 vColor;
            
            void main() {
                float distanceToCenter = distance(gl_PointCoord, vec2(0.5));
                float alpha = 1.0 - smoothstep(0.0, 0.5, distanceToCenter);
                
                gl_FragColor = vec4(vColor, alpha * 0.8);
            }
        `,
        blending: THREE.AdditiveBlending,
        transparent: true,
        vertexColors: true
    });

    heroParticles = new THREE.Points(geometry, material);
    heroScene.add(heroParticles);

    heroCamera.position.z = 30;
}

// Skills 3D Visualization Scene
function initSkillsScene() {
    const canvas = document.getElementById('skills3d');
    if (!canvas) return;

    skillsScene = new THREE.Scene();
    skillsCamera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
    skillsRenderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    
    skillsRenderer.setSize(400, 400);
    skillsRenderer.setClearColor(0x000000, 0);

    // Create orbiting skill representations
    const skillShapes = [
        { geometry: new THREE.BoxGeometry(0.8, 0.8, 0.8), color: 0x00ffff },
        { geometry: new THREE.SphereGeometry(0.5, 16, 16), color: 0x9945ff },
        { geometry: new THREE.OctahedronGeometry(0.6), color: 0xff00ff },
        { geometry: new THREE.TetrahedronGeometry(0.7), color: 0xffff00 },
        { geometry: new THREE.TorusGeometry(0.4, 0.2, 8, 16), color: 0x39ff14 }
    ];

    skillShapes.forEach((shape, index) => {
        const material = new THREE.MeshPhongMaterial({ 
            color: shape.color,
            transparent: true,
            opacity: 0.8,
            emissive: shape.color,
            emissiveIntensity: 0.1
        });
        
        const mesh = new THREE.Mesh(shape.geometry, material);
        
        // Position in orbit
        const angle = (index / skillShapes.length) * Math.PI * 2;
        const radius = 3;
        mesh.position.set(
            Math.cos(angle) * radius,
            Math.sin(angle * 0.5) * 1,
            Math.sin(angle) * radius
        );
        
        mesh.userData = {
            originalPosition: mesh.position.clone(),
            rotationSpeed: Math.random() * 0.02 + 0.01,
            orbitSpeed: 0.005 + index * 0.001
        };
        
        skillsObjects.push(mesh);
        skillsScene.add(mesh);
    });

    // Add lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    skillsScene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0x00ffff, 0.6);
    directionalLight.position.set(2, 2, 2);
    skillsScene.add(directionalLight);

    skillsCamera.position.z = 8;
}

// Animation render loop
function startRenderLoop() {
    function animate() {
        animationId = requestAnimationFrame(animate);
        
        const time = Date.now() * 0.001;

        // Animate hero particles
        if (heroParticles && heroParticles.material.uniforms) {
            heroParticles.material.uniforms.time.value = time;
            heroParticles.rotation.y += 0.001;
            heroParticles.rotation.x += 0.0005;
        }

        // Animate skills objects
        skillsObjects.forEach((obj, index) => {
            obj.rotation.x += obj.userData.rotationSpeed;
            obj.rotation.y += obj.userData.rotationSpeed * 0.7;
            
            // Orbit around center
            const angle = time * obj.userData.orbitSpeed + (index / skillsObjects.length) * Math.PI * 2;
            const radius = 3;
            obj.position.x = Math.cos(angle) * radius;
            obj.position.z = Math.sin(angle) * radius;
            obj.position.y = Math.sin(angle * 2) * 0.5;
        });

        // Render scenes
        if (heroRenderer && heroScene && heroCamera) {
            heroRenderer.render(heroScene, heroCamera);
        }
        if (skillsRenderer && skillsScene && skillsCamera) {
            skillsRenderer.render(skillsScene, skillsCamera);
        }
    }
    animate();
}

// Handle window resize
function handleWindowResize() {
    window.addEventListener('resize', () => {
        if (heroCamera && heroRenderer) {
            heroCamera.aspect = window.innerWidth / window.innerHeight;
            heroCamera.updateProjectionMatrix();
            heroRenderer.setSize(window.innerWidth, window.innerHeight);
        }
    });
}

// Fallback animations for non-WebGL browsers
function initFallbackAnimations() {
    const hero = document.querySelector('.hero');
    if (hero) {
        hero.style.background = `
            radial-gradient(circle at 30% 50%, rgba(0, 255, 255, 0.2) 0%, transparent 50%),
            radial-gradient(circle at 70% 30%, rgba(153, 69, 255, 0.2) 0%, transparent 50%),
            var(--color-background)
        `;
    }

    // Add CSS animations to elements
    const elements = document.querySelectorAll('.service-card, .portfolio-item, .skill-category');
    elements.forEach(el => {
        el.style.animation = 'float 6s ease-in-out infinite';
        el.style.animationDelay = Math.random() * 2 + 's';
    });
}

// Navigation functionality
function initNavigation() {
    const navbar = document.getElementById('navbar');
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');

    // Mobile menu toggle
    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            navToggle.classList.toggle('active');
        });
    }

    // Close mobile menu when clicking links
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            
            if (href.startsWith('#')) {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            }

            // Close mobile menu
            navMenu.classList.remove('active');
            navToggle.classList.remove('active');
        });
    });

    // Navbar scroll effect
    window.addEventListener('scroll', () => {
        if (window.scrollY > 100) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Update active nav link
        updateActiveNavLink();
    });

    // Set active nav link based on scroll position
    function updateActiveNavLink() {
        const sections = document.querySelectorAll('section[id]');
        const scrollPos = window.scrollY + 150;

        sections.forEach(section => {
            const top = section.offsetTop;
            const bottom = top + section.offsetHeight;
            const id = section.getAttribute('id');

            if (scrollPos >= top && scrollPos <= bottom) {
                navLinks.forEach(link => link.classList.remove('active'));
                const activeLink = document.querySelector(`[href="#${id}"]`);
                if (activeLink) activeLink.classList.add('active');
            }
        });
    }
}

// GSAP Animations
function initGSAPAnimations() {
    // Hero section animations
    const heroTl = gsap.timeline({ delay: 0.5 });
    
    heroTl
        .from('.hero-badge', { opacity: 0, y: 30, duration: 0.8, ease: 'power2.out' })
        .from('.hero-title', { opacity: 0, y: 50, duration: 1, ease: 'power2.out' }, '-=0.4')
        .from('.hero-subtitle', { opacity: 0, y: 30, duration: 0.8, ease: 'power2.out' }, '-=0.6')
        .from('.hero-description', { opacity: 0, y: 30, duration: 0.8, ease: 'power2.out' }, '-=0.4')
        .from('.stat-card', { opacity: 0, y: 30, duration: 0.6, stagger: 0.1, ease: 'power2.out' }, '-=0.4')
        .from('.skill-pill', { opacity: 0, scale: 0.8, duration: 0.5, stagger: 0.1, ease: 'back.out(1.7)' }, '-=0.4')
        .from('.hero-cta .btn', { opacity: 0, y: 30, duration: 0.6, stagger: 0.2, ease: 'power2.out' }, '-=0.2')
        .from('.profile-container', { opacity: 0, scale: 0.8, duration: 1, ease: 'back.out(1.7)' }, '-=1');

    // Scroll-triggered animations
    gsap.utils.toArray('.animate-in').forEach(element => {
        gsap.fromTo(element, 
            { opacity: 0, y: 50 },
            {
                opacity: 1,
                y: 0,
                duration: 1,
                ease: 'power2.out',
                scrollTrigger: {
                    trigger: element,
                    start: 'top 85%',
                    end: 'bottom 15%',
                    toggleActions: 'play none none reverse'
                }
            }
        );
    });

    // Section headers animation
    gsap.utils.toArray('.section-header').forEach(header => {
        gsap.fromTo(header,
            { opacity: 0, y: 30 },
            {
                opacity: 1,
                y: 0,
                duration: 0.8,
                ease: 'power2.out',
                scrollTrigger: {
                    trigger: header,
                    start: 'top 90%'
                }
            }
        );
    });

    // Service cards stagger animation
    gsap.fromTo('.service-card',
        { opacity: 0, y: 50, rotationY: -15 },
        {
            opacity: 1,
            y: 0,
            rotationY: 0,
            duration: 0.8,
            stagger: 0.2,
            ease: 'power2.out',
            scrollTrigger: {
                trigger: '.services-grid',
                start: 'top 80%'
            }
        }
    );

    // Portfolio items animation
    gsap.fromTo('.portfolio-item',
        { opacity: 0, scale: 0.9, y: 30 },
        {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 0.6,
            stagger: 0.15,
            ease: 'power2.out',
            scrollTrigger: {
                trigger: '.portfolio-grid',
                start: 'top 85%'
            }
        }
    );

    // Testimonials animation
    gsap.fromTo('.testimonial-card',
        { opacity: 0, x: -30 },
        {
            opacity: 1,
            x: 0,
            duration: 0.8,
            stagger: 0.2,
            ease: 'power2.out',
            scrollTrigger: {
                trigger: '.testimonials-grid',
                start: 'top 85%'
            }
        }
    );
}

// Counter animations
function initCounterAnimations() {
    const counters = document.querySelectorAll('[data-count]');
    
    counters.forEach(counter => {
        const target = parseInt(counter.getAttribute('data-count'));
        
        ScrollTrigger.create({
            trigger: counter,
            start: 'top 80%',
            onEnter: () => {
                gsap.to(counter, {
                    textContent: target,
                    duration: 2,
                    ease: 'power2.out',
                    snap: { textContent: 1 },
                    onUpdate: function() {
                        counter.textContent = Math.ceil(counter.textContent) + (target > 10 ? '+' : '');
                    }
                });
            }
        });
    });
}

// Skills progress bar animations
function initSkillsAnimations() {
    const skillBars = document.querySelectorAll('.skill-progress');
    
    skillBars.forEach(bar => {
        const width = bar.getAttribute('data-width');
        
        ScrollTrigger.create({
            trigger: bar,
            start: 'top 85%',
            onEnter: () => {
                gsap.to(bar, {
                    width: width + '%',
                    duration: 1.5,
                    ease: 'power2.out',
                    delay: Math.random() * 0.5
                });
            }
        });
    });

    // Skill category hover effects
    const skillCategories = document.querySelectorAll('.skill-category');
    skillCategories.forEach(category => {
        category.addEventListener('mouseenter', () => {
            gsap.to(category, { scale: 1.02, duration: 0.3, ease: 'power2.out' });
        });
        
        category.addEventListener('mouseleave', () => {
            gsap.to(category, { scale: 1, duration: 0.3, ease: 'power2.out' });
        });
    });
}

// Portfolio interactions
function initPortfolioInteractions() {
    const portfolioItems = document.querySelectorAll('.portfolio-item');
    
    portfolioItems.forEach(item => {
        item.addEventListener('mouseenter', () => {
            gsap.to(item, { 
                y: -8, 
                scale: 1.02,
                duration: 0.3, 
                ease: 'power2.out' 
            });
        });
        
        item.addEventListener('mouseleave', () => {
            gsap.to(item, { 
                y: 0, 
                scale: 1,
                duration: 0.3, 
                ease: 'power2.out' 
            });
        });
    });
}

// Particle effects for hero section (fallback)
function initParticleEffects() {
    const heroParticlesContainer = document.getElementById('heroParticles');
    if (!heroParticlesContainer || heroParticles) return; // Skip if Three.js particles exist

    // Create CSS particles as fallback
    for (let i = 0; i < 50; i++) {
        const particle = document.createElement('div');
        particle.style.cssText = `
            position: absolute;
            width: ${Math.random() * 4 + 2}px;
            height: ${Math.random() * 4 + 2}px;
            background: linear-gradient(45deg, #00ffff, #9945ff);
            border-radius: 50%;
            pointer-events: none;
            left: ${Math.random() * 100}%;
            top: ${Math.random() * 100}%;
            animation: float ${Math.random() * 3 + 4}s ease-in-out infinite;
            animation-delay: ${Math.random() * 2}s;
            opacity: 0.7;
        `;
        heroParticlesContainer.appendChild(particle);
    }
}

// Contact form functionality
function initContactForm() {
    const contactForm = document.getElementById('contactForm');
    if (!contactForm) return;

    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const formData = new FormData(contactForm);
        const data = Object.fromEntries(formData);
        
        // Clear previous messages
        clearFormMessages();
        
        // Validate form
        if (!validateFormData(data)) {
            return;
        }
        
        // Show loading state
        const submitBtn = contactForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<span>Sending...</span>';
        submitBtn.disabled = true;
        
        // Simulate API call
        try {
            await simulateFormSubmission(data);
            showSuccessMessage();
            contactForm.reset();
        } catch (error) {
            showErrorMessage('Something went wrong. Please try again or contact me directly via WhatsApp.');
        } finally {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    });

    // Real-time validation
    const inputs = contactForm.querySelectorAll('.form-control');
    inputs.forEach(input => {
        input.addEventListener('blur', () => validateField(input));
        input.addEventListener('input', () => clearFieldError(input));
    });
}

function validateFormData(data) {
    let isValid = true;
    const errors = [];

    if (!data.name || data.name.trim().length < 2) {
        errors.push({ field: 'name', message: 'Name must be at least 2 characters long' });
        isValid = false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!data.email || !emailRegex.test(data.email)) {
        errors.push({ field: 'email', message: 'Please enter a valid email address' });
        isValid = false;
    }

    if (!data.service) {
        errors.push({ field: 'service', message: 'Please select a service' });
        isValid = false;
    }

    if (!data.budget) {
        errors.push({ field: 'budget', message: 'Please select a budget range' });
        isValid = false;
    }

    if (!data.message || data.message.trim().length < 10) {
        errors.push({ field: 'message', message: 'Message must be at least 10 characters long' });
        isValid = false;
    }

    if (!isValid) {
        showValidationErrors(errors);
    }

    return isValid;
}

function validateField(field) {
    const value = field.value.trim();
    let error = null;

    switch (field.name) {
        case 'name':
            if (!value || value.length < 2) {
                error = 'Name must be at least 2 characters long';
            }
            break;
        case 'email':
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!value || !emailRegex.test(value)) {
                error = 'Please enter a valid email address';
            }
            break;
        case 'message':
            if (!value || value.length < 10) {
                error = 'Message must be at least 10 characters long';
            }
            break;
    }

    if (error) {
        showFieldError(field, error);
        return false;
    }

    clearFieldError(field);
    return true;
}

function showFieldError(field, message) {
    clearFieldError(field);
    
    field.style.borderColor = '#ff4444';
    field.style.boxShadow = '0 0 0 2px rgba(255, 68, 68, 0.2)';
    
    const errorEl = document.createElement('div');
    errorEl.className = 'field-error';
    errorEl.textContent = message;
    errorEl.style.cssText = `
        color: #ff4444;
        font-size: 12px;
        margin-top: 4px;
        animation: slideIn 0.3s ease;
    `;
    
    field.parentNode.appendChild(errorEl);
}

function clearFieldError(field) {
    field.style.borderColor = '';
    field.style.boxShadow = '';
    
    const errorEl = field.parentNode.querySelector('.field-error');
    if (errorEl) {
        errorEl.remove();
    }
}

function showValidationErrors(errors) {
    errors.forEach(error => {
        const field = document.querySelector(`[name="${error.field}"]`);
        if (field) {
            showFieldError(field, error.message);
        }
    });
}

function clearFormMessages() {
    const messages = document.querySelectorAll('.form-message, .field-error');
    messages.forEach(msg => msg.remove());
}

function showSuccessMessage() {
    const message = document.createElement('div');
    message.className = 'form-message success';
    message.innerHTML = `
        <div style="
            background: rgba(57, 255, 20, 0.1);
            border: 1px solid rgba(57, 255, 20, 0.3);
            color: #39ff14;
            padding: 16px;
            border-radius: 8px;
            margin-bottom: 16px;
            text-align: center;
            animation: slideIn 0.5s ease;
        ">
            <div style="font-size: 18px; margin-bottom: 8px;">✅ Message Sent Successfully!</div>
            <div style="font-size: 14px; opacity: 0.9;">
                Thank you for reaching out! I'll get back to you within 48 hours. 
                For urgent queries, feel free to WhatsApp me directly!
            </div>
        </div>
    `;
    
    const form = document.getElementById('contactForm');
    form.insertBefore(message, form.firstChild);
    
    // Auto remove after 8 seconds
    setTimeout(() => {
        if (message.parentNode) {
            message.style.animation = 'slideOut 0.5s ease';
            setTimeout(() => message.remove(), 500);
        }
    }, 8000);
}

function showErrorMessage(text) {
    const message = document.createElement('div');
    message.className = 'form-message error';
    message.innerHTML = `
        <div style="
            background: rgba(255, 68, 68, 0.1);
            border: 1px solid rgba(255, 68, 68, 0.3);
            color: #ff4444;
            padding: 16px;
            border-radius: 8px;
            margin-bottom: 16px;
            text-align: center;
            animation: slideIn 0.5s ease;
        ">
            <div style="font-size: 16px; margin-bottom: 8px;">❌ Error</div>
            <div style="font-size: 14px;">${text}</div>
        </div>
    `;
    
    const form = document.getElementById('contactForm');
    form.insertBefore(message, form.firstChild);
}

async function simulateFormSubmission(data) {
    // Simulate API call delay
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            // Simulate 95% success rate
            if (Math.random() > 0.05) {
                console.log('Form submitted:', data);
                resolve();
            } else {
                reject(new Error('Simulated network error'));
            }
        }, 1500);
    });
}

// Scroll effects
function initScrollEffects() {
    // Parallax effect for hero section
    window.addEventListener('scroll', () => {
        const scrolled = window.pageYOffset;
        const hero = document.querySelector('.hero');
        const parallaxElements = document.querySelectorAll('.floating-element');
        
        if (hero) {
            hero.style.transform = `translateY(${scrolled * 0.3}px)`;
        }
        
        parallaxElements.forEach((element, index) => {
            const speed = parseFloat(element.getAttribute('data-speed')) || 1;
            element.style.transform = `translateY(${scrolled * speed * 0.1}px) rotate(${scrolled * 0.1}deg)`;
        });
    });

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const target = document.querySelector(link.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            opacity: 0;
            transform: translateY(-10px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    @keyframes slideOut {
        from {
            opacity: 1;
            transform: translateY(0);
        }
        to {
            opacity: 0;
            transform: translateY(-10px);
        }
    }
    
    @keyframes float {
        0%, 100% { transform: translateY(0px) rotate(0deg); opacity: 0.7; }
        50% { transform: translateY(-20px) rotate(180deg); opacity: 1; }
    }
`;
document.head.appendChild(style);

// Handle page visibility changes
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        // Pause animations when page is hidden
        if (animationId) {
            cancelAnimationFrame(animationId);
        }
    } else {
        // Resume animations when page becomes visible
        if (heroScene || skillsScene) {
            startRenderLoop();
        }
    }
});

// Cleanup function
window.addEventListener('beforeunload', () => {
    if (animationId) {
        cancelAnimationFrame(animationId);
    }
    
    // Dispose of Three.js resources
    if (heroRenderer) {
        heroRenderer.dispose();
    }
    if (skillsRenderer) {
        skillsRenderer.dispose();
    }
});

console.log('🎨 Portfolio JavaScript loaded successfully!');