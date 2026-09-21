import urllib.request
import re

url = "https://coverr.co/search?q=wedding"

try:
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    html = urllib.request.urlopen(req).read().decode('utf-8')
    # Find mp4 links
    urls = re.findall(r'https://[^\s"\'\>]+?\.mp4', html)
    if urls:
        print("Found:", urls[0])
    else:
        print("No mp4 found")
except Exception as e:
    print("Error:", e)
