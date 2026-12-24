import { useEffect } from 'react';
import { useGameStore } from '../store/useGameStore';
import { soundEngine } from '../utils/soundEngine';

/**
 * Syncs background music track with the player's current zone:
 * - Main Village: Calm fairytale soundtrack
 * - Secret Area: "Merry Christmas" celebration soundtrack
 */
export default function MusicManager() {
  const inSecretArea = useGameStore((s) => s.inSecretArea);
  const soundEnabled = useGameStore((s) => s.soundEnabled);

  useEffect(() => {
    soundEngine.setTrackMode(inSecretArea ? 'secret' : 'village');
  }, [inSecretArea, soundEnabled]);

  return null;
}
