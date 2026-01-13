import { Detail, showToast, Toast, getPreferenceValues, ActionPanel, Action } from "@raycast/api";
import { useState, useEffect } from "react";
import { getProvider } from "./utils/tts-manager";
import { UsageData } from "./utils/interfaces";

interface Preferences {
    ttsProvider: string;
    apiKey?: string;
    openaiApiKey?: string;
    playaiApiKey?: string;
}

export default function Command() {
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState<UsageData | null>(null);
    const [error, setError] = useState<string | null>(null);
    const preferences = getPreferenceValues<Preferences>();

    useEffect(() => {
        async function fetchUsage() {
            try {
                const provider = getProvider(preferences.ttsProvider);
                if (provider.getUsage) {
                    const usageData = await provider.getUsage(preferences);
                    setData(usageData);
                } else {
                    setError("This provider does not support checking balance.");
                }
            } catch (e: any) {
                const errorMessage = e instanceof Error ? e.message : "Failed to fetch usage data";
                setError(`# Error\n\n${errorMessage}`);

                showToast({
                    style: Toast.Style.Failure,
                    title: "Error",
                    message: "Could not fetch account info.",
                });
            } finally {
                setLoading(false);
            }
        }
        fetchUsage();
    }, []);

    if (error) {
        return <Detail markdown={error} />;
    }

    if (loading || !data) {
        return <Detail isLoading={true} />;
    }

    let markdown = "";

    if (data.message) {
        markdown = `# ${preferences.ttsProvider.toUpperCase()} Usage\n\n${data.message}`;
        if (data.url) {
            markdown += `\n\n[Open Dashboard](${data.url})`;
        }
    } else if (data.limit !== undefined && data.used !== undefined) {
        const remaining = data.remaining ?? (data.limit - data.used);
        const percentage = Math.round((data.used / data.limit) * 100);

        // Create a visual progress bar
        const progressBarLength = 20;
        const filledChars = Math.round((percentage / 100) * progressBarLength);
        const emptyChars = progressBarLength - filledChars;
        const progressBar = "█".repeat(filledChars) + "░".repeat(emptyChars);

        markdown = `
# ${preferences.ttsProvider.toUpperCase()} Credits

${progressBar} **${percentage}%**

---

| Metric | Value |
| :--- | :--- |
| **Total Limit** | ${data.limit.toLocaleString()} |
| **Used** | ${data.used.toLocaleString()} |
| **Remaining** | ${remaining.toLocaleString()} |
${data.nextReset ? `| **Next Reset** | ${data.nextReset} |` : ""}
${data.tier ? `| **Tier** | ${data.tier} |` : ""}
`;
    } else {
        markdown = `# ${preferences.ttsProvider.toUpperCase()} Usage\n\nCould not retrieve detailed usage statistics.`;
    }

    return (
        <Detail
            markdown={markdown}
            actions={
                data.url ? (
                    <ActionPanel>
                        <Action.OpenInBrowser url={data.url} title="Open Dashboard" />
                    </ActionPanel>
                ) : undefined
            }
            metadata={
                data.limit !== undefined && data.used !== undefined ? (
                    <Detail.Metadata>
                        {data.tier && <Detail.Metadata.Label title="Tier" text={data.tier} />}
                        <Detail.Metadata.Separator />
                        <Detail.Metadata.Label title="Total Limit" text={data.limit.toLocaleString()} />
                        <Detail.Metadata.Label title="Used" text={data.used.toLocaleString()} />
                        <Detail.Metadata.Label title="Remaining" text={(data.remaining ?? (data.limit - data.used)).toLocaleString()} />
                        <Detail.Metadata.Separator />
                        {data.nextReset && <Detail.Metadata.Label title="Reset Date" text={data.nextReset} />}
                    </Detail.Metadata>
                ) : undefined
            }
        />
    );
}
