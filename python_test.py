# Save this as test.py and run: python test.py
from flask import Flask
app = Flask(__name__)

@app.route("/")
def home():
    return "Flask is working!"

app.run(port=5000, debug=True)