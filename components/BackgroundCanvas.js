"use client";

import { useEffect, useRef } from "react";

export default function BackgroundCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const particles = [];
    const colors = [
      "rgba(59, 130, 246, 0.45)",  // Blue
      "rgba(139, 92, 246, 0.45)", // Purple
      "rgba(236, 72, 153, 0.45)", // Pink
    ];

    const mouse = {
      x: null,
      y: null,
      radius: 180,
    };

    // Sparser particle count
    const particleCount = Math.min(35, Math.floor((width * height) / 45000)) || 10;

    class Particle {
      constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.size = Math.random() * 15 + 15; // Hexagon radius
        this.vx = (Math.random() - 0.5) * 1.2;
        this.vy = Math.random() * 0.8 + 0.4; // Slipped up 30% faster (previously 0.6 + 0.3)
        this.color = colors[Math.floor(Math.random() * colors.length)];
        this.mass = this.size;
      }

      draw() {
        ctx.save();
        // Light red glow behind the hexagons (matching the neon theme)
        ctx.shadowBlur = 15;
        ctx.shadowColor = "rgba(239, 68, 68, 0.35)"; // Light red glow
        
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const angle = (i * Math.PI) / 3;
          const hx = this.x + this.size * Math.cos(angle);
          const hy = this.y + this.size * Math.sin(angle);
          if (i === 0) ctx.moveTo(hx, hy);
          else ctx.lineTo(hx, hy);
        }
        ctx.closePath();
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.restore(); // Restore state to avoid shadow on lines
      }

      update() {
        // Apply physics
        this.vy += 0.004; // Light gravity (previously 0.003, increased for 30% speedup)
        this.x += this.vx;
        this.y += this.vy;

        // Friction / damping
        this.vx *= 0.98;
        this.vy *= 0.98;

        // Mouse avoidance
        if (mouse.x !== null && mouse.y !== null) {
          const dx = this.x - mouse.x;
          const dy = this.y - mouse.y;
          const dist = Math.hypot(dx, dy);
          if (dist < mouse.radius) {
            const force = (mouse.radius - dist) / mouse.radius;
            const angle = Math.atan2(dy, dx);
            this.vx += Math.cos(angle) * force * 2.8;
            this.vy += Math.sin(angle) * force * 2.8;
          }
        }

        // Bouncing off horizontal walls
        if (this.x - this.size < 0) {
          this.x = this.size;
          this.vx *= -1;
        } else if (this.x + this.size > width) {
          this.x = width - this.size;
          this.vx *= -1;
        }

        // Wrap around top if falling off bottom
        if (this.y - this.size > height) {
          this.y = -this.size - Math.random() * 50;
          this.x = Math.random() * width;
          this.vx = (Math.random() - 0.5) * 1.2;
          this.vy = Math.random() * 0.8 + 0.4;
        }
      }
    }

    // Initialize particles
    for (let i = 0; i < particleCount; i++) {
      particles.push(new Particle());
    }

    // Resolve collisions between particles
    function resolveCollisions() {
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const p1 = particles[i];
          const p2 = particles[j];
          const dx = p2.x - p1.x;
          const dy = p2.y - p1.y;
          const dist = Math.hypot(dx, dy);
          const minDist = p1.size + p2.size + 4;

          if (dist < minDist) {
            const overlap = minDist - dist;
            const nx = dx / dist;
            const ny = dy / dist;

            p1.x -= nx * overlap * 0.5;
            p1.y -= ny * overlap * 0.5;
            p2.x += nx * overlap * 0.5;
            p2.y += ny * overlap * 0.5;

            const kx = p1.vx - p2.vx;
            const ky = p1.vy - p2.vy;
            const p = 2 * (nx * kx + ny * ky) / (p1.mass + p2.mass);

            p1.vx -= p * p2.mass * nx;
            p1.vy -= p * p2.mass * ny;
            p2.vx += p * p1.mass * nx;
            p2.vy += p * p1.mass * ny;
          }
        }
      }
    }

    // Draw neural-like connecting lines
    function drawConnections() {
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const p1 = particles[i];
          const p2 = particles[j];
          const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);

          if (dist < 180) {
            const alpha = (180 - dist) / 180 * 0.35;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(139, 92, 246, ${alpha})`; 
            ctx.lineWidth = 2.5; 
            ctx.stroke();
          }
        }
      }
    }

    // Main animation loop
    function animate() {
      ctx.clearRect(0, 0, width, height);

      particles.forEach((p) => {
        p.update();
        p.draw();
      });

      resolveCollisions();
      drawConnections();

      animationFrameId = requestAnimationFrame(animate);
    }

    // Listeners
    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const handleMouseLeave = () => {
      mouse.x = null;
      mouse.y = null;
    };

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseout", handleMouseLeave);
    window.addEventListener("resize", handleResize);

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseout", handleMouseLeave);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        zIndex: -1,
        pointerEvents: "none",
        background: "radial-gradient(circle at top, #1e1b4b 0%, #0f172a 100%)",
      }}
    />
  );
}
