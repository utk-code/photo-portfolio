import urllib.request
import os
import ssl

ssl._create_default_https_context = ssl._create_unverified_context
os.makedirs('public/images', exist_ok=True)
ids = [
    "1519741497674-611481863552", "1511285560929-80b456fea0bc", "1606800052052-a08af7148866",
    "1537368910025-700350fe46c7", "1519225421980-715cb0215aed", "1520854221256-17451cc331bf",
    "1509927083803-4bd519298ac4", "1469334031218-e382a71b716b", "1515934751635-c81c6bc9a2d8",
    "1465495976277-4387d4b0b4c6", "1522098555239-0118eb3a0058", "1513278974582-3e1b4a4fa21e",
    "1460364157752-9265554dea1a", "1529636798458-18c63ee66073", "1505934333218-8fe9d9c24098",
    "1541250848049-b4f71426ce08", "1494587416117-f188c0c88246", "1515934751635-c81c6bc9a2d8",
    "1512144805727-817ab321c1f2", "1515488775438-6b1cc4618e47", "1482155799982-f5c2250284df",
    "1522098555239-0118eb3a0058", "1507504031008-0cb85dd6d713", "1505934333218-8fe9d9c24098",
    "1465495976277-4387d4b0b4c6"
]
for i, id in enumerate(ids):
    url = f'https://images.unsplash.com/photo-{id}?auto=format&fit=crop&q=80&w=800&h=1200'
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req) as response, open(f'public/images/{i+1}.jpg', 'wb') as out_file:
            out_file.write(response.read())
        print(f'Downloaded {i+1}.jpg')
    except Exception as e:
        print(f'Failed {i+1}: {e}')
