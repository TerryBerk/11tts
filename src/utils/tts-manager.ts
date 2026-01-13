import { chunkText } from "./text-processing";
import { playAudio, stopPlayback } from "./audio";
import { showToast, Toast } from "@raycast/api";
import { TTSProvider } from "./interfaces";
import { ElevenLabsProvider } from "./providers/elevenlabs";
import { OpenAIProvider } from "./providers/openai";
import { PlayAIProvider } from "./providers/playai";
import { LocalProvider } from "./providers/local";

export function getProvider(providerName: string): TTSProvider {
    switch (providerName) {
        case "elevenlabs":
            return new ElevenLabsProvider();
        case "openai":
            return new OpenAIProvider();
        case "playai":
            return new PlayAIProvider();
        case "local":
            return new LocalProvider();
        default:
            throw new Error(`Unknown provider: ${providerName}`);
    }
}

export async function streamTextToSpeech(text: string, options: any) {
    // Stop any previous playback
    stopPlayback();

    const chunks = chunkText(text);

    if (chunks.length === 0) return;

    await showToast({
        style: Toast.Style.Animated,
        title: "Generating Audio...",
        message: `Processing ${chunks.length} chunk(s) with ${options.ttsProvider}`,
    });

    const provider = getProvider(options.ttsProvider);

    // Fetch chunks in parallel (with a concurrency limit)
    const maxConcurrent = 3;
    let activeRequests = 0;
    let completedChunks = 0;
    let hasError = false;

    // Queue to store fetched audio buffers in order
    const audioBuffers: (Buffer | null)[] = new Array(chunks.length).fill(null);

    // Start fetching chunks
    const fetchPromises = chunks.map(async (chunk, index) => {
        // Wait if we've hit the concurrency limit
        while (activeRequests >= maxConcurrent) {
            await new Promise((resolve) => setTimeout(resolve, 100));
        }

        if (hasError) return;

        activeRequests++;

        try {
            const buffer = await provider.speak(chunk, options);
            audioBuffers[index] = buffer;

            // Update progress
            completedChunks++;
            if (completedChunks === 1) {
                await showToast({
                    style: Toast.Style.Success,
                    title: "Playing Audio",
                    message: "Playback started...",
                });
            }
        } catch (error) {
            console.error(`Error processing chunk ${index + 1}:`, error);
            hasError = true;
            await showToast({
                style: Toast.Style.Failure,
                title: "Error",
                message: `Failed to generate chunk ${index + 1}.`,
            });
        } finally {
            activeRequests--;
        }
    });

    // Start playback as soon as chunks are ready
    (async () => {
        for (let i = 0; i < chunks.length; i++) {
            // Wait for this chunk to be ready
            while (!audioBuffers[i] && !hasError) {
                await new Promise((resolve) => setTimeout(resolve, 100));
            }

            if (hasError) break;

            const buffer = audioBuffers[i];
            if (buffer) {
                const extension = options.ttsProvider === "local" ? "wav" : "mp3";
                await playAudio(buffer, extension);
            }
        }
    })();

    // Wait for all fetches to complete
    await Promise.all(fetchPromises);
}
