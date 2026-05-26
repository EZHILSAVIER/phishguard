/// <reference types="chrome"/>

// Content Script to intercept clicks and warn users
console.log("Phishing Detector Content Script Active");

document.addEventListener("click", (event) => {
    const target = event.target as HTMLElement;
    const anchor = target.closest("a");

    if (anchor && anchor.href) {
        // Intercept click
        const url = anchor.href;
        console.log("Intercepted click on:", url);

        // Send to background for check (in a real app, we might check a local cache first)
        chrome.runtime.sendMessage({ action: "check_link", url: url }, (response) => {
            if (response && !response.safe) {
                event.preventDefault();
                event.stopPropagation();
                showWarningOverlay(url, response);
            }
        });

        // For demo purposes, we can prevent default immediately if we suspect it, 
        // but here we are doing async check. 
        // In a real strictly preventive system, we might need `event.preventDefault()` first 
        // and then programmatically click if safe.
        // For this POC, we'll assume fast response or implement "prevent first" logic for external links.
    }
}, true); // Capture phase

function showWarningOverlay(url: string, data: any) {
    // Create a modal to warn the user
    const overlay = document.createElement("div");
    overlay.id = "phishing-detector-overlay";
    overlay.style.cssText = `
    position: fixed; top: 0; left: 0; width: 100%; height: 100%;
    background: rgba(0,0,0,0.9); z-index: 999999;
    display: flex; flex-direction: column; justify-content: center; align-items: center;
    color: white; font-family: sans-serif;
  `;

    overlay.innerHTML = `
    <div style="background: #2a2a2a; padding: 30px; border-radius: 12px; border: 2px solid #ff4444; max-width: 500px; text-align: center;">
      <h1 style="color: #ff4444; margin: 0 0 20px;">⚠️ Phishing Detected</h1>
      <p style="font-size: 18px;">This link has been flagged as <strong>${data.type}</strong>.</p>
      <div style="background: #333; padding: 15px; border-radius: 8px; margin: 20px 0; text-align: left;">
        <p><strong>URL:</strong> ${url}</p>
        <p><strong>Reason:</strong> ${data.reason}</p>
        <p><strong>Risk Score:</strong> ${data.riskScore}/100</p>
      </div>
      <p>Do not proceed unless you are absolutely sure.</p>
      <div style="margin-top: 25px;">
        <button id="pd-go-back" style="padding: 10px 20px; background: #ff4444; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 16px; margin-right: 15px;">Go Back (Safe)</button>
        <button id="pd-proceed" style="padding: 10px 20px; background: transparent; color: #888; border: 1px solid #888; border-radius: 6px; cursor: pointer; font-size: 14px;">I Understand the Risks</button>
      </div>
    </div>
  `;

    document.body.appendChild(overlay);

    document.getElementById("pd-go-back")?.addEventListener("click", () => {
        overlay.remove();
    });

    document.getElementById("pd-proceed")?.addEventListener("click", () => {
        overlay.remove();
        window.location.href = url; // Proceed
    });
}
