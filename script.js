document.addEventListener('DOMContentLoaded', () => {

    // --- STAR WARP PARTICLE SYSTEM ---
    const canvas = document.getElementById('bg-canvas');
    const ctx = canvas.getContext('2d');
    let width, height;
    let stars = [];

    function resize() {
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;
    }

    class Star {
        constructor() {
            this.init();
        }

        init() {
            this.x = (Math.random() - 0.5) * width; // Center origin basically
            this.y = (Math.random() - 0.5) * height;
            this.z = Math.random() * width; // Depth
            this.color = Math.random() > 0.8 ? '#b02cd4' : '#00f2ff';
        }

        update() {
            this.z -= 10; // Move towards camera (Star Warp Speed)
            if (this.z <= 0) {
                this.init(); // Reset star
                this.z = width;
            }
        }

        draw() {
            let x = (this.x / this.z) * 500 + width / 2;
            let y = (this.y / this.z) * 500 + height / 2;
            let size = (1 - this.z / width) * 4; // Bigger as they get closer

            if (x < 0 || x > width || y < 0 || y > height) return;

            ctx.beginPath();
            ctx.arc(x, y, size, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.fill();
        }
    }

    function initStars() {
        stars = [];
        for (let i = 0; i < 200; i++) {
            stars.push(new Star());
        }
    }

    function animateStars() {
        ctx.fillStyle = 'rgba(5, 11, 20, 0.4)'; // Trails effect
        ctx.fillRect(0, 0, width, height);

        stars.forEach(star => {
            star.update();
            star.draw();
        });

        requestAnimationFrame(animateStars);
    }

    window.addEventListener('resize', resize);
    resize();
    initStars();
    animateStars();

    // --- CURSOR LOGIC ---
    if (window.matchMedia("(pointer: fine)").matches) {
        const cursorDot = document.querySelector('[data-cursor-dot]');
        const cursorOutline = document.querySelector('[data-cursor-outline]');

        window.addEventListener('mousemove', (e) => {
            cursorDot.style.left = `${e.clientX}px`;
            cursorDot.style.top = `${e.clientY}px`;

            cursorOutline.animate({
                left: `${e.clientX}px`,
                top: `${e.clientY}px`
            }, { duration: 400, fill: "forwards" });
        });
    }

    // --- SCROLL ANIMATIONS ---
    const startBtn = document.getElementById('start-btn');
    startBtn.addEventListener('click', () => {
        document.getElementById('profile').scrollIntoView({ behavior: 'smooth' });
        document.getElementById('main-content').classList.remove('hidden-content');
    });

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');

                // Timeline animations
                if (entry.target.classList.contains('timeline-card')) {
                    entry.target.style.transform = window.innerWidth > 768 ? 'translateX(0)' : 'translateX(10px)';
                    entry.target.style.opacity = '1';
                }

                // Book Counter Animation
                if (entry.target.id === 'intellect') {
                    animateValue("book-count", 0, 5000, 2000);
                    // SVG Circle Animation
                    const circle = document.querySelector('.progress-circle-bar');
                    if (circle) {
                        const radius = circle.r.baseVal.value;
                        const circumference = 2 * Math.PI * radius;
                        circle.style.strokeDashoffset = '0'; // Go to full
                    }
                }
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.section, .timeline-card').forEach(el => observer.observe(el));

    // --- COUNTER ---
    function animateValue(id, start, end, duration) {
        const obj = document.getElementById(id);
        if (!obj || obj.dataset.animated) return;
        obj.dataset.animated = "true";

        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            obj.innerHTML = Math.floor(progress * (end - start) + start);
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    }

    // --- DECRYPTION EFFECT ---
    const decryptBtn = document.getElementById('decrypt-btn');
    const encryptedText = document.getElementById('wish-text');
    const realWish = document.querySelector('.real-wish');

    if (decryptBtn) {
        decryptBtn.addEventListener('click', () => {
            let iterations = 0;
            const targetText = "ACCESS GRANTED";
            const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890!@#$%^&*";

            decryptBtn.disabled = true;

            const interval = setInterval(() => {
                encryptedText.innerText = targetText.split("")
                    .map((letter, index) => {
                        if (index < iterations) return targetText[index];
                        return letters[Math.floor(Math.random() * letters.length)];
                    })
                    .join("");

                if (iterations >= targetText.length) {
                    clearInterval(interval);
                    setTimeout(() => {
                        encryptedText.style.display = 'none';
                        realWish.style.display = 'block';
                        // Add fade in
                        realWish.animate([
                            { opacity: 0, transform: 'translateY(20px)' },
                            { opacity: 1, transform: 'translateY(0)' }
                        ], { duration: 800, fill: 'forwards' });
                        decryptBtn.style.display = 'none';
                    }, 500);
                }

                iterations += 1 / 2;
            }, 50);
        });
    }

    // --- VANILLA TILT INIT ---
    // Make sure Tilt doesn't break mobile scrolling if possible
    if (typeof VanillaTilt !== 'undefined' && window.innerWidth > 768) {
        VanillaTilt.init(document.querySelectorAll(".glass[data-tilt]"), {
            max: 5,
            speed: 400,
            glare: true,
            "max-glare": 0.2,
        });
    }
});
