# Exo 5 - app.py : service Web REST (CRUD sur la table PERSON) + route / qui sert la page
# Règles REST du cours (slides 120 à 123) :
#   - routes au pluriel, avec <id> pour cibler une ligne
#   - méthodes HTTP : GET / POST / PUT / DELETE
#   - codes de réponse : 200 / 201 / 200 / 204
#   - préfixe /api pour séparer les données brutes des pages Web
from flask import Flask, request, jsonify, make_response, render_template
from flask_mysqldb import MySQL   # pip install flask-mysqldb

app = Flask(__name__)

# connexion à MySQL (à adapter à la machine)
app.config['MYSQL_HOST']     = 'localhost'
app.config['MYSQL_USER']     = 'root'
app.config['MYSQL_PASSWORD'] = 'pass_root'
app.config['MYSQL_DB']       = 'db_persons'
mysql = MySQL(app)

# champs attendus dans le corps de la requête
CHAMPS = ("valNom", "valPrenom", "valPoints")

# lire les champs : formulaire d'abord, sinon JSON
def lireChamps():
    donnees = request.form
    if not donnees:
        donnees = request.get_json(silent=True) or {}
    manquants = [c for c in CHAMPS if c not in donnees]
    return donnees, manquants

# erreur 400 qui liste les champs manquants
def erreurChamps(manquants):
    msg = ("Champs manquants : " + ", ".join(manquants)
           + " | Content-Type reçu : " + str(request.content_type))
    return make_response(msg, 400)

# page principale (TP slide 45), les routes /api servent les données (slide 123)
@app.route('/')
def index():
    return render_template('index.html')

# GET /api/persons : lire toutes les personnes (cours slide 125, TP slide 24)
@app.route('/api/persons', methods=["GET"])
def selectPersons():
    conn = mysql.connection
    cursor = conn.cursor()

    cursor.execute("SELECT id, nom, prenom, points FROM person")

    # associer chaque valeur au nom de sa colonne
    data = cursor.fetchall()
    row_headers = [x[0] for x in cursor.description]
    cursor.close()

    json_data = []
    for result in data:
        json_data.append(dict(zip(row_headers, result)))

    # envoyer le JSON (200 OK, règle 3 : slide 122)
    return make_response(jsonify(json_data), 200)

# POST /api/persons : ajouter une personne (cours slide 126, TP slide 25)
@app.route('/api/persons', methods=["POST"])
def insertPerson():
    # lire les données envoyées
    donnees, manquants = lireChamps()
    if manquants:
        return erreurChamps(manquants)
    nom    = donnees["valNom"]
    prenom = donnees["valPrenom"]
    points = donnees["valPoints"]

    conn = mysql.connection
    cursor = conn.cursor()

    # nouvel id = max + 1 (1 si la table est vide)
    cursor.execute("SELECT MAX(id) FROM person")
    max_ID = cursor.fetchone()[0] or 0
    new_ID = max_ID + 1

    # insérer la ligne (les %s évitent les soucis d'apostrophes)
    try:
        cursor.execute("INSERT INTO person (id, nom, prenom, points) VALUES (%s, %s, %s, %s)",
                       (new_ID, nom, prenom, points))

        # valider, sinon rien n'est écrit
        conn.commit()
    except Exception as e:
        # échec : renvoyer le message d'erreur
        return make_response("Erreur INSERT : " + str(e), 500)
    finally:
        cursor.close()

    # renvoyer l'id créé pour le client JS (201 CREATED, règle 3 : slide 122)
    json_data = [{'id': int(new_ID)}]
    return make_response(jsonify(json_data), 201)

# PUT /api/persons/<id> : modifier une personne (cours slide 127, TP slide 26)
@app.route('/api/persons/<string:id>', methods=["PUT"])
def updatePerson(id):
    donnees, manquants = lireChamps()
    if manquants:
        return erreurChamps(manquants)
    nom    = donnees["valNom"]
    prenom = donnees["valPrenom"]
    points = donnees["valPoints"]

    conn = mysql.connection
    cursor = conn.cursor()

    # modifier la ligne ciblée par l'id
    cursor.execute("UPDATE person SET nom=%s, prenom=%s, points=%s WHERE id=%s",
                   (nom, prenom, points, id))

    conn.commit()
    cursor.close()

    return make_response("Record updated", 200)

# DELETE /api/persons/<id> : supprimer une personne (cours slide 128, TP slide 27)
@app.route('/api/persons/<string:id>', methods=["DELETE"])
def deletePerson(id):
    conn = mysql.connection
    cursor = conn.cursor()

    # supprimer la ligne ciblée par l'id
    cursor.execute("DELETE FROM person WHERE id=%s", (id,))

    conn.commit()
    cursor.close()

    # 204 : réponse sans contenu (règle 3 : slide 122)
    return make_response("", 204)

if __name__ == '__main__':
    app.run(port=5000, debug=True)  # port 5000
