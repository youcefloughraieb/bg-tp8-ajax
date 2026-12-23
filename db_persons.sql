CREATE DATABASE IF NOT EXISTS db_persons;
USE db_persons;

DROP TABLE IF EXISTS person;
CREATE TABLE person (
    id     INT PRIMARY KEY,
    nom    VARCHAR(50),
    prenom VARCHAR(50),
    points INT
);
INSERT INTO person VALUES
(1, 'JOHN',   'DOE',     15),
(2, 'BOB',    'CARLTON',  9),
(3, 'RAYANE', 'SMITH',   13),
(4, 'ROSIE',  'WOOD',    14);
