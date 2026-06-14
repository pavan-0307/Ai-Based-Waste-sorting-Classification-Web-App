import requests
try:
    # This is the Places API Nearby Search endpoint
    r = requests.get("https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=12.9716,77.5946&radius=1500&type=recycling_center&key=AIzaSyCagKsi6sVeOoxN3STXteqkTAm-SHyBrUY")
    print(r.text)
except Exception as e:
    print(e)
