import { exec } from "child_process";
import fs from "fs-extra";
import path from "path";
import os from "os";
import { promisify } from "util";

const execAsync = promisify(exec);

let isPlaying = false;
const audioQueue: string[] = [];

export async function playAudio(audioData: Buffer, fileExtension: string = "mp3"): Promise<void> {
  const tempDir = os.tmpdir();
  const tempFile = path.join(tempDir, `11tts-${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExtension}`);

  await fs.writeFile(tempFile, audioData);

  audioQueue.push(tempFile);
  processQueue();
}

async function processQueue() {
  if (isPlaying || audioQueue.length === 0) {
    return;
  }

  isPlaying = true;
  const fileToPlay = audioQueue.shift();

  if (fileToPlay) {
    try {
      await execAsync(`afplay "${fileToPlay}"`);
    } catch (error) {
      console.error("Error playing audio:", error);
    } finally {
      // Clean up file
      fs.unlink(fileToPlay).catch(() => { });
      isPlaying = false;
      processQueue();
    }
  }
}

export function stopPlayback() {
  // This is a bit tricky with exec/afplay as we don't have the process handle easily accessible in this simple queue.
  // For now, we can clear the queue. To stop currently playing audio, we might need to kill afplay processes.
  // But let's start with clearing the queue.
  audioQueue.length = 0;
  exec("killall afplay", () => { }); // Brute force stop
  isPlaying = false;
}
