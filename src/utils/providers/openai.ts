import axios from "axios";
import { TTSProvider } from "../interfaces";

export class OpenAIProvider implements TTSProvider {
    async speak(text: string, options: any): Promise<Buffer> {
        const response = await axios({
            method: "post",
            url: "https://api.openai.com/v1/audio/speech",
            data: {
                model: options.openaiModel || "tts-1",
                input: text,
                voice: options.openaiVoice || "alloy",
            },
            headers: {
                "Authorization": `Bearer ${options.openaiApiKey}`,
                "Content-Type": "application/json",
            },
            responseType: "arraybuffer",
        });

        return response.data;
    }

    async getUsage(options: any): Promise<any> {
        return {
            unit: "usd",
            message: "OpenAI does not provide a public API for current credit balance. Please check your usage dashboard.",
            url: "https://platform.openai.com/usage",
        };
    }
}
