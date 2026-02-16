import { useEffect, useRef } from 'react';

interface Props {
  variant?: 'stars' | 'particles' | 'bubbles' | 'snow';
  color?: string;
  count?: number;
}

export function StarField({ variant = 'stars', color = '#8B5CF6', count = 80 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const resize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; };
    resize();
    window.addEventListener('resize', resize);

    interface Particle { x: number; y: number; vx: number; vy: number; size: number; alpha: number; da: number; }
    const particles: Particle[] = [];

    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * (variant === 'snow' ? 0.3 : 0.5),
        vy: variant === 'snow' ? Math.random() * 0.5 + 0.2 : (Math.random() - 0.5) * 0.5,
        size: variant === 'bubbles' ? Math.random() * 4 + 2 : Math.random() * 2 + 0.5,
        alpha: Math.random(),
        da: (Math.random() - 0.5) * 0.02,
      });
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.alpha += p.da;
        if (p.alpha <= 0.1 || p.alpha >= 1) p.da *= -1;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        ctx.beginPath();
        ctx.globalAlpha = p.alpha * 0.6;
        if (variant === 'bubbles') {
          ctx.strokeStyle = color;
          ctx.lineWidth = 0.5;
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          ctx.fillStyle = variant === 'snow' ? '#ffffff' : color;
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(animate);
    };
    animate();

    return () => { cancelAnimationFrame(animId); window.removeEventListener('resize', resize); };
  }, [variant, color, count]);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />;
}
