// Simple Express server to proxy Apify API requests
// Solves CORS issue for browser-based integration

const express = require('express');
const axios = require('axios');
const app = express();

const APIFY_API_KEY = process.env.APIFY_API_KEY;
const DATASET_ID = process.env.DATASET_ID || 'ugv3Qut9sJXbePSjR';

// Enable CORS for all routes
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    if (req.method === 'OPTIONS') {
        return res.sendStatus(200);
    }
    next();
});

// Get trending videos from dataset
app.get('/api/trending', async (req, res) => {
    try {
        const response = await axios.get(
            `https://api.apify.com/v2/datasets/${DATASET_ID}/items?format=json&clean=true`,
            {
                headers: { 'Authorization': `Bearer ${APIFY_API_KEY}` }
            }
        );
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Run actor and get new data
app.post('/api/run-actor', async (req, res) => {
    try {
        const ACTOR_ID = 'ONlem1DixILYr0Ln9';
        
        // Start actor
        const runResponse = await axios.post(
            `https://api.apify.com/v2/acts/${ACTOR_ID}/runs`,
            { countryCode: 'US', limit: 20 },
            { headers: { 'Authorization': `Bearer ${APIFY_API_KEY}`, 'Content-Type': 'application/json' } }
        );
        
        const runId = runResponse.data.data.id;
        
        // Poll for completion
        let status = 'RUNNING';
        while (status === 'RUNNING' || status === 'READY') {
            await new Promise(r => setTimeout(r, 2000));
            const statusResponse = await axios.get(
                `https://api.apify.com/v2/acts/${ACTOR_ID}/runs/${runId}`,
                { headers: { 'Authorization': `Bearer ${APIFY_API_KEY}` } }
            );
            status = statusResponse.data.data.status;
        }
        
        if (status === 'SUCCEEDED') {
            const datasetId = statusResponse.data.data.defaultDatasetId;
            const outputResponse = await axios.get(
                `https://api.apify.com/v2/datasets/${datasetId}/items?format=json&clean=true`,
                { headers: { 'Authorization': `Bearer ${APIFY_API_KEY}` } }
            );
            res.json(outputResponse.data);
        } else {
            res.status(500).json({ error: 'Actor failed' });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));