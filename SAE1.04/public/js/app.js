(function () {
    const canvas = document.createElement('canvas');
    Object.assign(canvas.style, {
        position: 'fixed',
        top: '0',
        left: '0',
        width: '100vw',
        height: '100vh',
        zIndex: '-1',
        pointerEvents: 'none',
        display: 'block',
    });
    document.body.prepend(canvas);
    const ctx = canvas.getContext('2d');
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    const particles = Array.from({ length: 80 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.6 + 0.4,
        speedY: Math.random() * 0.4 + 0.1,
        speedX: (Math.random() - 0.5) * 0.2,
    }));
    window.addEventListener('resize', () => {
        const oldW = width;
        const oldH = height;
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
        for (const p of particles) {
            p.x = (p.x / oldW) * width;
            p.y = (p.y / oldH) * height;
        }
    });
    function animate() {
        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        for (const p of particles) {
            p.y += p.speedY;
            p.x += p.speedX;
            if (p.y > height) { p.y = 0; p.x = Math.random() * width; }
            if (p.x > width) p.x = 0;
            if (p.x < 0) p.x = width;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
        }
        requestAnimationFrame(animate);
    }
    animate();
})();
