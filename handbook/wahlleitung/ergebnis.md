# Ergebnis

Nach dem Auszählen zeigt jede Wahl ihr Ergebnis mit seiner Herleitung. Braucht eine Wahl ein Los oder eine Stichwahl, geht es damit weiter; zuletzt stellt die Wahlleitung das Ergebnis fest, und der Export geht an die Wahlkommission.

## Das Ergebnis einer Wahl

Nach dem 1. Wahlgang steht im Schritt Ergebnis jede Wahl mit den ersten Stellen jeder Kandidat:in und dem, was daraus folgt. Eine Wahl mit Reihungen, etwa Schulsprecher/in oder Klassensprecher/in, endet so:

- **Gewählt**: Wer mehr als die Hälfte der ersten Stellen der gültigen Stimmen hat, ist gewählt. Die weiteren Positionen, etwa die Stellvertretungen, folgen aus den Punkten des 1. Wahlgangs.
- **Stichwahl**: Hat niemand diese Mehrheit, kommen zwei Kandidat:innen in die Stichwahl, nach ersten Stellen und bei Gleichstand nach Punkten.
- **Losentscheid erforderlich**: Sind Kandidat:innen auch nach Punkten gleichauf, entscheidet ein Los, wer weiterkommt oder welche Position wer bekommt.
- **Die Wahlkommission entscheidet**: Gibt es keine gültige Stimme, oder bekommt die einzige Kandidat:in einer Wahl nicht mehr als die Hälfte Ja, nennt Schulwahl niemanden.

Ungültige Stimmen, also Stimmzettel mit leeren Plätzen, zählen für niemanden und nicht zur Mehrheit.

Eine **Anonyme Abstimmung** hat weder Stichwahl noch Los: Es gilt die Option mit den meisten gültigen Stimmen. Gibt es nur eine Option, braucht sie mehr als die Hälfte Ja. Haben mehrere Optionen gleich viele Stimmen und mehr als alle anderen, oder gibt es keine gültige Stimme, entscheidet die Wahlkommission.

## Ein Los eintragen

Schulwahl zieht nie selbst ein Los und entscheidet keinen Gleichstand verdeckt. Das Los zieht die Wahlkommission; die Wahlleitung oder ein Co-Admin trägt die gezogene Reihenfolge mit einer Begründung ein.

![Die Wahl Schulsprecher/in nach dem 1. Wahlgang: Paula Berger hat 2 erste Stellen, Quirin Huber-Mayer und Renate Wagner je 1; darunter das Formular für den Losentscheid](/bilder/ergebnis-los.png)

Das Formular nennt, wer gleichauf ist und worum gelost wird. Du wählst, wer als Erste:r gezogen wurde, als Zweite:r und so weiter, und schreibst eine Begründung, etwa wer gezogen hat und wann. Bevor etwas eingetragen wird, sagt das Formular, was aus der Reihenfolge folgt:

![Die Rückfrage vor dem Eintragen: Renate Wagner kommt in die Stichwahl, Quirin Huber-Mayer nicht](/bilder/losentscheid.png)

Ein eingetragener Losentscheid lässt sich nicht mehr ändern. Er steht mit Begründung, Person und Zeit beim Ergebnis und im [Protokoll](./protokoll). Kommen Kandidat:innen nach der Stichwahl für die Stellvertretungen wieder gleichauf, braucht es ein zweites Los; ein gezogenes Los gilt nur für das, worum gelost wurde.

Nach dem Los zur Stichwahl geht es mit der [Stichwahl](./wahltag#die-stichwahl) weiter.

## Nach der Stichwahl

Die Stichwahl entscheidet zwischen zwei Kandidat:innen mit einer Stimme je Person. Wer mehr Stimmen hat, ist gewählt; bei gleich vielen Stimmen entscheidet die Wahlkommission, nicht das Los. Die weiteren Positionen folgen weiterhin aus den Punkten des 1. Wahlgangs, ohne die gewählte Person.

![Das Ergebnis der Wahl Schulsprecher/in: Renate Wagner gewählt in der Stichwahl, die Stellvertretungen durch Los, die Stellvertretungen im SGA unbesetzt](/bilder/ergebnis.png)

Hat eine Wahl weniger Kandidat:innen als Positionen, bleiben die übrigen unbesetzt.

## Die Herleitung

„Ergebnis und Herleitung“ oben auf der Seite des Wahltermins zeigt jede Wahl mit ihren Zahlen als Tabelle und Schritt für Schritt, wie das Ergebnis zustande kam: die Mehrheit, jeder Vergleich, jedes Los. Auch die Version der Auszählung steht dabei.

![Die Seite „Ergebnis“ mit der Wahl Klassensprecher/in 1A: die Tabelle der Punkte, die Herleitung in drei Schritten und das Ergebnis](/bilder/herleitung.png)

Die Herleitung sehen alle Mitglieder, auch die Zeug:innen. Sie eignet sich für den Aushang und für die Wahlkommission.

## Das Ergebnis feststellen

Sind alle Wahlen entschieden, stellt die Wahlleitung das Ergebnis endgültig fest, mit einer Begründung. Nur die Wahlleitung kann das, kein Co-Admin.

![Die Rückfrage „Ergebnis endgültig feststellen?“ mit dem Feld für die Begründung](/bilder/feststellen.png)

- Danach ändert sich nichts mehr: kein Los, keine Mitglieder, kein Wahlgang. Nicht verwendete Stichwahl-Stimmkarten werden ungültig.
- Ist noch etwas offen, etwa ein Los, nennt die Seite es vorher. Feststellen geht trotzdem: Eine Wahl, die nicht zu Ende gebracht werden kann, endet so, wie sie steht, und die Begründung sagt, warum.
- Das Feststellen dauert einige Sekunden, weil die Datenbank dabei bereinigt wird.

## Der Export

Sobald der 1. Wahlgang ausgezählt ist und gerade kein Wahlgang läuft, lädt „Export herunterladen“ den Wahltermin als eine Datei herunter: die Wahlen, die versiegelten Stimmzettel, die Ergebnisse, die Lose und das Protokoll, aber keinen Code einer Stimmkarte. Jedes Mitglied kann ihn herunterladen, auch die Zeug:innen.

![Der Schritt „Ergebnis feststellen“ nach dem Feststellen, mit dem Knopf „Export herunterladen“ und der Prüfsumme des Exports](/bilder/export.png)

Gib den Export nach dem Feststellen der Wahlkommission. Seine Prüfsumme (SHA-256) steht auf der Seite und im Protokoll; so lässt sich später zeigen, dass die Datei die heruntergeladene ist. Wer will, rechnet das Ergebnis aus der Datei allein nach, ohne Server, mit dem [Prüfprogramm von Schulwahl](https://github.com/cmiicbrg/school-election#readme).
