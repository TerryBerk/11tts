import axios from "axios";
import { TTSProvider } from "../interfaces";

export class LocalProvider implements TTSProvider {
    async speak(text: string, options: any): Promise<Buffer> {
        const response = await axios({
            method: "post",
            url: options.localUrl || "http://localhost:8000/tts",
            data: {
                text: text,
            },
            headers: {
                "Content-Type": "application/json",
            },
            responseType: "arraybuffer",
        });

        return response.data;
    }

    async getUsage(options: any): Promise<any> {
        return {
            unit: "characters",
            message: "Local provider has unlimited usage.",
        };
    }
}
