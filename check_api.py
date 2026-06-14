import requests
try:
    r = requests.get("https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=40.7128,-74.0060&radius=1500&type=recycling_center&key=AIzaSyCagKsi6sVeOoxN3STXteqkTAm-SHyBrUY")
    print(r.text)
except Exception as e:
    print(e)
