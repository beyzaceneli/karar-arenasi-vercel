
import confetti from 'canvas-confetti';

const colors = [
  '#7c3aed',
  '#ffd166',
  '#ff85a1',
  '#a7f3d0',
];

export function celebrateWinner() {
  void confetti({
    particleCount: 100,
    spread: 100,
    startVelocity: 35,
    origin: { y: 0.6 },
    colors,
    disableForReducedMotion: true,
  });

  void confetti({
    particleCount: 50,
    angle: 60,
    spread: 70,
    origin: { x: 0, y: 0.7 },
    colors,
    disableForReducedMotion: true,
  });

  void confetti({
    particleCount: 50,
    angle: 120,
    spread: 70,
    origin: { x: 1, y: 0.7 },
    colors,
    disableForReducedMotion: true,
  });
}
