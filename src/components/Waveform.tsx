import React from 'react';

interface WaveformProps {
  audioLevel: number;
  isRecording: boolean;
  isPaused: boolean;
}

export const Waveform: React.FC<WaveformProps> = ({ audioLevel, isRecording, isPaused }) => {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const animationRef = React.useRef<number>();

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = () => {
      const width = canvas.width;
      const height = canvas.height;

      ctx.fillStyle = '#1a1a2e';
      ctx.fillRect(0, 0, width, height);

      if (isRecording && !isPaused) {
        const bars = 32;
        const barWidth = width / bars;
        const gap = 2;

        for (let i = 0; i < bars; i++) {
          const randomFactor = 0.3 + Math.random() * 0.7;
          const barHeight = audioLevel * height * 0.8 * randomFactor;
          const x = i * barWidth + gap / 2;
          const y = (height - barHeight) / 2;

          const gradient = ctx.createLinearGradient(x, y, x, y + barHeight);
          gradient.addColorStop(0, '#e63946');
          gradient.addColorStop(0.5, '#f4a261');
          gradient.addColorStop(1, '#e63946');

          ctx.fillStyle = gradient;
          ctx.fillRect(x, y, barWidth - gap, barHeight);
        }
      } else if (isPaused) {
        const bars = 32;
        const barWidth = width / bars;
        const gap = 2;

        for (let i = 0; i < bars; i++) {
          const barHeight = 10;
          const x = i * barWidth + gap / 2;
          const y = (height - barHeight) / 2;

          ctx.fillStyle = '#f4a261';
          ctx.fillRect(x, y, barWidth - gap, barHeight);
        }
      }

      animationRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [audioLevel, isRecording, isPaused]);

  return (
    <div className="w-full h-32 rounded-xl overflow-hidden shadow-inner bg-[#1a1a2e]">
      <canvas
        ref={canvasRef}
        width={400}
        height={128}
        className="w-full h-full"
      />
    </div>
  );
};
