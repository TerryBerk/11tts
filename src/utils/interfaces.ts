export interface UsageData {
    limit?: number;
    used?: number;
    remaining?: number;
    nextReset?: string;
    tier?: string;
    unit: "characters" | "tokens" | "usd" | "credits";
    message?: string;
    url?: string;
}

export interface TTSProvider {
    speak(text: string, options: any): Promise<Buffer>;
    getUsage?(options: any): Promise<UsageData>;
}
