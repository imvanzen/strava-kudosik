import { play, setVolume } from 'cuelume';
import type { SoundName } from 'cuelume';

const DEFAULT_VOLUME = 0.5;

let enabled = true;

const setSoundsEnabled = (value: boolean): void => {
  enabled = value;
};

const isSoundsEnabled = (): boolean => enabled;

const setSoundsVolume = (volume: number): void => {
  setVolume(volume);
};

const playSound = (name: SoundName, volume?: number): void => {
  if (!enabled) return;
  play(name, volume !== undefined ? { volume } : undefined);
};

const sounds = {
  kudosStart: () => playSound('loading'),
  kudosClick: () => playSound('pulse'),
  kudosDone: () => playSound('success'),
  kudosStop: () => playSound('droplet'),
  toggleOn: () => playSound('toggle'),
  toggleOff: () => playSound('toggle'),
  buttonClick: () => playSound('press'),
  buttonRelease: () => playSound('release'),
  error: () => playSound('error'),
} as const;

setVolume(DEFAULT_VOLUME);

export type { SoundName };
export { DEFAULT_VOLUME, setSoundsEnabled, isSoundsEnabled, setSoundsVolume, playSound, sounds };
