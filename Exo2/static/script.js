// Exo 2 - script.js : requête AJAX GET /getData et affichage du tableau sans changer de page
var httpRequest;   // objet AJAX
var table;         // tableau affiché

function getData() {
    // créer l'objet AJAX (cours slide 72)
    httpRequest = new XMLHttpRequest();

    // préparer un GET sur /getData (cours slide 73)
    httpRequest.open('GET', '/getData');

    // fonction à lancer quand la réponse arrive (cours slide 74)
    httpRequest.onreadystatechange = doAfficherData;

    // envoyer la requête (cours slide 75)
    httpRequest.send();
}

function doAfficherData() {
    // réponse complète reçue (cours slide 77)
    if (httpRequest.readyState === XMLHttpRequest.DONE) {

        // statut 200 : succès (cours slide 78)
        if (httpRequest.status === 200) {

            // texte JSON reçu (cours slide 79)
            var reponse = httpRequest.responseText;

            // JSON -> tableau JS
            var persons = JSON.parse(reponse);

            // nouveau tableau HTML
            table = createTable();

            // une ligne par personne
            for (var person of persons) {
                insertRow(person, table);
            }
            document.body.append(table);
        } else {
            // erreur : pas de données
            alert('Petit soucis');
        }
    }
}

function createTable() {
    // supprimer l'ancien tableau s'il existe (TP slide 17)
    if (table) {
        table.remove();
    }

    table = document.createElement("table");
    table.setAttribute("border", 1);

    // ligne d'entêtes
    var row = document.createElement("tr");
    var titres = ["Id", "Nom", "Prénom", "Points"];
    for (var titre of titres) {
        var th = document.createElement("th");
        th.innerText = titre;
        row.append(th);
    }
    table.append(row);

    return table;
}

function insertRow(person, table) {
    // une ligne avec ses 4 cellules (TP slide 18)
    var row = document.createElement("tr");

    var td_id     = document.createElement("td");
    var td_nom    = document.createElement("td");
    var td_prenom = document.createElement("td");
    var td_points = document.createElement("td");

    td_id.innerText     = person["id"];
    td_nom.innerText    = person["nom"];
    td_prenom.innerText = person["prenom"];
    td_points.innerText = person["points"];

    row.append(td_id);
    row.append(td_nom);
    row.append(td_prenom);
    row.append(td_points);

    table.append(row);
}
