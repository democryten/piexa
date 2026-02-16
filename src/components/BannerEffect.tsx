import { useEffect, useRef } from 'react';

interface Props {
  effect: string;
  color?: string;
}

export function BannerEffect({ effect, color = '#8B5CF6' }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || effect === 'none') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let t = 0;
    const resize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; };
    resize();

    const animate = () => {
      t += 0.01;
      const w = canvas.width, h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      if (effect === 'waves') {
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.globalAlpha = 0.1 + i * 0.05;
          ctx.strokeStyle = color;
          ctx.lineWidth = 2;
          for (let x = 0; x < w; x += 2) {
            const y = h / 2 + Math.sin(x * 0.01 + t * (1 + i * 0.5)) * (20 + i * 10)
                     + Math.cos(x * 0.005 + t * 0.7) * 15;
            x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      } else if (effect === 'particles') {
        for (let i = 0; i < 30; i++) {
          const x = (Math.sin(t * 0.5 + i * 0.7) * 0.5 + 0.5) * w;
          const y = (Math.cos(t * 0.3 + i * 1.1) * 0.5 + 0.5) * h;
          const r = Math.sin(t + i) * 2 + 3;
          ctx.beginPath();
          ctx.globalAlpha = 0.3 + Math.sin(t * 2 + i) * 0.2;
          ctx.fillStyle = color;
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (effect === 'aurora') {
        for (let i = 0; i < 5; i++) {
          const gradient = ctx.createLinearGradient(0, 0, w, h);
          gradient.addColorStop(0, 'transparent');
          gradient.addColorStop(0.3 + Math.sin(t + i) * 0.2, color + '30');
          gradient.addColorStop(0.7 + Math.cos(t + i) * 0.2, color + '10');
          gradient.addColorStop(1, 'transparent');
          ctx.fillStyle = gradient;
          ctx.globalAlpha = 0.3;
          ctx.fillRect(0, 0, w, h);
        }
      } else if (effect === 'gradient') {
        const gradient = ctx.createLinearGradient(
          Math.sin(t) * w * 0.5 + w * 0.5, 0,
          Math.cos(t) * w * 0.5 + w * 0.5, h
        );
        gradient.addColorStop(0, color + '20');
        gradient.addColorStop(0.5, color + '05');
        gradient.addColorStop(1, color + '15');
        ctx.fillStyle = gradient;
        ctx.globalAlpha = 0.5;
        ctx.fillRect(0, 0, w, h);
      }

      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(animate);
    };
    animate();

    return () => cancelAnimationFrame(animId);
  }, [effect, color]);

  if (effect === 'none') return null;
  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />;
}
