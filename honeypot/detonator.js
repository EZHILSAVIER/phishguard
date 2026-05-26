const puppeteer = require('puppeteer');

// usage: node detonator.js <url>
const targetUrl = process.argv[2];

if (!targetUrl) {
    console.error(JSON.stringify({ error: "No URL provided" }));
    process.exit(1);
}

(async () => {
    const browser = await puppeteer.launch({
        headless: "new",
        args: ['--no-sandbox', '--disable-setuid-sandbox'] // Safe in this context? We assume VM.
    });

    const page = await browser.newPage();
    const networkLogs = [];

    // Log network requests
    page.on('request', request => {
        networkLogs.push({
            url: request.url(),
            method: request.method(),
            type: request.resourceType()
        });
    });

    try {
        console.error(`[INFO] Detonating URL: ${targetUrl}`);

        // Navigate to page
        const response = await page.goto(targetUrl, {
            waitUntil: 'networkidle0',
            timeout: 30000
        });

        // Extract Data
        const title = await page.title();
        const finalUrl = page.url();
        const html = await page.content();

        // Screenshot (Simulated saving)
        // await page.screenshot({ path: 'screenshot.png' });

        const result = {
            original_url: targetUrl,
            final_url: finalUrl,
            title: title,
            status_code: response ? response.status() : 0,
            network_requests_count: networkLogs.length,
            has_login_form: html.toLowerCase().includes('password'),
            network_logs: networkLogs.slice(0, 5) // Limit output
        };

        // Output JSON to stdout for Backend to catch
        console.log(JSON.stringify(result));

    } catch (error) {
        console.log(JSON.stringify({
            error: error.message,
            original_url: targetUrl
        }));
    } finally {
        await browser.close();
    }
})();
