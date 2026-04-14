// --- MENÚ LATERAL LATERAL (SIDEBAR) ---
function openNav() {
    document.getElementById("mySidebar").style.width = "250px";
    // Opcional: empujar el contenido
    // document.getElementById("main-content").style.marginLeft = "250px";
}

function closeNav() {
    document.getElementById("mySidebar").style.width = "0";
    // document.getElementById("main-content").style.marginLeft = "0";
}

// Cerrar menú al hacer clic fuera
document.addEventListener('click', function (event) {
    const sidebar = document.getElementById('mySidebar');
    const openBtn = document.querySelector('.openbtn');
    if (sidebar.style.width === "250px" && !sidebar.contains(event.target) && !openBtn.contains(event.target)) {
        closeNav();
    }
});

document.addEventListener('DOMContentLoaded', function() {
    const passwordGate = document.getElementById('password-gate');
    
    if (passwordGate) {
        const isUnlocked = localStorage.getItem('site_unlocked') === 'true';

        if (isUnlocked) {
            // Ya estaba desbloqueado previamente
            document.body.classList.remove('locked');
            passwordGate.style.display = 'none'; // Eliminalo de la vista rápido
        } else {
            // Bloqueamos el body
            document.body.classList.add('locked'); 

            const gateBtn = document.getElementById('gate-btn');
            const gatePasswordInput = document.getElementById('gate-password');
            const gateError = document.getElementById('gate-error');

            function checkPassword() {
                if (gatePasswordInput.value === '12122025') {
                    // Contraseña correcta!
                    document.body.classList.remove('locked');
                    passwordGate.classList.add('unlocked');
                    gateError.style.display = 'none';
                    
                    // Guardar en local storage para que no lo vuelva a pedir
                    localStorage.setItem('site_unlocked', 'true');
                    
                    // Eliminar del DOM después de la animación para que no estorbe
                    setTimeout(() => {
                        passwordGate.style.display = 'none';
                    }, 800);
                } else {
                    gateError.style.display = 'block';
                    gateError.classList.add('shake');
                    setTimeout(() => {
                        gateError.classList.remove('shake');
                    }, 500); 
                }
            }

            if (gateBtn) {
                gateBtn.addEventListener('click', checkPassword);
            }

            if (gatePasswordInput) {
                gatePasswordInput.addEventListener('keydown', function(event) {
                    if (event.key === 'Enter') {
                        checkPassword();
                    }
                });
            }
        }
    }

    // --- TIMELINE ANIMATION (Intersection Observer) ---
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.2 // Se dispara cuando el 20% del item es visible
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target); // Dejar de observar una vez que aparece
            }
        });
    }, observerOptions);

    const timelineItems = document.querySelectorAll('.timeline-item');
    timelineItems.forEach(item => {
        observer.observe(item);
    });
});


// --- CONFIGURACIÓN DE FECHA ---
// Cambia esta fecha por el día que empezaron a estar juntos
const fechaInicio = new Date('2025-12-12T00:00:00');

// --- CONTADOR DE TIEMPO ---
function actualizarContador() {
    const ahora = new Date();
    const diferencia = ahora - fechaInicio;

    const milisegundosPorDia = 1000 * 60 * 60 * 24;
    const diasTotales = Math.floor(diferencia / milisegundosPorDia);

    const años = Math.floor(diasTotales / 365.25);
    const diasRestantesAños = diasTotales % 365.25;
    const meses = Math.floor(diasRestantesAños / 30.4375);
    const dias = Math.floor(diasRestantesAños % 30.4375);

    const horas = Math.floor((diferencia / (1000 * 60 * 60)) % 24);
    const minutos = Math.floor((diferencia / 1000 / 60) % 60);
    const segundos = Math.floor((diferencia / 1000) % 60);

    document.getElementById('years').innerText = años;
    document.getElementById('months').innerText = meses;
    document.getElementById('days').innerText = dias;
    document.getElementById('hours').innerText = horas.toString().padStart(2, '0');
    document.getElementById('minutes').innerText = minutos.toString().padStart(2, '0');
    document.getElementById('seconds').innerText = segundos.toString().padStart(2, '0');
}

