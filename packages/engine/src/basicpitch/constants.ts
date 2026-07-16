// Values are from Spotify Basic Pitch's Apache-2.0 licensed constants.py.
export const BASIC_PITCH_SAMPLE_RATE = 22_050;
export const FFT_HOP = 256;
export const ANNOTATIONS_FPS = Math.floor(BASIC_PITCH_SAMPLE_RATE / FFT_HOP);
export const AUDIO_WINDOW_SECONDS = 2;
export const AUDIO_WINDOW_SAMPLES =
  BASIC_PITCH_SAMPLE_RATE * AUDIO_WINDOW_SECONDS - FFT_HOP;
export const OVERLAPPING_OUTPUT_FRAMES = 30;
export const OVERLAP_SAMPLES = OVERLAPPING_OUTPUT_FRAMES * FFT_HOP;
export const INPUT_HOP_SAMPLES = AUDIO_WINDOW_SAMPLES - OVERLAP_SAMPLES;
export const NOTE_BINS = 88;
export const CONTOUR_BINS = 264;
