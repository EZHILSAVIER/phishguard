/// <reference types="chrome"/>

// Background Service Worker
// Handles API calls, authentication, and cross-component messaging

console.log("Phishing Detector Background Service Worker Loaded");

chrome.runtime.onInstalled.addListener(() => {
    console.log("Extension Installed");
});

// Listener for messages from content scripts or popup
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message.action === "check_link") {
        handleLinkCheck(message.url).then(sendResponse);
        return true; // Keep channel open for async response
    }
});

async function handleLinkCheck(url: string) {
    // Placeholder: Call Backend API to check URL risk
    console.log(`Checking URL: ${url}`);

    // TODO: Replace with actual API call to http://localhost:8000/api/check
    // Mock response for now
    const isPhishing = url.includes("malicious") || url.includes("click-here");

    return {
        safe: !isPhishing,
        riskScore: isPhishing ? 85 : 10,
        type: isPhishing ? "Phishing" : "Benign",
        reason: isPhishing ? "Suspicious domain pattern" : "Safe domain"
    };
}
