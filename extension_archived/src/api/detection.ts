
export interface AnalysisResult {
    risk_score: number;
    verdict: string;
    reasons: string[];
    attack_type: string | null;
}

export const DetectionService = {
    async analyze(emailData: any): Promise<AnalysisResult> {
        const response = await fetch('http://localhost:8000/api/v1/detect', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                id: emailData.id,
                subject: emailData.subject,
                body: emailData.snippet, // Using snippet as body for now
                sender: emailData.sender,
                urls: [] // Todo: Extract URLs from body
            })
        });

        if (!response.ok) {
            throw new Error(`Analysis failed: ${response.statusText}`);
        }

        return await response.json();
    }
};
