export interface BeatMap {
  bpm: number;
  beatMs: number;
  offsetMs: number;
  durationMs: number;
  /** Beat timestamps (ms) across the track. */
  beats: number[];
  /** Strong half-beat accent timestamps (ms) where energy spikes. */
  halfBeats: number[];
}

/**
 * Pure PCM beat & tempo analyzer (10ms RMS onset flux + autocorrelation + comb refinement).
 * Optionally starts analysis at `startMs` so tracks starting mid-song lock cleanly to that section's beat/BPM.
 */
export function analyzeRhythmEnvelope(
  samples: Float32Array,
  sampleRate: number,
  startMs = 0
): BeatMap {
  const hop = Math.max(1, Math.floor(sampleRate * 0.01)); // 10ms frames
  const totalTrackMs = Math.round((samples.length / Math.max(1, sampleRate)) * 1000);
  const clampedStartMs = Math.max(0, Math.min(totalTrackMs, startMs));
  const startSample = Math.min(
    samples.length,
    Math.floor((clampedStartMs / 1000) * sampleRate)
  );
  const slice = startSample > 0 ? samples.subarray(startSample) : samples;
  const maxSamples = Math.min(slice.length, sampleRate * 45);
  const numFrames = Math.floor(maxSamples / hop);
  const totalMs = Math.max(0, totalTrackMs - clampedStartMs);

  if (numFrames < 50) {
    return {
      bpm: 120,
      beatMs: 500,
      offsetMs: 0,
      durationMs: totalMs,
      beats: [],
      halfBeats: [],
    };
  }

  const env = new Float32Array(numFrames);
  for (let f = 0; f < numFrames; f++) {
    let sum = 0;
    const base = f * hop;
    for (let i = 0; i < hop; i++) {
      const v = slice[base + i];
      sum += v * v;
    }
    env[f] = Math.sqrt(sum / hop);
  }

  const flux = new Float32Array(numFrames);
  for (let f = 1; f < numFrames; f++) {
    flux[f] = Math.max(0, env[f] - env[f - 1]);
  }

  // Coarse integer-lag autocorrelation candidates
  const candidates: { bpm: number; score: number }[] = [];
  for (let bpm = 88; bpm <= 168; bpm += 1) {
    const lag = Math.round((60 / bpm) * 100);
    if (lag <= 0 || lag >= numFrames) continue;
    let ac = 0;
    for (let f = lag; f < numFrames; f++) {
      ac += flux[f] * flux[f - lag];
    }
    const weight = bpm >= 105 && bpm <= 145 ? 1.06 : 1.0;
    candidates.push({ bpm, score: ac * weight });
  }
  candidates.sort((a, b) => b.score - a.score);

  // Fine sub-frame comb refinement around top 4 tempo peaks so beatMs has zero cumulative drift
  const analyzedMs = numFrames * 10;
  const evalEndMs = Math.min(analyzedMs, 25000);
  let bestBpm = candidates[0]?.bpm ?? 120;
  let bestOff = 0;
  let bestCombScore = -1;

  const testedBpm = new Set<number>();
  for (const cand of candidates.slice(0, 4)) {
    for (
      let bpm = Math.max(88, cand.bpm - 2.5);
      bpm <= Math.min(168, cand.bpm + 2.5);
      bpm += 0.5
    ) {
      if (testedBpm.has(bpm)) continue;
      testedBpm.add(bpm);
      const beatMs = 60000 / bpm;
      const weight = bpm >= 105 && bpm <= 145 ? 1.06 : 1.0;
      for (let off = 0; off < beatMs; off += 10) {
        let score = 0;
        let count = 0;
        for (let t = off; t < evalEndMs; t += beatMs) {
          const idx = Math.round(t / 10);
          if (idx >= 0 && idx < numFrames) {
            score += flux[idx] + env[idx] * 0.25;
            count++;
          }
        }
        const norm = count > 0 ? (score / Math.sqrt(count)) * weight : 0;
        if (norm > bestCombScore) {
          bestCombScore = norm;
          bestBpm = bpm;
          bestOff = off;
        }
      }
    }
  }

  const beatMs = 60000 / bestBpm;

  // Average envelope for detecting chorus / high-energy half-beats
  let avgEnv = 0;
  for (let f = 0; f < numFrames; f++) avgEnv += env[f];
  avgEnv /= Math.max(1, numFrames);

  const beats: number[] = [];
  const halfBeats: number[] = [];

  for (let t = bestOff; t < totalMs; t += beatMs) {
    const rounded = Math.round(t);
    beats.push(rounded);

    const halfT = rounded + Math.round(beatMs * 0.5);
    if (halfT < totalMs) {
      const fIdx = Math.min(numFrames - 1, Math.round((halfT % analyzedMs) / 10));
      if (env[fIdx] > avgEnv * 0.95 && flux[fIdx] > 0) {
        halfBeats.push(halfT);
      }
    }
  }

  return {
    bpm: bestBpm,
    beatMs,
    offsetMs: bestOff,
    durationMs: totalMs,
    beats,
    halfBeats,
  };
}
