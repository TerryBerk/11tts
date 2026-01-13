import axios from "axios";
import { TTSProvider } from "../interfaces";

export class PlayAIProvider implements TTSProvider {
    async speak(text: string, options: any): Promise<Buffer> {
        const response = await axios({
            method: "post",
            url: "https://api.play.ht/api/v2/tts/stream",
            data: {
                text: text,
                voice: options.playaiVoice,
                output_format: "mp3",
            },
            headers: {
                "AUTHORIZATION": options.playaiApiKey,
                "X-USER-ID": options.playaiUserId,
                "Content-Type": "application/json",
                "Accept": "audio/mpeg",
            },
            responseType: "arraybuffer",
        });

        return response.data;
    }

    async getUsage(options: any): Promise<any> {
        return {
            unit: "credits",
            message: "Please check your PlayHT dashboard for current credit balance.",
            url: "https://play.ht/studio/settings/billing",
        };
    }
}
