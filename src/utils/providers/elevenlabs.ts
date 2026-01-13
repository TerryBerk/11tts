import axios from "axios";
import { TTSProvider } from "../interfaces";

export class ElevenLabsProvider implements TTSProvider {
    async speak(text: string, options: any): Promise<Buffer> {
        const response = await axios({
            method: "post",
            url: `https://api.elevenlabs.io/v1/text-to-speech/${options.voiceId}/stream`,
            data: {
                text: text,
                model_id: options.modelId,
                voice_settings: {
                    stability: options.stability,
                    similarity_boost: options.similarityBoost,
                },
            },
            headers: {
                "xi-api-key": options.apiKey,
                "Content-Type": "application/json",
            },
            responseType: "arraybuffer",
        });

        return response.data;
    }

    async getUsage(options: any): Promise<any> {
        const response = await axios.get("https://api.elevenlabs.io/v1/user/subscription", {
            headers: {
                "xi-api-key": options.apiKey,
            },
        });

        const data = response.data;
        return {
            limit: data.character_limit,
            used: data.character_count,
            remaining: data.character_limit - data.character_count,
            nextReset: new Date(data.next_character_count_reset_unix * 1000).toLocaleDateString(),
            tier: data.tier,
            unit: "characters",
        };
    }
}
