// YouTube Trending Videos Demo
// Integrates with Apify's youtube-trending-videos actor

const APIFY_API_KEY = 'YOUR_API_KEY_HERE'; // Replace with your Apify API key
const ACTOR_ID = 'ONlem1DixILYr0Ln9';

async function fetchTrendingVideos() {
    const loadingEl = document.getElementById('loading');
    const errorEl = document.getElementById('error');
    const videosEl = document.getElementById('videos');
    
    try {
        // Start the actor run
        const runResponse = await fetch(`https://api.apify.com/v2/acts/${ACTOR_ID}/runs`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${APIFY_API_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                regionCode: 'US',
                categoryId: '0' // General category
            })
        });
        
        if (!runResponse.ok) {
            throw new Error(`Failed to start actor: ${runResponse.statusText}`);
        }
        
        const runData = await runResponse.json();
        const runId = runData.data.id;
        
        // Poll for completion
        let status = 'RUNNING';
        let resultData = null;
        
        while (status === 'RUNNING' || status === 'READY') {
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            const statusResponse = await fetch(`https://api.apify.com/v2/acts/${ACTOR_ID}/runs/${runId}`, {
                headers: {
                    'Authorization': `Bearer ${APIFY_API_KEY}`
                }
            });
            
            const statusData = await statusResponse.json();
            status = statusData.data.status;
            
            if (status === 'SUCCEEDED') {
                // Get the output
                const outputResponse = await fetch(`https://api.apify.com/v2/acts/${ACTOR_ID}/runs/${runId}/dataset/items`, {
                    headers: {
                        'Authorization': `Bearer ${APIFY_API_KEY}`
                    }
                });
                resultData = await outputResponse.json();
                break;
            } else if (status === 'FAILED') {
                throw new Error('Actor execution failed');
            }
        }
        
        // Display the videos
        loadingEl.classList.add('hidden');
        
        if (resultData && resultData.length > 0) {
            displayVideos(resultData);
        } else {
            errorEl.textContent = 'No trending videos found';
            errorEl.classList.remove('hidden');
        }
        
    } catch (error) {
        loadingEl.classList.add('hidden');
        errorEl.textContent = `Error: ${error.message}`;
        errorEl.classList.remove('hidden');
    }
}

function displayVideos(videos) {
    const videosEl = document.getElementById('videos');
    
    videos.forEach(video => {
        const card = document.createElement('div');
        card.className = 'video-card';
        card.onclick = () => window.open(`https://youtube.com/watch?v=${video.videoId}`, '_blank');
        
        card.innerHTML = `
            <div class="thumbnail-container">
                <img src="${video.thumbnailUrl}" alt="${video.title}" class="thumbnail">
                <span class="duration">${formatDuration(video.duration)}</span>
            </div>
            <div class="video-info">
                <h3 class="video-title">${video.title}</h3>
                <div class="video-meta">
                    <span class="views">${formatViews(video.viewCount)}</span>
                    <span>${formatDate(video.publishedAt)}</span>
                </div>
                <p class="channel-name">${video.channelName}</p>
                ${video.categories ? `<span class="category">${video.categories[0]}</span>` : ''}
            </div>
        `;
        
        videosEl.appendChild(card);
    });
}

function formatDuration(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function formatViews(count) {
    if (count >= 1000000) {
        return (count / 1000000).toFixed(1) + 'M views';
    } else if (count >= 1000) {
        return (count / 1000).toFixed(1) + 'K views';
    }
    return count + ' views';
}

function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diff = (now - date) / (1000 * 60 * 60 * 24);
    
    if (diff < 1) return 'Today';
    if (diff < 2) return 'Yesterday';
    if (diff < 7) return Math.floor(diff) + ' days ago';
    return date.toLocaleDateString();
}

// Initialize
document.addEventListener('DOMContentLoaded', fetchTrendingVideos);