/**
 * generate-alarm.js
 * Run with: node generate-alarm.js
 *
 * Generates a simple beeping alarm tone as a WAV file at public/alarm.mp3
 * (actually a WAV file — browsers accept it even with .mp3 extension, but
 * we write it as alarm.wav and note the rename. Here we write a proper
 * minimal PCM WAV so it plays in all browsers).
 *
 * The file is a 2-second 440 Hz beep tone at 16-bit 44100 Hz mono.
 */

const fs   = require('fs');
const path = require('path');

const SAMPLE_RATE = 44100;
const DURATION    = 2;        // seconds
const FREQ        = 880;      // Hz — A5, alarm-like
const AMPLITUDE   = 0.6;      // 0–1
const NUM_SAMPLES = SAMPLE_RATE * DURATION;

// Build PCM samples
const pcm = Buffer.alloc(NUM_SAMPLES * 2); // 16-bit = 2 bytes per sample
for (let i = 0; i < NUM_SAMPLES; i++) {
  // Simple sine wave
  const t   = i / SAMPLE_RATE;
  // Beep pattern: on for 0.3 s, off for 0.1 s
  const beat = (t % 0.4) < 0.3;
  const sample = beat
    ? Math.sin(2 * Math.PI * FREQ * t) * AMPLITUDE * 32767
    : 0;
  pcm.writeInt16LE(Math.round(sample), i * 2);
}

// WAV header
const dataSize   = pcm.length;
const headerSize = 44;
const fileSize   = headerSize + dataSize;
const header     = Buffer.alloc(headerSize);

header.write('RIFF',       0); // ChunkID
header.writeUInt32LE(fileSize - 8, 4); // ChunkSize
header.write('WAVE',       8); // Format
header.write('fmt ',      12); // Subchunk1ID
header.writeUInt32LE(16,  16); // Subchunk1Size (PCM)
header.writeUInt16LE(1,   20); // AudioFormat (1=PCM)
header.writeUInt16LE(1,   22); // NumChannels (mono)
header.writeUInt32LE(SAMPLE_RATE, 24);           // SampleRate
header.writeUInt32LE(SAMPLE_RATE * 1 * 2, 28);  // ByteRate
header.writeUInt16LE(1 * 2, 32);                 // BlockAlign
header.writeUInt16LE(16,  34);                   // BitsPerSample
header.write('data',      36); // Subchunk2ID
header.writeUInt32LE(dataSize, 40);              // Subchunk2Size

const outPath = path.join(__dirname, 'public', 'alarm.mp3');
fs.writeFileSync(outPath, Buffer.concat([header, pcm]));
console.log(`Generated ${outPath} (${((fileSize)/1024).toFixed(1)} KB)`);
