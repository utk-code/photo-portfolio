import urllib.request
import os
import ssl

ssl._create_default_https_context = ssl._create_unverified_context
os.makedirs('public/images', exist_ok=True)

valid_ids = [
    '1519741497674-611481863552', '1511285560929-80b456fea0bc', '1606800052052-a08af7148866', 
    '1537368910025-700350fe46c7', '1519225421980-715cb0215aed', '1520854221256-17451cc331bf', 
    '1509927083803-4bd519298ac4', '1469334031218-e382a71b716b', '1515934751635-c81c6bc9a2d8', 
    '1465495976277-4387d4b0b4c6', '1513278974582-3e1b4a4fa21e', '1511795409834-ef04bbd61622', 
    '1524777313293-86d2ab467344', '1462416949377-f91c1b0452f7'
]

# We need 25, so loop through valid_ids
full_list = (valid_ids * 2)[:25]

for i, photo_id in enumerate(full_list):
    url = f'https://images.unsplash.com/photo-{photo_id}?auto=format&fit=crop&q=80&w=800&h=1200'
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req) as response, open(f'public/images/{i+1}.jpg', 'wb') as out_file:
            out_file.write(response.read())
        print(f'Downloaded wedding image {i+1}.jpg')
    except Exception as e:
        print(f'Failed {i+1}: {e}')
