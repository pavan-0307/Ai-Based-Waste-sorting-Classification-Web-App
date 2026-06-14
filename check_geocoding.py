import requests
try:
    r = requests.get("https://maps.googleapis.com/maps/api/geocode/json?address=Bengaluru&key=AIzaSyCagKsi6sVeOoxN3STXteqkTAm-SHyBrUY")
    print(r.text)
except Exception as e:
    print(e)
