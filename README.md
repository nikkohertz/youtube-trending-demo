# YouTube Trending Videos Demo

A simple website that displays trending YouTube videos in the US using the Apify API.

## Prerequisites

- An Apify account
- An Apify API key
- Access to the `youtube-trending-videos` actor (or similar)

## Setup

1. **Clone this repository:**
   ```bash
   git clone https://github.com/nikkohertz/youtube-trending-demo.git
   cd youtube-trending-demo
   ```

2. **Get your Apify API key:**
   - Go to [Apify Console](https://console.apify.com/settings/integrations)
   - Copy your API key

3. **Update the API key in `script.js`:**
   ```javascript
   const APIFY_API_KEY = 'YOUR_API_KEY_HERE'; // Replace with your Apify API key
   ```

4. **Open `index.html` in your browser:**
   ```bash
   # Option 1: Open directly
   open index.html
   
   # Option 2: Start a local server
   python3 -m http.server 8000
   # Then visit http://localhost:8000
   ```

## How It Works

1. The website makes a POST request to the Apify API to start the `youtube-trending-videos` actor
2. It passes the input parameters:
   - `regionCode`: "US" (United States)
   - `categoryId`: "0" (General category)
3. It polls the API until the actor completes
4. It displays the results in a responsive grid

## API Reference

### Run Actor
```bash
POST https://api.apify.com/v2/acts/{actorId}/runs
```

### Get Results
```bash
GET https://api.apify.com/v2/acts/{actorId}/runs/{runId}/dataset/items
```

## Customization

You can modify the `fetchTrendingVideos()` function in `script.js` to:
- Change the region (e.g., "GB", "CA", "IN")
- Change the category (check Apify actor for available categories)
- Add more filtering options

## Example API Call

```bash
curl -X POST "https://api.apify.com/v2/acts/ONlem1DixILYr0Ln9/runs" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"regionCode": "US", "categoryId": "0"}'
```

## License

MIT License