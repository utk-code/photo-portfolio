import urllib.request
import json
import os
import ssl

ssl._create_default_https_context = ssl._create_unverified_context
os.makedirs('public/images', exist_ok=True)

# We use the Unsplash frontend API. It often works without auth if we just hit the public search endpoint.
# Alternatively, we can scrape the HTML of a pexels search page.
url = "https://unsplash.com/napi/search/photos?query=wedding&per_page=30"

try:
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'})
    with urllib.request.urlopen(req) as response:
        data = json.loads(response.read().decode())
        results = data.get('results', [])
        
        count = 1
        for photo in results:
            if count > 25:
                break
            img_url = photo['urls']['regular']
            print(f"Downloading {count}.jpg from {img_url}")
            
            img_req = urllib.request.Request(img_url, headers={'User-Agent': 'Mozilla/5.0'})
            with urllib.request.urlopen(img_req) as img_resp:
                with open(f'public/images/{count}.jpg', 'wb') as f:
                    f.write(img_resp.read())
            count += 1
except Exception as e:
    print(f"Error: {e}")