setInterval(actualizarContador, 1000);
actualizarContador();
// --- ÁRBOL CEREZO ORIENTAL (SAKURA) CON CANVAS ---
const canvas = document.getElementById('sakuraTree');
if (canvas) {
    const ctx = canvas.getContext('2d');
    let width, height;
    let treeCanvasCache = null;

    function resizeCanvas() {
        const container = canvas.parentElement;
        width = container.clientWidth;
        height = container.clientHeight || 500;

        const dpr = window.devicePixelRatio || 1;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.scale(dpr, dpr);

        treeCanvasCache = null;
    }

    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(resizeCanvas, 200);
    });

    const fallingPetals = [];

    class SakuraPetal {
        constructor(x, y, size, angle, isFalling = false) {
            this.x = x;
            this.y = y;
            this.size = size;
            this.baseAngle = angle;
            this.angle = angle;
            this.isFalling = isFalling;

            this.swaySpeed = 0.01 + Math.random() * 0.02;
            this.swayPhase = Math.random() * Math.PI * 2;

            if (isFalling) {
                this.speedY = 0.5 + Math.random() * 1.5;
                this.speedX = -1 + Math.random() * 2;
                this.rotationSpeed = (Math.random() - 0.5) * 0.1;
                // Pequeños ajustes para viento
                this.wobbleSpeed = Math.random() * 0.05;
                this.wobblePhase = Math.random() * Math.PI * 2;
            }

            const hue = 340 + Math.random() * 15;
            const sat = 70 + Math.random() * 20;
            const lig = 65 + Math.random() * 20;
            this.color = `hsl(${hue}, ${sat}%, ${lig}%)`;
        }

        update() {
            if (this.isFalling) {
                this.y += this.speedY;
                // Movimiento oscilante
                this.wobblePhase += this.wobbleSpeed;
                this.x += this.speedX + Math.sin(this.wobblePhase) * 1.5;
                this.angle += this.rotationSpeed;

                if (this.y > height + 20) {
                    this.y = -20;
                    this.x = Math.random() * width;
                }
            }
        }

        draw(ctx) {
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate(this.angle);
            
            // Dibuja un CORAZÓN distintivo
            ctx.beginPath();
            const topCurveHeight = this.size * 0.3;
            ctx.moveTo(0, topCurveHeight);
            ctx.bezierCurveTo(0, 0, -this.size / 2, 0, -this.size / 2, topCurveHeight);
            ctx.bezierCurveTo(-this.size / 2, this.size / 2, 0, this.size * 0.7, 0, this.size);
            ctx.bezierCurveTo(0, this.size * 0.7, this.size / 2, this.size / 2, this.size / 2, topCurveHeight);
            ctx.bezierCurveTo(this.size / 2, 0, 0, 0, 0, topCurveHeight);
            ctx.closePath();
            
            ctx.fillStyle = this.color;
            ctx.globalAlpha = 0.9;
            ctx.shadowColor = this.color;
            ctx.shadowBlur = 5;
            ctx.fill();
            ctx.restore();
        }
    }

    // Diseño de Bonsái elegante (Con Corazones Esparcidos)
    function branch(startX, startY, strokeLength, angle, branchWidth, depth, targetCtx) {
        if (depth === 0 || (depth === 1 && Math.random() > 0.5)) {
            // Grupo de corazones estáticos (Reducimos drásticamente la cantidad para claridad)
            const numFlowers = 1 + Math.floor(Math.random() * 2); // Sólo 1 o 2 corazones por fin de rama
            for (let i = 0; i < numFlowers; i++) {
                const px = startX + (Math.random() - 0.5) * 15;
                const py = startY + (Math.random() - 0.5) * 15;

                targetCtx.save();
                targetCtx.translate(px, py);
                
                // Rotación aleatoria del corazón, pero con tendencia a mirar hacia arriba/lados (más natural)
                targetCtx.rotate((Math.random() - 0.5) * Math.PI); 
                
                targetCtx.beginPath();
                // Corazones un poco más grandes para que se distingan bien
                const size = 6 + Math.random() * 4; 
                
                const topCurveHeight = size * 0.3;
                targetCtx.moveTo(0, topCurveHeight);
                targetCtx.bezierCurveTo(0, 0, -size / 2, 0, -size / 2, topCurveHeight);
                targetCtx.bezierCurveTo(-size / 2, size / 2, 0, size * 0.7, 0, size);
                targetCtx.bezierCurveTo(0, size * 0.7, size / 2, size / 2, size / 2, topCurveHeight);
                targetCtx.bezierCurveTo(size / 2, 0, 0, 0, 0, topCurveHeight);
                targetCtx.closePath();

                const hue = 338 + Math.random() * 15;
                targetCtx.fillStyle = `hsla(${hue}, 85%, 65%, 0.95)`;
                targetCtx.shadowColor = `hsla(${hue}, 85%, 65%, 0.5)`;
                targetCtx.shadowBlur = 4;
                targetCtx.fill();
                targetCtx.restore();
            }
            // Retornamos solo si depth es 0, para que si es 1 siga dibujando rama pero con algunas hojas extra
            if (depth === 0) return;
        }

        const endX = startX + strokeLength * Math.cos(angle);
        const endY = startY + strokeLength * Math.sin(angle);

        targetCtx.beginPath();
        targetCtx.moveTo(startX, startY);

        // Ramas torcidas (oriental)
        const cpX = startX + (endX - startX) * 0.5 + (Math.random() - 0.5) * 20;
        const cpY = startY + (endY - startY) * 0.5 + (Math.random() - 0.5) * 20;

        targetCtx.quadraticCurveTo(cpX, cpY, endX, endY);

        // Madera oscura, típica del cerezo viejo asiático
        targetCtx.strokeStyle = `rgba(30, 18, 22, ${depth / 8 + 0.5})`;
        targetCtx.lineWidth = branchWidth;
        targetCtx.lineCap = 'round';
        targetCtx.stroke();

        const newLength = strokeLength * (0.65 + Math.random() * 0.1);
        const newWidth = branchWidth * 0.65;

        // Asimetría extrema (estética Ikebana/Bonsai)
        // Rama ancha cayendo
        const angleOffset1 = Math.PI / 3 * (Math.random() * 0.3 + 0.5);
        // Rama delgada y corta arriba
        const angleOffset2 = Math.PI / 4 * (Math.random() * 0.4 + 0.3);

        branch(endX, endY, newLength, angle + angleOffset1, newWidth, depth - 1, targetCtx);
        branch(endX, endY, newLength * 0.8, angle - angleOffset2, newWidth, depth - 1, targetCtx);

        if (Math.random() > 0.6) {
            branch(endX, endY, newLength * 0.6, angle + (Math.random() - 0.5) * 0.5, newWidth, depth - 1, targetCtx);
        }
    }

    function drawTreeSkeleton(targetCtx) {
        const startX = width / 2;
        const startY = height - 10;
        const initialLength = height * 0.28;
        
        // Tronco recto y equilibrado
        const baseAngle = -Math.PI / 2; 
        
        // --- 1. DIBUJAR CÉSPED (Lecho del árbol) ---
        const numGrassBlades = 300; // Mucho césped
        for(let i = 0; i < numGrassBlades; i++) {
            // Distribución gaussiana aproximada para agruparse en el centro
            const offsetX = (Math.random() - 0.5) * (Math.random() * width * 0.6); 
            const px = startX + offsetX;
            
            // Altura de la brizna y punto de inicio Y ligeramente variable
            const grassHeight = 15 + Math.random() * 25;
            const py = startY + (Math.random() * 20 - 5);
            
            // Curva de la brizna influenciada por su posición (se abren hacia afuera)
            const bend = (offsetX / (width * 0.3)) * 15 + (Math.random() - 0.5) * 10;
            
            targetCtx.beginPath();
            targetCtx.moveTo(px, py);
            targetCtx.quadraticCurveTo(px + bend / 2, py - grassHeight / 2, px + bend, py - grassHeight);
            
            // Color del césped estilo noche oriental (verde azulado oscuro)
            const hue = 150 + Math.random() * 40;
            const lig = 15 + Math.random() * 15;
            targetCtx.strokeStyle = `hsla(${hue}, 40%, ${lig}%, ${0.6 + Math.random() * 0.4})`;
            targetCtx.lineWidth = 1 + Math.random() * 2;
            targetCtx.stroke();
        }

        // --- 2. DIBUJAR ÁRBOL MÁS CÉSPED TRASERO ESTÁ ABAJO ---
        branch(startX, startY, initialLength, baseAngle, 14, 6, targetCtx);

        // --- 3. DIBUJAR MUCHAS FLORECITAS-CORAZÓN EN EL SUELO ---
        const numGroundFlowers = 150; // Aumento masivo de flores caídas
        for(let i = 0; i < numGroundFlowers; i++) {
            // Dispersión focalizada bajo las ramas
            const offsetX = (Math.random() - 0.5) * (Math.random() * width * 0.7); 
            const offsetY = (Math.random() * 35) - 10; 
            
            const px = startX + offsetX;
            const py = startY + offsetY;

            targetCtx.save();
            targetCtx.translate(px, py);
            
            // Inclinación aleatoria
            targetCtx.rotate((Math.random() - 0.5) * Math.PI * 2); 
            
            targetCtx.beginPath();
            const size = 3.5 + Math.random() * 4.5; 
            
            const topCurveHeight = size * 0.3;
            targetCtx.moveTo(0, topCurveHeight);
            targetCtx.bezierCurveTo(0, 0, -size / 2, 0, -size / 2, topCurveHeight);
            targetCtx.bezierCurveTo(-size / 2, size / 2, 0, size * 0.7, 0, size);
            targetCtx.bezierCurveTo(0, size * 0.7, size / 2, size / 2, size / 2, topCurveHeight);
            targetCtx.bezierCurveTo(size / 2, 0, 0, 0, 0, topCurveHeight);
            targetCtx.closePath();

            const hue = 330 + Math.random() * 25; 
            targetCtx.fillStyle = `hsla(${hue}, 85%, 65%, ${0.7 + Math.random() * 0.3})`;
            targetCtx.shadowColor = `hsla(${hue}, 85%, 65%, 0.4)`;
            targetCtx.shadowBlur = 4;
            targetCtx.fill();
            targetCtx.restore();
        }
    }

    function initFallingPetals() {
        fallingPetals.length = 0;
        const maxPetals = Math.min(Math.floor(width / 15), 35); // Unos pocos más cayendo, pero corazones claros
        for (let i = 0; i < maxPetals; i++) {
            fallingPetals.push(new SakuraPetal(
                Math.random() * width,
                Math.random() * height,
                4 + Math.random() * 3,
                Math.random() * Math.PI * 2,
                true
            ));
        }
    }

    function renderFrame() {
        if (!width || !height) {
            resizeCanvas();
            initFallingPetals();
        }

        if (!treeCanvasCache || treeCanvasCache.width !== canvas.width) {
            // Re-render árbol offline completo
            treeCanvasCache = document.createElement('canvas');
            treeCanvasCache.width = canvas.width;
            treeCanvasCache.height = canvas.height;
            const cacheCtx = treeCanvasCache.getContext('2d', { alpha: true });

            const dpr = window.devicePixelRatio || 1;
            cacheCtx.scale(dpr, dpr);

            drawTreeSkeleton(cacheCtx);
        }

        ctx.clearRect(0, 0, width, height);

        // Dibujado ultra rápido desde caché
        ctx.save();
        ctx.resetTransform();
        ctx.drawImage(treeCanvasCache, 0, 0);
        ctx.restore();

        // Animado (sólo los pétalos cayendo)
        fallingPetals.forEach(petal => {
            petal.update();
            petal.draw(ctx);
        });

        requestAnimationFrame(renderFrame);
    }

    resizeCanvas();
    initFallingPetals();
    renderFrame();
}
