document.addEventListener("DOMContentLoaded", function() {
    const container = document.getElementById("container");
    const clickSound = document.getElementById("clickSound");
    let imageUrls = [
        "1.png", 
        "2.png",
        "3.png",
        "4.png",
        "5.png",
        "6.png",
        // Asegúrate de que estas URLs sean válidas o usa imágenes locales
    ];
    const loveMessages = [
        "¡Te amo!",
        "Eres mi todo",
        "Siempre juntos",
        "Mi corazón es tuyo",
        "Eres especial",
        "Para siempre"
    ];

    let focusedParticle = null;
    const particles = [];
    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };
    let rotation = { x: 0, y: 0 };
    let isWindowFocused = true;

    // Función para crear una partícula
    function createParticle() {
        const particle = document.createElement("div");
        particle.classList.add("particle");
        particle.setAttribute('tabindex', 0);
        particle.setAttribute('aria-label', 'Partícula interactiva');
        
        // Asigna una imagen aleatoria
        const randomImage = imageUrls[Math.floor(Math.random() * imageUrls.length)];
        particle.style.backgroundImage = `url(${randomImage})`;

        // Posición inicial aleatoria
        const startX = Math.random() * window.innerWidth;
        const startY = Math.random() * window.innerHeight;
        const startZ = Math.random() * 800 - 400;
        
        particle.style.left = `${startX}px`;
        particle.style.top = `${startY}px`;
        particle.style.transform = `translateZ(${startZ}px)`;
        particle.initialX = startX;
        particle.initialY = startY;
        particle.initialZ = startZ;

        container.appendChild(particle);
        particles.push(particle);

        // Animación de entrada
        setTimeout(() => {
            particle.classList.add('visible');
        }, Math.random() * 1000);

        // Evento de clic
        particle.addEventListener('click', () => {
            clickSound.play().catch(err => console.log("Error al reproducir sonido:", err));
            if (focusedParticle) {
                focusedParticle.classList.remove('zoomed');
            }
            
            if (focusedParticle === particle) {
                focusedParticle = null;
            } else {
                particle.classList.add('zoomed');
                focusedParticle = particle;
                // Mostrar mensaje romántico
                const message = document.createElement('div');
                message.classList.add('love-message');
                message.setAttribute('aria-live', 'polite');
                message.textContent = loveMessages[Math.floor(Math.random() * loveMessages.length)];
                message.style.left = `${particle.offsetLeft}px`;
                message.style.top = `${particle.offsetTop - 60}px`;
                container.appendChild(message);
                setTimeout(() => message.remove(), 2000);
                // Crear corazones flotantes
                createHearts(particle.offsetLeft, particle.offsetTop);
            }
        });

        // Evento de teclado
        particle.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                particle.click();
            }
        });

        return particle;
    }

    // Crear partículas en forma de corazón
    function createHearts(x, y) {
        for (let i = 0; i < 5; i++) {
            const heart = document.createElement('div');
            heart.classList.add('heart-particle');
            heart.style.left = `${x + Math.random() * 40 - 20}px`;
            heart.style.top = `${y + Math.random() * 40 - 20}px`;
            container.appendChild(heart);
            setTimeout(() => heart.remove(), 2000);
        }
    }

    // Animación de partículas
    function animateParticles() {
        if (!isWindowFocused) {
            requestAnimationFrame(animateParticles);
            return;
        }

        particles.forEach(particle => {
            // Culling: no animar partículas fuera de la pantalla
            const rect = particle.getBoundingClientRect();
            if (rect.top > window.innerHeight || rect.bottom < 0 || rect.left > window.innerWidth || rect.right < 0) {
                return;
            }

            if (particle !== focusedParticle) {
                const newX = particle.initialX + Math.sin(Date.now() * 0.001 + particle.initialY) * 20;
                const newY = particle.initialY + Math.cos(Date.now() * 0.001 + particle.initialX) * 20;
                const currentZ = particle.initialZ;
                particle.style.transform = `translate(${newX - particle.initialX}px, ${newY - particle.initialY}px) translateZ(${currentZ}px)`;
            }
        });
        requestAnimationFrame(animateParticles);
    }

    // Rotación de la escena al arrastrar
    container.addEventListener('mousedown', (e) => {
        isDragging = true;
        previousMousePosition = { x: e.clientX, y: e.clientY };
    });

    document.addEventListener('mousemove', (e) => {
        if (isDragging) {
            const deltaMove = {
                x: e.clientX - previousMousePosition.x,
                y: e.clientY - previousMousePosition.y
            };
            rotation.y += deltaMove.x * 0.5;
            rotation.x += deltaMove.y * 0.5;
            container.style.transform = `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`;
            previousMousePosition = { x: e.clientX, y: e.clientY };
        }
    });

    document.addEventListener('mouseup', () => {
        isDragging = false;
    });

    // Soporte para dispositivos táctiles
    container.addEventListener('touchstart', (e) => {
        isDragging = true;
        previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    });

    container.addEventListener('touchmove', (e) => {
        if (isDragging) {
            const deltaMove = {
                x: e.touches[0].clientX - previousMousePosition.x,
                y: e.touches[0].clientY - previousMousePosition.y
            };
            rotation.y += deltaMove.x * 0.5;
            rotation.x += deltaMove.y * 0.5;
            container.style.transform = `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`;
            previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        }
    });

    container.addEventListener('touchend', () => {
        isDragging = false;
    });

    // Pausar animaciones cuando la ventana no está enfocada
    window.addEventListener('focus', () => isWindowFocused = true);
    window.addEventListener('blur', () => isWindowFocused = false);

    // Deseleccionar partícula con tecla Esc
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && focusedParticle) {
            focusedParticle.classList.remove('zoomed');
            focusedParticle = null;
        }
    });

    // Capturar imagen
    document.getElementById('capture').addEventListener('click', () => {
        html2canvas(document.body).then(canvas => {
            const link = document.createElement('a');
            link.download = 'in-love.png';
            link.href = canvas.toDataURL();
            link.click();
        });
    });

    // Compartir en X
    document.getElementById('shareX').addEventListener('click', () => {
        window.open('https://x.com/intent/tweet?text=Mira mi proyecto In Love!&url=' + encodeURIComponent(window.location.href));
    });

    // Carga de imágenes por el usuario
    document.getElementById('imageUpload').addEventListener('change', (e) => {
        imageUrls = [];
        Array.from(e.target.files).forEach(file => {
            imageUrls.push(URL.createObjectURL(file));
        });
        // Reiniciar partículas
        particles.forEach(particle => particle.remove());
        particles.length = 0;
        init();
    });

    // Inicializar el proyecto
    function init() {
        for (let i = 0; i < 30; i++) { // Reducido a 30 para evitar superposiciones
            createParticle();
        }
        animateParticles();
    }
    
    init();
});