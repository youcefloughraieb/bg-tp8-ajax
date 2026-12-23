// Exo 6 - script.js : AJAX GET, POST, PUT, DELETE (afficher, ajouter, éditer, supprimer)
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

    // l'id vient de la base (TP slide 52)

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
    var col6 = document.createElement("td");

    col1.innerText = id;
    col2.innerText = nom;
    col3.innerText = prenom;
    col4.innerText = points;

    // cellule Select : case à cocher
    var chk = document.createElement("input");
    chk.setAttribute("type", "checkbox");
    col5.append(chk);

    // bouton Edit de la ligne (TP slide 74)
    var btnEdit = document.createElement("button");
    btnEdit.innerText = "Edit";
    btnEdit.onclick = function () {
        // le bouton est passé en paramètre pour retrouver sa ligne
        editRow(btnEdit);
    };
    col6.append(btnEdit);

    col1.setAttribute("class", "col_number");
    col2.setAttribute("class", "col_text");
    col3.setAttribute("class", "col_text");
    col4.setAttribute("class", "col_number");
    col5.setAttribute("class", "col_chkbox");
    col6.setAttribute("class", "col_edit");

    row.append(col1);
    row.append(col2);
    row.append(col3);
    row.append(col4);
    row.append(col5);
    row.append(col6);

    table.append(row);
}

function update_summary() {
    document.getElementById("p1").innerText = lignes + " ligne(s)";
    document.getElementById("p3").innerText = "Total point(s)= " + total_points;
}

// clic sur Ajouter (TP slides 61 à 63)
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
        // POST /api/persons (TP slide 63)
        httpRequest = new XMLHttpRequest();
        httpRequest.open("POST", "/api/persons");

        // données envoyées sous forme de formulaire
        httpRequest.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");

        // quand la réponse arrive
        httpRequest.onreadystatechange = function () {
            if (httpRequest.readyState === 4 && httpRequest.status === 201) {
                var resp = JSON.parse(httpRequest.response);
                // id renvoyé par le serveur (TP slide 63)
                var id = resp[0]["id"];
                doInsert(id, nom, prenom, points);
                persons.push({id, nom, prenom, points});
            }
        };

        // encodeURIComponent protège les caractères spéciaux (&, =, espaces)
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

// clic sur Console Tableau (TP slides 66-67)
function consoleTableau() {
    console.log(persons);
}

// clic sur Supprimer (TP slide 70)
function deleteRow() {
    if (confirm('Voulez-vous vraiment supprimer les lignes ?')) {
        var table = document.getElementsByTagName("table")[0];
        var rows = table.getElementsByClassName("row");
        var nb = 0;
        var i = 0;

        while (i < rows.length) {
            // case à cocher : 5ème colonne (la 6ème est le bouton Edit)
            var chk = rows[i].childNodes[4].firstChild;

            if (chk.checked) {
                total_points = total_points - parseInt(rows[i].childNodes[3].innerText);

                // id de la ligne (1ère colonne)
                var id = parseInt(rows[i].firstChild.innerText);
                deletePerson(id);

                rows[i].remove();
                persons.splice(i, 1);
                lignes--;
                nb++;
                // pas de i++ : la ligne suivante prend la place
            } else {
                i++;
            }
        }

        if (nb > 0) {
            alert("Ligne(s) supprimée(s) avec succès !");
        }
        update_summary();
    }
}

function deletePerson(id) {
    // DELETE /api/persons/<id> (TP slide 70)
    var req = new XMLHttpRequest();
    req.open('DELETE', '/api/persons/' + id);
    req.send();
}

// clic sur le bouton Edit d'une ligne (TP slide 77)
function editRow(btnEdit) {
    // afficher l'édition, cacher l'ajout
    document.getElementById("form_edit_container").hidden = false;
    document.getElementById("form_container").hidden = true;

    // remonter du bouton à sa ligne
    var tr = btnEdit.parentNode.parentNode;

    var td_id     = tr.childNodes[0];
    var td_nom    = tr.childNodes[1];
    var td_prenom = tr.childNodes[2];
    var td_points = tr.childNodes[3];

    // remplir le formulaire d'édition
    document.getElementById("form_edit_id").value     = td_id.innerText;
    document.getElementById("form_edit_nom").value    = td_nom.innerText;
    document.getElementById("form_edit_prenom").value = td_prenom.innerText;
    document.getElementById("form_edit_points").value = td_points.innerText;
}

// clic sur Annuler (TP slide 80)
function annulerEdit() {
    // cacher l'édition, réafficher l'ajout
    document.getElementById("form_edit_container").hidden = true;
    document.getElementById("form_container").hidden = false;
}

// clic sur Edit dans le formulaire d'édition (TP slide 83)
function doEditData() {
    var elt_id     = document.getElementById("form_edit_id");
    var elt_nom    = document.getElementById("form_edit_nom");
    var elt_prenom = document.getElementById("form_edit_prenom");
    var elt_points = document.getElementById("form_edit_points");

    var id     = elt_id.value;
    var nom    = elt_nom.value;
    var prenom = elt_prenom.value;
    var points = parseInt(elt_points.value);

    if (nom == "" || prenom == "" || Number.isNaN(points)) {
        alert("Formulaire incomplet !");
    } else {
        // PUT /api/persons/<id> (TP slide 83)
        var req = new XMLHttpRequest();
        req.open("PUT", "/api/persons/" + id);
        req.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");

        // modification faite : recharger les données
        req.onreadystatechange = function () {
            if (req.readyState === 4 && req.status === 200) {
                actualiser();
            }
        };

        var data = "valNom=" + encodeURIComponent(nom)
                 + "&valPrenom=" + encodeURIComponent(prenom)
                 + "&valPoints=" + points;
        req.send(data);

        // vider les champs
        elt_id.value = "";
        elt_nom.value = "";
        elt_prenom.value = "";
        elt_points.value = "";

        // retour au formulaire d'ajout
        annulerEdit();
    }
}
