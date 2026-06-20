// Wait for DOM
document.addEventListener('DOMContentLoaded', () => {
    
    // Uptime Counter
    const startTime = Date.now();
    const uptimeDisplay = document.getElementById('uptime-display');
    
    setInterval(() => {
        const diff = Math.floor((Date.now() - startTime) / 1000);
        const hours = String(Math.floor(diff / 3600)).padStart(2, '0');
        const minutes = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
        const seconds = String(diff % 60).padStart(2, '0');
        
        uptimeDisplay.textContent = `${hours}:${minutes}:${seconds}`;
    }, 1000);

    // Test Endpoints Logic
    const testBtn = document.getElementById('test-all-btn');
    const endpointItems = document.querySelectorAll('.endpoint-item');

    testBtn.addEventListener('click', async () => {
        testBtn.disabled = true;
        testBtn.textContent = 'Testing...';
        testBtn.style.opacity = '0.7';

        for (const item of endpointItems) {
            const endpoint = item.dataset.endpoint;
            const statusEl = item.querySelector('.endpoint-status');
            
            // Set to testing
            statusEl.className = 'endpoint-status pending';
            statusEl.textContent = 'Testing...';

            try {
                // Add a small artificial delay for visual effect
                await new Promise(r => setTimeout(r, 400));
                
                const res = await fetch(endpoint);
                
                if (res.ok) {
                    statusEl.className = 'endpoint-status success';
                    statusEl.textContent = '200 OK';
                } else {
                    statusEl.className = 'endpoint-status error';
                    statusEl.textContent = `${res.status} Error`;
                }
            } catch (err) {
                statusEl.className = 'endpoint-status error';
                statusEl.textContent = 'Network Error';
            }
        }

        testBtn.disabled = false;
        testBtn.textContent = 'Test All Endpoints';
        testBtn.style.opacity = '1';
    });
});
