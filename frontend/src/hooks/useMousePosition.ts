import { useState, useEffect } from 'react';

export interface MousePosition {
  x: number; // raw X
  y: number; // raw Y
  normX: number; // -1 to 1
  normY: number; // -1 to 1
}

export function useMousePosition(): MousePosition {
  const [mousePosition, setMousePosition] = useState<MousePosition>({
    x: 0,
    y: 0,
    normX: 0,
    normY: 0,
  });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const windowWidth = window.innerWidth;
      const windowHeight = window.innerHeight;

      // Normalized coordinates (-1 to 1)
      const normX = (e.clientX / windowWidth) * 2 - 1;
      const normY = (e.clientY / windowHeight) * 2 - 1;

      setMousePosition({
        x: e.clientX,
        y: e.clientY,
        normX,
        normY,
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return mousePosition;
}
