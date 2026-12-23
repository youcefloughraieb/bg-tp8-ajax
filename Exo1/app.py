# Exo 1 - app.py : application multi-pages (sans AJAX), la liste est affichée sur une nouvelle page
from flask import Flask, render_template

app = Flask(__name__)

# données de départ
persons = [
    {"id": 1, "nom": "JOHN",   "prenom": "DOE",     "points": 15},
    {"id": 2, "nom": "BOB",    "prenom": "CARLTON", "points": 9},
    {"id": 3, "nom": "RAYANE", "prenom": "SMITH",   "points": 13}
]

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/getData')
def doGetData():
    return render_template('data.html', persons=persons)

if __name__ == '__main__':
    app.run(port=5000, debug=True)
