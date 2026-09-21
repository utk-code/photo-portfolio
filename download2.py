import urllib.request
import os
import ssl

ssl._create_default_https_context = ssl._create_unverified_context
os.makedirs('public/images', exist_ok=True)
for i in range(1, 26):
    url = f'https://picsum.photos/seed/editorial{i}/800/1200'
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req) as response, open(f'public/images/{i}.jpg', 'wb') as out_file:
            out_file.write(response.read())
        print(f'Downloaded {i}.jpg')
    except Exception as e:
        print(f'Failed {i}: {e}')
