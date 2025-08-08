import React from 'react';
import { GameStatus } from '../types';

interface UIProps {
  speed: number;
  lap: number;
  time: number;
  status: GameStatus;
  message: string;
}

const UI: React.FC<UIProps> = ({ speed, lap, time, status, message }) => {

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const ms = Math.floor((seconds * 100) % 100);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
  };

  return (
    <div className="absolute top-0 left-0 w-full h-full p-8 text-white font-mono pointer-events-none flex flex-col justify-between">
      
      {/* Top Left: Lap and Time */}
      <div className="flex flex-col items-start bg-black bg-opacity-40 p-4 rounded-lg backdrop-blur-sm w-64">
        <div className="text-2xl">
          <span className="text-gray-400">Lap:</span> {lap} / 3
        </div>
        <div className="text-4xl font-bold mt-2">
          {formatTime(time)}
        </div>
      </div>

      {/* Center Message */}
      {status !== 'playing' && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
            <div className="bg-black bg-opacity-60 p-8 rounded-xl backdrop-blur-md shadow-lg">
                <h2 className="text-5xl font-bold mb-4">{status === 'gameover' ? 'Game Over' : '3D Motorbike'}</h2>
                <p className="text-2xl">{message}</p>
            </div>
        </div>
      )}

      {/* Bottom Right: Speedometer */}
      <div className="self-end flex items-baseline bg-black bg-opacity-40 p-4 rounded-lg backdrop-blur-sm">
        <span className="text-7xl font-bold">{speed.toString().padStart(3, '0')}</span>
        <span className="text-2xl ml-2">km/h</span>
      </div>

       {/* Bottom Center: Controls */}
      <div className="self-center text-center bg-black bg-opacity-40 py-2 px-4 rounded-lg backdrop-blur-sm">
        <p>Controls: [Arrow Keys] or [WASD] to drive, [R] to Reset</p>
      </div>
    </div>
  );
};

export default UI;