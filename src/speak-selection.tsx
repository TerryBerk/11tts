import { getSelectedText, showHUD, Clipboard, showToast, Toast, getPreferenceValues, closeMainWindow } from "@raycast/api";
import { streamTextToSpeech } from "./utils/tts-manager";
import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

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

export default async function Command() {
  const preferences = getPreferenceValues<Preferences>();

  let textToSpeak = "";

  try {
    console.log("Attempting to get selected text...");
    textToSpeak = await getSelectedText();
    console.log(`Selected text result: "${textToSpeak.substring(0, 50)}..." (Length: ${textToSpeak.length})`);
  } catch (error) {
    console.error("Error getting selected text:", error);

    // Fallback: Try to copy selected text using Cmd+C
    try {
      console.log("Falling back to Cmd+C...");
      await closeMainWindow(); // Ensure Raycast is closed so Cmd+C hits the app
      await execAsync(`osascript -e 'tell application "System Events" to key code 8 using {command down}'`);
      await new Promise((resolve) => setTimeout(resolve, 200)); // Wait for copy

      const clipboardText = await Clipboard.readText();
      if (clipboardText) {
        textToSpeak = clipboardText;
        // We don't show a toast here because we successfully "got" the text via copy
      }
    } catch (fallbackError: unknown) {
      console.error("Fallback failed:", fallbackError);

      // Graceful degradation: Wait for user to copy manually
      let initialClipboard = "";
      try {
        initialClipboard = await Clipboard.readText() || "";
      } catch { }

      await showToast({
        style: Toast.Style.Animated,
        title: "Auto-copy blocked | Please press Cmd+C to copy text manually",
        message: "Please press Cmd+C to copy text manually...",
      });

      // Poll for clipboard changes (wait up to 10 seconds)
      for (let i = 0; i < 20; i++) {
        await new Promise((resolve) => setTimeout(resolve, 500));
        try {
          const current = await Clipboard.readText() || "";
          if (current !== initialClipboard && current.trim().length > 0) {
            textToSpeak = current;
            await showToast({
              style: Toast.Style.Success,
              title: "Text detected",
              message: "Starting playback...",
            });
            break;
          }
        } catch { }
      }

      if (!textToSpeak) {
        await showToast({
          style: Toast.Style.Failure,
          title: "Timeout",
          message: "No new text detected. Please try again.",
        });
        return;
      }
    }
  }

  if (!textToSpeak) {
    await showToast({
      style: Toast.Style.Failure,
      title: "No text found",
      message: "Please select text or copy text to clipboard.",
    });
    return;
  }

  // Validate configuration based on provider
  if (preferences.ttsProvider === "elevenlabs") {
    const voiceId = preferences.voiceId === "custom" ? preferences.customVoiceId : preferences.voiceId;
    if (!preferences.apiKey || !voiceId) {
      await showToast({
        style: Toast.Style.Failure,
        title: "Configuration Error",
        message: "Missing ElevenLabs API Key or Voice ID.",
      });
      return;
    }
    // Patch the voiceId into preferences for the provider to use easily
    (preferences as any).voiceId = voiceId;
  } else if (preferences.ttsProvider === "openai") {
    if (!preferences.openaiApiKey) {
      await showToast({
        style: Toast.Style.Failure,
        title: "Configuration Error",
        message: "Missing OpenAI API Key.",
      });
      return;
    }
  } else if (preferences.ttsProvider === "playai") {
    if (!preferences.playaiApiKey || !preferences.playaiUserId || !preferences.playaiVoice) {
      await showToast({
        style: Toast.Style.Failure,
        title: "Configuration Error",
        message: "Missing PlayAI credentials.",
      });
      return;
    }
  }

  const stability = parseFloat(preferences.stability || "0.5");
  const similarityBoost = parseFloat(preferences.similarityBoost || "0.75");

  await streamTextToSpeech(textToSpeak, {
    ...preferences,
    stability,
    similarityBoost,
  });
}
