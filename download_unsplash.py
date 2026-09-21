import urllib.request
import re
import os
import ssl

ssl._create_default_https_context = ssl._create_unverified_context
os.makedirs('public/images', exist_ok=True)

url = "https://unsplash.com/s/photos/wedding"

try:
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'})
    with urllib.request.urlopen(req) as response:
        html = response.read().decode('utf-8')
        
        # Regex to find unsplash photo IDs in the HTML
        # Unsplash images usually have urls like images.unsplash.com/photo-123456789-abcdef
        ids = re.findall(r'images\.unsplash\.com/photo-([a-zA-Z0-9\-]+)\?', html)
        
        ids = list(set(ids))
        print(f"Found {len(ids)} unique image IDs")
        
        count = 1
        for photo_id in ids:
            if count > 25:
                break
            img_url = f"https://images.unsplash.com/photo-{photo_id}?auto=format&fit=crop&q=80&w=800&h=1200"
            print(f"Downloading {count}.jpg")
            img_req = urllib.request.Request(img_url, headers={'User-Agent': 'Mozilla/5.0'})
            try:
                with urllib.request.urlopen(img_req) as img_resp:
                    with open(f'public/images/{count}.jpg', 'wb') as f:
                        f.write(img_resp.read())
                count += 1
            except Exception as e:
                print(f"Failed to download {img_url}: {e}")
                
except Exception as e:
    print(f"Error: {e}")
