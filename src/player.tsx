import { List, ActionPanel, Action, getPreferenceValues, showToast, Toast, Icon, Clipboard, getSelectedText } from "@raycast/api";
import { useEffect, useState } from "react";
import { chunkText } from "./utils/text-processing";
import { playAudioWithControl, pauseAudio, resumeAudio, stopAudio, isPlaying, isPausedState } from "./utils/audio-controllable";
import { getProvider } from "./utils/tts-manager";

interface Preferences {
    ttsProvider: string;
    apiKey?: string;
    voiceId?: string;
    customVoiceId?: string;
    modelId?: string;
    stability?: string;
    similarityBoost?: string;
    openaiApiKey?: string;
    openaiVoice?: string;
    openaiModel?: string;
    playaiApiKey?: string;
    playaiUserId?: string;
    playaiVoice?: string;
    localUrl?: string;
}

interface PlayerState {
    text: string;
    chunks: string[];
    currentIndex: number;
    isPlaying: boolean;
    isPaused: boolean;
    isLoading: boolean;
}

export default function Command() {
    const preferences = getPreferenceValues<Preferences>();
    const [state, setState] = useState<PlayerState>({
        text: "",
        chunks: [],
        currentIndex: 0,
        isPlaying: false,
        isPaused: false,
        isLoading: true,
    });

    useEffect(() => {
        loadText();
    }, []);

    useEffect(() => {
        return () => {
            // Cleanup: stop audio when component unmounts
            stopAudio();
        };
    }, []);

    async function loadText() {
        try {
            let text = "";

            // Try to get selected text first
            try {
                text = await getSelectedText();
            } catch {
                // If no selection, try clipboard
                const clipboardText = await Clipboard.readText();
                if (clipboardText) {
                    text = clipboardText;
                }
            }

            if (!text) {
                await showToast({
                    style: Toast.Style.Failure,
                    title: "No text found",
                    message: "Please select text or copy text to clipboard.",
                });
                setState((s) => ({ ...s, isLoading: false }));
                return;
            }

            const chunks = chunkText(text);
            setState({
                text,
                chunks,
                currentIndex: 0,
                isPlaying: false,
                isPaused: false,
                isLoading: false,
            });

            await showToast({
                style: Toast.Style.Success,
                title: "Text loaded",
                message: `${chunks.length} chunks ready. Press ⏎ to play.`,
            });
        } catch (error) {
            console.error("Error loading text:", error);
            await showToast({
                style: Toast.Style.Failure,
                title: "Error",
                message: "Failed to load text.",
            });
            setState((s) => ({ ...s, isLoading: false }));
        }
    }

    async function playChunk(index: number) {
        if (index < 0 || index >= state.chunks.length) return;

        stopAudio(); // Stop current playback
        setState((s) => ({ ...s, currentIndex: index, isPlaying: true, isPaused: false }));

        try {
            // Prepare options based on provider
            const options: any = { ...preferences };

            if (preferences.ttsProvider === "elevenlabs") {
                const voiceId = preferences.voiceId === "custom" ? preferences.customVoiceId : preferences.voiceId;
                if (!preferences.apiKey || !voiceId) {
                    throw new Error("Missing ElevenLabs configuration");
                }
                options.voiceId = voiceId;
            }

            const stability = parseFloat(preferences.stability || "0.5");
            const similarityBoost = parseFloat(preferences.similarityBoost || "0.75");
            options.stability = stability;
            options.similarityBoost = similarityBoost;

            const provider = getProvider(preferences.ttsProvider);
            const audioBuffer = await provider.speak(state.chunks[index], options);

            await playAudioWithControl(audioBuffer);

            // When finished, auto-play next or stop
            if (state.isPlaying) {
                if (index < state.chunks.length - 1) {
                    playChunk(index + 1);
                } else {
                    setState((s) => ({ ...s, isPlaying: false, isPaused: false }));
                    await showToast({
                        style: Toast.Style.Success,
                        title: "Playback complete",
                    });
                }
            }
        } catch (error) {
            console.error("Error playing chunk:", error);
            await showToast({
                style: Toast.Style.Failure,
                title: "Playback error",
                message: error instanceof Error ? error.message : "Failed to play audio chunk.",
            });
            setState((s) => ({ ...s, isPlaying: false, isPaused: false }));
        }
    }

    function togglePlayPause() {
        if (state.isPlaying && !state.isPaused) {
            // Pause
            pauseAudio();
            setState((s) => ({ ...s, isPaused: true }));
        } else if (state.isPaused) {
            // Resume
            resumeAudio();
            setState((s) => ({ ...s, isPaused: false }));
        } else {
            // Start playing
            playChunk(state.currentIndex);
        }
    }

    function playNext() {
        if (state.currentIndex < state.chunks.length - 1) {
            playChunk(state.currentIndex + 1);
        }
    }

    function playPrevious() {
        if (state.currentIndex > 0) {
            playChunk(state.currentIndex - 1);
        }
    }

    function handleStop() {
        stopAudio();
        setState((s) => ({ ...s, isPlaying: false, isPaused: false }));
    }

    if (state.isLoading) {
        return <List isLoading={true} />;
    }

    if (!state.text || state.chunks.length === 0) {
        return (
            <List>
                <List.EmptyView
                    icon={Icon.SpeakerOff}
                    title="No Text Available"
                    description="Please select text or copy to clipboard, then run this command again."
                    actions={
                        <ActionPanel>
                            <Action
                                title="Reload Text"
                                icon={Icon.ArrowClockwise}
                                onAction={() => {
                                    setState((s) => ({ ...s, isLoading: true }));
                                    loadText();
                                }}
                            />
                        </ActionPanel>
                    }
                />
            </List>
        );
    }

    const statusIcon = state.isPlaying ? (state.isPaused ? Icon.Pause : Icon.SpeakerOn) : Icon.SpeakerOff;
    const statusText = state.isPlaying ? (state.isPaused ? "Paused" : "Playing") : "Stopped";

    return (
        <List
            navigationTitle={`${statusText} | Chunk ${state.currentIndex + 1}/${state.chunks.length}`}
            searchBarPlaceholder="Search through text chunks..."
        >
            {state.chunks.map((chunk, index) => {
                const isActive = index === state.currentIndex;
                const icon = isActive ? statusIcon : Icon.Circle;

                return (
                    <List.Item
                        key={index}
                        title={`${index + 1}. ${chunk.substring(0, 100)}${chunk.length > 100 ? "..." : ""}`}
                        subtitle={isActive && state.isPlaying ? `▶ ${statusText}` : ""}
                        icon={icon}
                        accessories={[
                            { text: isActive ? "← Current" : "" },
                        ]}
                        actions={
                            <ActionPanel>
                                <Action
                                    title={state.isPlaying && !state.isPaused ? "Pause" : state.isPaused ? "Resume" : "Play"}
                                    onAction={togglePlayPause}
                                    icon={Icon.Play}
                                    shortcut={{ modifiers: [], key: "space" }}
                                />
                                <Action
                                    title="Play This Chunk"
                                    onAction={() => playChunk(index)}
                                    icon={Icon.Play}
                                />
                                <Action
                                    title="Stop"
                                    onAction={handleStop}
                                    icon={Icon.Stop}
                                    shortcut={{ modifiers: ["cmd"], key: "." }}
                                />
                                <Action
                                    title="Next Chunk"
                                    onAction={playNext}
                                    icon={Icon.ArrowRight}
                                    shortcut={{ modifiers: [], key: "arrowDown" }}
                                />
                                <Action
                                    title="Previous Chunk"
                                    onAction={playPrevious}
                                    icon={Icon.ArrowLeft}
                                    shortcut={{ modifiers: [], key: "arrowUp" }}
                                />
                            </ActionPanel>
                        }
                    />
                );
            })}
        </List>
    );
}
