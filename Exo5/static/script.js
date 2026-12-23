// Exo 5 - script.js : AJAX GET (affichage, Actualiser) et POST (Ajouter)
var lignes = 0;          // nombre de lignes affichées
var total_points = 0;    // somme des points
var persons = [];        // données reçues du serveur
var httpRequest;         // objet AJAX

// au chargement de la page (TP slide 58)
init();

function init() {
    // afficher les données dès l'ouverture
    getPersons();
}

// clic sur Actualiser (TP slide 48)
function actualiser() {
    getPersons();
}

function getPersons() {
    // GET /api/persons (TP slide 49, cours slides 72 à 75)
    httpRequest = new XMLHttpRequest();
    httpRequest.open('GET', '/api/persons');
    httpRequest.onreadystatechange = doAfficherPersons;
    httpRequest.send();
}

function doAfficherPersons() {
    // réponse complète reçue (cours slide 77)
    if (httpRequest.readyState === XMLHttpRequest.DONE) {

        // statut 200 : succès (cours slide 78)
        if (httpRequest.status === 200) {

            // vider le tableau, sinon les lignes s'accumulent (TP slide 55)
            var table = document.getElementsByTagName("table")[0];
            var rows = table.getElementsByClassName("row");
            while (rows.length > 0) {
                rows[0].remove();   // la liste rétrécit à chaque suppression
            }

            // remettre les compteurs à zéro
            lignes = 0;
            total_points = 0;

            // texte JSON reçu (cours slide 79)
            var reponse = httpRequest.responseText;

            // JSON -> tableau JS
            persons = JSON.parse(reponse);

            // une ligne HTML par personne
            for (var person of persons) {
                doInsert(person.id, person.nom, person.prenom, person.points);
            }
            update_summary();
        } else {
            // erreur : pas de données
            alert('Petit soucis');
        }
    }
}

function doInsert(id, nom, prenom, points) {
    lignes++;


    total_points = total_points + points;

    doInsertRowTable(id, nom, prenom, points);
    update_summary();
}

function doInsertRowTable(id, nom, prenom, points) {
    var table = document.getElementsByTagName("table")[0];

    // nouvelle ligne avec ses cellules
    var row = document.createElement("tr");
    row.setAttribute("class", "row");

    var col1 = document.createElement("td");
    var col2 = document.createElement("td");
    var col3 = document.createElement("td");
    var col4 = document.createElement("td");
    var col5 = document.createElement("td");

    col1.innerText = id;
    col2.innerText = nom;
    col3.innerText = prenom;
    col4.innerText = points;

    // dernière cellule : case à cocher
    var chk = document.createElement("input");
    chk.setAttribute("type", "checkbox");
    col5.append(chk);

    col1.setAttribute("class", "col_number");
    col2.setAttribute("class", "col_text");
    col3.setAttribute("class", "col_text");
    col4.setAttribute("class", "col_number");
    col5.setAttribute("class", "col_chkbox");

    row.append(col1);
    row.append(col2);
    row.append(col3);
    row.append(col4);
    row.append(col5);

    table.append(row);
}

function update_summary() {
    document.getElementById("p1").innerText = lignes + " ligne(s)";
    document.getElementById("p3").innerText = "Total point(s)= " + total_points;
}

function doNewData() {
    var elt_nom    = document.getElementById("form_nom");
    var elt_prenom = document.getElementById("form_prenom");
    var elt_points = document.getElementById("form_points");

    var nom    = elt_nom.value;
    var prenom = elt_prenom.value;
    var points = parseInt(elt_points.value);

    if (nom == "" || prenom == "" || Number.isNaN(points)) {
        alert("Formulaire incomplet !");
    } else {
        httpRequest = new XMLHttpRequest();
        httpRequest.open("POST", "/api/persons");

        // données envoyées sous forme de formulaire
        httpRequest.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");

        httpRequest.onreadystatechange = function () {
            if (httpRequest.readyState === 4 && httpRequest.status === 201) {
                var resp = JSON.parse(httpRequest.response);
                // id renvoyé par le serveur (TP slide 63)
                var id = resp[0]["id"];
                doInsert(id, nom, prenom, points);
                persons.push({id, nom, prenom, points});
            }
        };

        var data = "valNom=" + encodeURIComponent(nom)
                 + "&valPrenom=" + encodeURIComponent(prenom)
                 + "&valPoints=" + points;

        httpRequest.send(data);

        // vider les champs
        elt_nom.value = "";
        elt_prenom.value = "";
        elt_points.value = "";
    }
}
