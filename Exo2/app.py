# Exo 2 - app.py : la route /getData retourne du JSON (au lieu d'une page)
import json
from flask import Flask, render_template

app = Flask(__name__)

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
    # liste -> texte JSON
    persons_JSON = json.dumps(persons)

    # retourner le JSON
    return persons_JSON

if __name__ == '__main__':
    app.run(port=5000, debug=True)  # port 5000
