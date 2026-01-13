import { Clipboard, showToast, Toast, getPreferenceValues, closeMainWindow } from "@raycast/api";
import { streamTextToSpeech } from "./utils/tts-manager";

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
  await closeMainWindow();

  const preferences = getPreferenceValues<Preferences>();

  let textToSpeak = "";

  try {
    const clipboardText = await Clipboard.readText();
    if (clipboardText) {
      textToSpeak = clipboardText;
    }
  } catch (_error) {
    // Ignore
  }

  if (!textToSpeak) {
    await showToast({
      style: Toast.Style.Failure,
      title: "Clipboard empty",
      message: "No text found in clipboard.",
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
