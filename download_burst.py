import urllib.request
import re
import os
import ssl

ssl._create_default_https_context = ssl._create_unverified_context
os.makedirs('public/images', exist_ok=True)

url = "https://burst.shopify.com/wedding"

try:
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    with urllib.request.urlopen(req) as response:
        html = response.read().decode('utf-8')
        
        # Regex to find image URLs
        # Burst images usually look like: https://burst.shopifycdn.com/photos/...-high.jpg or .jpg
        urls = re.findall(r'src="(https://burst\.shopifycdn\.com/photos/[^"]+\.jpg)"', html)
        
        # Remove duplicates
        urls = list(set(urls))
        print(f"Found {len(urls)} images")
        
        count = 1
        for img_url in urls:
            if count > 25:
                break
            print(f"Downloading {count}.jpg from {img_url}")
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
