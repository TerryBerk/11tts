import { exec, ChildProcess, spawn } from "child_process";
import fs from "fs-extra";
import path from "path";
import os from "os";

let currentProcess: ChildProcess | null = null;
let isPaused = false;

export async function playAudioWithControl(audioData: Buffer): Promise<void> {
    const tempDir = os.tmpdir();
    const tempFile = path.join(tempDir, `11tts-${Date.now()}-${Math.random().toString(36).substring(7)}.mp3`);

    await fs.writeFile(tempFile, audioData);

    return new Promise((resolve, reject) => {
        currentProcess = spawn("afplay", [tempFile]);

        currentProcess.on("close", (code) => {
            fs.unlink(tempFile).catch(() => { });
            currentProcess = null;
            isPaused = false;
            if (code === 0) {
                resolve();
            } else {
                reject(new Error(`afplay exited with code ${code}`));
            }
        });

        currentProcess.on("error", (error) => {
            fs.unlink(tempFile).catch(() => { });
            currentProcess = null;
            isPaused = false;
            reject(error);
        });
    });
}

export function pauseAudio(): void {
    if (currentProcess && !isPaused) {
        currentProcess.kill("SIGSTOP");
        isPaused = true;
    }
}

export function resumeAudio(): void {
    if (currentProcess && isPaused) {
        currentProcess.kill("SIGCONT");
        isPaused = false;
    }
}

export function stopAudio(): void {
    if (currentProcess) {
        currentProcess.kill();
        currentProcess = null;
        isPaused = false;
    }
    // Also kill any lingering afplay processes
    exec("killall afplay", () => { });
}

export function isPlaying(): boolean {
    return currentProcess !== null && !isPaused;
}

export function isPausedState(): boolean {
    return isPaused;
}
