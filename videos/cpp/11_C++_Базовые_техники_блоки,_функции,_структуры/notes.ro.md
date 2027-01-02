> Această notă a fost generată de AI (gpt-6.1-sol) pe baza videoclipului asociat și poate conține greșeli. Verificați videoclipul și sursele citate atunci când acuratețea contează.
> Traducerea în limba română a fost generată de AI (handy/muse-glimmer-1.5:latest) din nota în limba engleză și poate conține greșeli. Verificați nota originală atunci când acuratețea contează.

# De la un calcul pe grilă la blocuri, funcții și structuri

Această lecție dezvoltă trei moduri de a face un program C++ mai ușor de modificat: dăm calculațiilor pe termen scurt propriile blocuri, muncii repetate o funcție și datelor înrudite o structură. Exemplul este distanța dintre obiecte dintr-un joc. Urmați fiecare versiune înainte de a trece la următoarea: fiecare îmbunătățire răspunde unei probleme scoase la iveală de versiunea anterioară.

Acești termeni vor fi folosiți pe tot parcursul:

- **Grilă, celulă, coordonată, indice și poziție:** o grilă este o aranjare dreptunghiulară de celule. O coordonată întreagă identifică o locație pe o axă; un indice este poziția sa numerotată, începând de la zero aici. O poziție combină x și y.
- **Număr întreg, scalar, tip și variabilă:** un număr întreg este un număr fără parte fracționară, cu semn; `int` este tipul de întreg folosit aici. Un tip descrie felul valorii stocate. O variabilă este un obiect numit care păstrează o valoare; un scalar, cum ar fi un întreg, păstrează o singură valoare, nu un grup de câmpuri.
- **Declarație, alocare, inițializare și atribuire:** o declarație introduce o variabilă, alocarea îi rezervă spațiu de stocare, inițializarea îi dă valoarea inițială, iar atribuirea scrie o valoare nouă într-o variabilă existentă.
- **Valoare absolută și distanță Manhattan:** valoarea absolută este mărimea fără direcție sau semn. Adunarea diferențelor absolute pe două axe dă distanța Manhattan: numărul minim de deplasări de câte o celulă, orizontale și verticale, pe o grilă fără obstacole.
- **Expresie, evaluare, operator și operand:** o expresie descrie o calculare; evaluarea obține valoarea ei. Un operator acționează asupra operanzilor, cum ar fi cele două valori folosite de scădere. Expresiile pot fi imbricate în alte expresii.
- **Fișier antet și bibliotecă standard:** un fișier antet face declarațiile disponibile prin `#include`. Prefixul `std::` identifică nume din biblioteca standard C++.
- **Bloc, domeniu, durată de viață, variabilă locală și ascundere (shadowing):** un bloc închide instrucțiuni între acolade. Domeniul determină unde poate fi folosit un nume; durata de viață determină când există obiectul său. Variabilele locale aparțin unui bloc sau unei funcții. Ascunderea apare când o declarație interioară ascunde un nume exterior.
- **Stivă și celulă de memorie:** înregistrarea modelează stocarea locală temporară ca o stivă. O celulă desenată reprezintă stocarea unei valori; nu trebuie să fie un octet sau un slot fizic distinct al mașinii.
- **Funcție, interfață, semnătură și corp:** o funcție dă unui lucru un nume. Interfața ei descrie intrările și rezultatele; corpul ei implementează operația. Aici „semnătură” se referă informal la antetul funcției care face interfața lizibilă.
- **Apel, apelant, apelat, argument, parametru și transmitere prin valoare:** un apel invocă o funcție. Apelantul furnizează expresii-argument; apelatul primește valorile lor în variabile-parametru. Transmiterea prin valoare inițializează parametri separați cu copii.
- **Tip de întoarcere, valoare de întoarcere și instrucțiune return:** tipul de întoarcere descrie felul rezultatului; valoarea de întoarcere este rezultatul unui anumit apel. O instrucțiune de întoarcere evaluează o expresie și încheie apelul cu acel rezultat.
- **Procedură, void, consolă și efect secundar:** lecția numește procedură o funcție fără valoare de întoarcere; tipul ei de întoarcere este `void`. O consolă afișează text. Tipărirea acolo este un efect secundar, o acțiune observabilă distinctă de furnizarea unei valori de întoarcere.
- **Structură, câmp și acces cu punct:** o structură definește un tip care grupează valori înrudite. Un câmp este o parte numită a acelei valori; accesul cu punct o selectează, ca în `player.x`.
- **Inițializare cu acolade și inițializare desemnată:** acoladele pot furniza valori inițiale ale câmpurilor în ordinea declarației. Inițializarea desemnată le etichetează explicit, de exemplu `.x = 1`.
- **Șir de caractere, literale de șir și vizualizare de șir:** un șir reprezintă text. Un literal de șir între ghilimele scrie text direct în program. `std::string` deține text; `std::string_view` se referă la text existent fără a-l deține.
- **Unitate și valoare temporară:** structura `Unit` a lecției combină o poziție cu un nume de afișare. O valoare temporară poate fi construită direct într-o expresie, fără o variabilă numită separată.

Practicile înrudite sunt disponibile în [laboratorul de funcții](../../../en/labs/cpp/06_function.md), [laboratorul de structuri](../../../en/labs/cpp/05_struct.md) și [laboratorul de modelare](../../../en/labs/cpp/07_modeling.md). Acestea sunt documente de exerciții, nu instantanee ale programului editat în înregistrare.

Domeniul este acest calcul mic și execuția lui, nu un joc complet sau o implementare de căutare a drumului. Obstacolele și deplasarea diagonală nu sunt tratate. Desenele de memorie explică fluxul datelor și duratele de viață, mai degrabă decât să impună stocare fizică sau ordinea instrucțiunilor. Exemplele de cod de mai jos sunt reconstrucții simplificate ale stărilor video cu ștampile temporale, cu ortografie unitară și nume explicite ale bibliotecii standard. Fișierul înregistrat este `test.cpp`; istoricul local furnizat aplicației nu conține commit-uri, deci nu există o versiune exactă legată de un commit pentru acel fișier.

## Citirea grilei

[00:00:05](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=5s) Începem cu obiecte care ocupă o **grilă** de **celule**. Poziția fiecărui obiect este o pereche de întregi `(x, y)`. În convenția acestei table, celula din stânga sus este `(0, 0)`, x crește spre dreapta, iar y crește în jos.

[00:00:16](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=16s) Numărăm șase coloane ca `0, 1, 2, 3, 4, 5`. Există doar cinci rânduri, deci **indicii** lor, pozițiile numerotate, sunt `0..4`. Ultima coordonată validă este întotdeauna cu unul mai mică decât dimensiunea acelei axe. [00:00:46](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=46s) Deci colțul din dreapta jos este `(5, 4)`, nu `(5, 5)`.

[00:00:51](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=51s) Fiecare obiect ocupă exact o celulă, făcându-i poziția comparabilă numeric. [00:01:05](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=65s) Prima aranjare are un copac la `(0, 0)`, un inamic la `(2, 1)` și un jucător la `(3, 3)`. Tabla inspectată la [00:01:10](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=70s), decodată la exact 70.000 de secunde, identifică obiectul din stânga sus drept copacul.

[00:01:19](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=79s) Câte deplasări de câte o celulă duc inamicul la jucător? O deplasare orizontală și două verticale dau trei. [00:01:21](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=81s) Ordinea lor schimbă traseul, dar nu totalul: orizontal apoi vertical și vertical apoi orizontal acoperă aceleași diferențe de coordonate.

[00:01:27](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=87s) Punând jucătorul în stânga, deplasarea orizontală se inversează. Totuși, durează o deplasare orizontală și două verticale. Calculul trebuie să numere deplasarea la fel în ambele direcții.

## Derivarea unei distanțe independente de direcție

[00:01:41](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=101s) Lucrăm pe fiecare axă separat, apoi adunăm numerele. [00:02:15](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=135s) În următoarea aranjare inamicul este `(3, 2)`, iar jucătorul este `(1, 1)`. Inamic minus jucător dă `3 - 1 = 2` orizontal și `2 - 1 = 1` vertical: trei pași. Cu această convenție de coordonate, jucătorul este deasupra și la stânga inamicului.

[00:02:34](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=154s) Mutăm jucătorul în jos la `(1, 3)`. Acum aceeași scădere dă `3 - 1 = 2` și `2 - 3 = -1`. [00:02:37](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=157s) Suma lor naivă este unu, deși traseul necesită în continuare trei deplasări. Această poziție modificată a jucătorului este cea folosită când începe programarea.

[00:02:56](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=176s) Un pas în sus nu poate anula un pas orizontal doar pentru că diferența de coordonate este negativă. [00:03:07](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=187s) Folosim **valoarea absolută**, mărimea după aruncarea semnului, pe fiecare diferență:

```text
distance = |xA - xB| + |yA - yB|
         = |3 - 1| + |2 - 3|
         = 2 + 1
         = 3
```

[00:03:25](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=205s) Fiecare valoare absolută numără celulele traversate pe o axă, independent de direcție. Adunarea numerelor dă **distanța Manhattan** pentru acest model de deplasare neobstrucționat, orizontală și verticală. Inversarea capetelor o păstrează.

<details>
<summary>Ar fi suficient să luăm valoarea absolută doar după adunarea diferențelor cu semn?</summary>

Nu. Suma cu semn este unu, a cărei valoare absolută este tot unu. Luați valoarea absolută pe fiecare axă separat, ca cele două numere să nu se poată anula.

</details>

## Scrierea calculului coordonatelor

[00:03:45](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=225s) Începem cu jucătorul și inamicul; lăsăm copacul pentru următoarea modificare. Fiecărui obiect îi trebuie x și y. [00:03:55](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=235s) Declarăm mai întâi x al jucătorului, apoi completăm jucătorul `(1, 3)` și inamicul `(3, 2)`. O **declarație** `int` introduce o variabilă întreagă; **inițializarea** ei furnizează numărul de pornire. Aceste numere rămân fixe în exemplu, deși declarațiile obișnuite `int` nu le fac constante C++.

[00:04:20](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=260s) Funcția standard `abs` ia o diferență și produce valoarea ei absolută. Înregistrarea spune că are nevoie de o importare a bibliotecii, dar nu stabilește clar antetul. Pentru forma întreagă, [sinteza bibliotecii C++](https://eel.is/c++draft/cstdlib.syn) furnizează `std::abs` prin `<cstdlib>`; includerea explicită de mai jos completează exemplul.

[00:04:36](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=276s) Dăm celor două numere ale axelor nume, în loc să împachetăm totul într-o singură expresie lungă. O versiune simplificată a acestei stări video este:

```cpp
#include <cstdlib>

int x_player = 1;
int y_player = 3;
int x_enemy = 3;
int y_enemy = 2;

int x_dist = std::abs(x_player - x_enemy); // 2
int y_dist = std::abs(y_player - y_enemy); // 1
int dist_player_enemy = x_dist + y_dist;  // 3
```

Un **fișier antet** face declarațiile disponibile prin `#include`; `std::` selectează un nume din **biblioteca standard**. Parantezele după `std::abs` fac un **apel**, invocând funcția cu diferența cuprinsă ca argument. Fiecare punct și virgulă încheie o declarație-instrucțiune.

## Duplicarea calculului și găsirea erorii

[00:04:56](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=296s) Adăugăm copacul la `(0, 0)` și măsurăm și distanța copac–inamic. [00:05:08](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=308s) Abordarea inițială copiază calculul, înlocuiește datele copacului și dă intermediarilor noi nume diferite. [00:05:13](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=313s) Numim datele și rezultatele după scopul lor, ca al doilea calcul să fie lizibil. Continuare simplificată:

```cpp
int x_tree = 0;
int y_tree = 0;

int x_dist_1 = std::abs(x_tree - x_enemy); // 3
int y_dist_1 = std::abs(y_tree - y_enemy); // 2
int dist_tree_enemy = x_dist_1 + y_dist_1; // 5
```

[00:05:26](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=326s) Apar două probleme:

1. Aritmetica este duplicată. Orice corecție a formulei trebuie repetată.
2. [00:05:32](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=332s) Variabilele intermediare vechi rămân disponibile, forțând nume noi și făcând ușor să citești pe cele greșite.

[00:05:40](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=340s) Rezultatul copiat citește de fapt intermediarii vechi jucător–inamic. Schimbarea doar a numelui rezultatului nu schimbă intrările sale. Înlocuiți acele referințe învechite cu intermediarii nou calculați copac–inamic, ca în exemplul de mai sus.

[00:05:55](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=355s) O a treia problemă este lăsată deliberat pentru mai târziu. Mai întâi verificați aritmetica. [00:06:00](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=360s) Tipăriți ambele rezultate și rulați. Terminalul inspectat la [00:06:11](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=371s), decodat la 371.000 de secunde, afișează:

```text
3
5
```

[00:06:15](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=375s) Numărarea celulelor tablei confirmă trei deplasări pentru jucător/inamic și cinci pentru copac/inamic. Secvențele rostite „1, 2, 3” și „1, 2, 3, 4, 5” sunt această numărare, nu linii suplimentare tipărite de program.

## Evaluarea unei expresii de la interior spre exterior

[00:06:19](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=379s) Pentru a înțelege următoarea curățenie, revenim la modul cum se execută variabilele și expresiile. **Alocarea** furnizează stocare pentru fiecare variabilă; înregistrarea numește această stocare locală temporară **stivă** la [00:06:31](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=391s). O **celulă de memorie** desenată înseamnă stocare pentru o valoare.

O [explicație înrudită comisă a stivei](https://github.com/AntonC9018/uniCourse_dataStructuresAndAlgorithms/blob/3c9e708d38fbaa21cdb8980e54140b01ad3f9461/en/05_programming_fundamentals/doc.md#the-stack) ilustrează locale separate în apelant și apelat. Este fundal, nu programul înregistrat. Ideea ei poate fi redusă la:

```cpp
void f()
{
    int local = 5;
} // durata de viață a local se încheie

void g()
{
    int own_local = 15;
    f(); // f are propria sa variabilă locală
}
```

[00:06:44](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=404s) Cele două expresii mai complexe sunt amânate inițial, apoi examinate în detaliu. [00:06:54](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=414s) Instrucțiunile se execută în secvență în acest exemplu. [00:07:01](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=421s) Când o instrucțiune are nevoie de o **expresie**, evaluează calculul într-o valoare înainte de a stoca rezultatul.

[00:07:14](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=434s) O variabilă întreagă păstrează numărul rezultat, nu o formulă care rulează din nou de fiecare dată când variabila este citită. „Doar un număr” descrie aceste variabile `int`; mai târziu, o structură va păstra o valoare grupată.

[Parcursul valorii absolute](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=444s) are aceste dependențe:

```cpp
int x_dist = std::abs(x_player - x_enemy);
// std::abs(1 - 3)
// std::abs(-2)
// 2 este stocat în x_dist
```

1. [00:07:24](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=444s) Expresia exterioară este un apel către `abs`. Parantezele conțin expresia imbricată care furnizează argumentul său.
2. [00:07:38](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=458s) Argumentul trebuie să aibă o valoare înainte ca `abs` să poată opera asupra lui.
3. [00:07:45](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=465s) Scăderea este un **operator** cu doi **operanzi**, stâng și drept. Fiecare operand ar putea conține el însuși expresii mai profunde.
4. [00:08:01](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=481s) Aici operanzii sunt variabile: citirile la execuție obțin valorile curente din stocarea lor, unu și trei. Scăderea lucrează deci pe numere concrete.
5. [00:08:23](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=503s) Diferența, minus doi, devine argumentul funcției.
6. [00:08:37](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=517s) Valoarea absolută produce doi, completând inițializatorul.

[00:08:50](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=530s) Expresia verticală urmează același model: apel exterior, scădere interioară, valori curente ale variabilelor. [00:09:06](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=546s) Procesorul citește trei și doi; programatorul nu înlocuiește textul manual. [00:09:26](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=566s) Diferența și valoarea ei absolută sunt unu, care inițializează intermediarul vertical.

[00:09:46](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=586s) La adunarea și afișarea ulterioare, intermediarii conțin deja doi și unu. Citirea lor și adunarea dau trei. [00:09:52](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=592s) A fi folosiți doar o dată nu încheie durata de viață a unei variabile. Intermediarii originali rămân vii până când se încheie blocul înconjurător, deci o altă declarație cu același nume în același domeniu este o problemă.

## Dăm intermediarilor un bloc

[00:10:18](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=618s) Închidem un calcul într-un **bloc**, un grup de instrucțiuni între acolade. **Domeniul** său limitează unde pot fi folosite numele declarate. Încercarea de a se referi la acele nume ulterior dă un diagnostic de variabilă indisponibilă.

[00:10:39](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=639s) Închiderea tuturor în bloc ascunde și rezultatul necesar pentru tipărire. Păstrați acel rezultat în exterior:

1. Declarați rezultatul înainte de blocul de calcul.
2. Declarați intermediarii în interiorul blocului.
3. Atribuiți suma la rezultatul exterior existent.
4. Citiți acel rezultat ulterior.

[00:10:57](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=657s) Schimbarea dă această aranjare simplificată:

```cpp
int dist_player_enemy;
{
    int x_dist = std::abs(x_player - x_enemy);
    int y_dist = std::abs(y_player - y_enemy);
    dist_player_enemy = x_dist + y_dist;
}

int dist_tree_enemy;
{
    int x_dist = std::abs(x_tree - x_enemy);
    int y_dist = std::abs(y_tree - y_enemy);
    dist_tree_enemy = x_dist + y_dist;
}
// Ambele totaluri sunt disponibile; niciun intermediar al blocurilor nu este.
```

[00:11:06](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=666s) **Atribuirea** scrie într-o variabilă existentă; o **declarație** tipizată introduce una. Omiteți `int` când scrieți rezultatul exterior. Mai precis, repetarea tipului în interiorul blocului imbricat ar introduce o variabilă interioară separată, **ascunzând** numele exterior, în loc să atribuie obiectul exterior. O definiție duplicată în același domeniu este o eroare diferită.

[00:11:24](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=684s) Intermediarii sunt **variabile locale**, iar **duratele** lor de viață se încheie odată cu blocul lor. Numele lor nu sunt disponibile în celălalt bloc. [00:11:39](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=699s) Compilarea respinge astfel de referințe: aceasta este o eroare de domeniu, nu o căutare la execuție.

[00:11:49](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=709s) Blocuri separate pot reutiliza scrierile `x_dist` și `y_dist`. Fiecare declarație denotă un obiect local diferit, reprezentat de propria celulă în desen.

<details>
<summary>Ce problemă rămâne după introducerea blocurilor?</summary>

Formula este încă copiată de două ori. Blocurile restrâng vizibilitatea și durata de viață ale intermediarilor; extragerea unei funcții va da ambelor calculări o singură implementare comună.

</details>

## Descoperirea interfeței funcției

[00:12:04](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=724s) Cele două blocuri efectuează aceeași aritmetică pe date diferite. O **funcție** dă acelei operații un nume și o implementare reutilizabilă. [00:12:17](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=737s) Eliminarea codului repetat este unul dintre scopurile sale principale.

Identificați **interfața**, intrările necesare și rezultatul furnizat, înainte de a scrie corpul:

1. [00:12:29](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=749s) Găsiți ieșirea blocului: distanța scrisă în variabila rezultat exterioară.
2. [00:12:52](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=772s) Alegeți tipul de întoarcere. Distanța este un număr întreg, deci folosiți `int`.
3. [00:13:11](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=791s) Comparați copiile pentru a descoperi intrările. Formula rămâne aceeași; doar valorile coordonatelor citite din variabile se schimbă.
4. [00:13:40](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=820s) Furnizați x și y pentru fiecare dintre cele două obiecte.

[00:13:27](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=807s) O extragere ulterioară va varia și o parte dintr-un mesaj de text. Aceasta este amânată aici: prima funcție are nevoie doar de coordonate.

[00:13:55](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=835s) O funcție definită separat nu poate citi direct variabilele coordonate locale ale apelantului după nume. Are nevoie de **parametri**, variabile locale de intrare care declară de ce date depinde. [00:14:09](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=849s) Declarați tipurile și numele lor în parantezele antetului funcției. [00:14:24](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=864s) Fie copac/inamic, fie jucător/inamic pot furniza cele două poziții. Rolurile lor de joc nu schimbă formula.

## Definirea distanței și înlocuirea copiilor

[00:14:43](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=883s) Scrieți mai întâi interfața. [00:14:46](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=886s) Începeți cu `int`, **tipul de întoarcere**, care specifică felul rezultatului. [00:14:51](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=891s) Enumerați cei patru parametri de coordonate tipizați în ordinea perechilor. [00:14:57](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=897s) Dați operației numele `distance`.

[00:15:00](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=900s) **Corpul**, între acolade după acel antet, conține implementarea. **Semnătura** și corpul rezultate simplificate sunt:

```cpp
int distance(int xA, int yA, int xB, int yB)
{
    int x_dist = std::abs(xA - xB);
    int y_dist = std::abs(yA - yB);
    return x_dist + y_dist;
}
```

[00:15:09](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=909s) Înlocuiți numele de coordonate exterioare cu parametrii corespunzători, pentru că acestea sunt numele disponibile în domeniul funcției. [00:15:15](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=915s) **Instrucțiunea de întoarcere** furnizează totalul calculat ca **valoarea de întoarcere** a apelului. [00:15:21](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=921s) Un apel care întoarce o valoare poate deci forma parte dintr-o expresie mai mare.

[00:15:34](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=934s) Înlocuiți calculările duplicate cu apeluri către acea singură definiție:

```cpp
int dist_player_enemy =
    distance(x_player, y_player, x_enemy, y_enemy);
int dist_tree_enemy =
    distance(x_tree, y_tree, x_enemy, y_enemy);
```

[00:15:45](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=945s) **Apelantul** este codul care invocă funcția; **apelatul** este funcția invocată. Apelantul furnizează **argumente**, expresii în parantezele apelului său. Apelatul le primește prin **parametrii** săi, variabilele de intrare declarate.

[00:15:53](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=953s) Potrivirea urmează poziția:

| Argument al apelantului | Parametru al apelatului | Valoare inițială |
| --- | --- | --- |
| `x_player` | `xA` | 1 |
| `y_player` | `yA` | 3 |
| `x_enemy` | `xB` | 3 |
| `y_enemy` | `yB` | 2 |

[00:16:07](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=967s) Numele nu se potrivesc la execuție. Primul argument furnizează primului parametru, și așa mai departe, ceea ce face esențială ordinea declarației.

[00:16:14](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=974s) Ținerea detaliată a memoriei este amânată la exemplul mai mic de mai jos. [00:16:16](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=976s) Principiul este **transmiterea prin valoare**: parametrii sunt variabile locale obișnuite, separate. [00:16:21](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=981s) Argumentele furnizează valorile lor inițiale, deci modificarea ulterioară a unui parametru întreg nu ar modifica nicio variabilă a apelantului.

[00:16:26](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=986s) Corpul operează pe acele locale în mod normal. [00:16:32](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=992s) Conțin aceleași numere ca variabilele apelantului, pentru că copiile le-au inițializat. [00:16:37](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=997s) Valorile inițiale egale fac ca același algoritm să producă același răspuns. [00:16:41](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1001s) Argumente diferite pot acum reutiliza aritmetica fără a o duplica.

## Urmărirea argumentelor într-un apel nou

[00:16:59](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1019s) Redu exemplul la patru coordonate și un singur apel, ca fiecare valoare să poată fi urmărită. Această stare simplificată de [parcurs](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1026s) folosește funcția tocmai definită:

```cpp
int x_player = 1;
int y_player = 3;
int x_enemy = 3;
int y_enemy = 2;
int dist_player_enemy =
    distance(x_player, y_player, x_enemy, y_enemy);
```

Urmați modelul de stocare al desenului:

1. [00:17:06](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1026s) Fiecare variabilă declarată are o celulă separată.
2. [00:17:17](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1037s) Alocați stocarea x a jucătorului și inițializați-o cu unu.
3. [00:17:21](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1041s) Alocați stocarea y a jucătorului și inițializați-o cu trei.
4. [00:17:25](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1045s) Alocați stocarea x a inamicului și inițializați-o cu trei.
5. [00:17:30](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1050s) Alocați stocarea y a inamicului și inițializați-o cu doi.
6. [00:17:33](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1053s) Rezervați o destinație pentru rezultatul apelului. [00:17:38](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1058s) Nu conține încă un rezultat semnificativ.
7. [00:17:40](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1060s) Corectați descrierea „gol”: stocarea neinițializată nu este automat zero. Înregistrarea numește conținuturile ei rămase gunoi. Destinația nu trebuie citită înainte ca inițializarea să se încheie.
8. [00:17:49](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1069s) Evaluați inițializatorul pentru a obține ceea ce aparține acelei destinații. [00:17:52](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1072s) Aritmetica acum locuiește în `distance`, deci evaluarea necesită invocarea lui.
9. [00:17:59](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1079s) Expresia este un apel de funcție cu cele patru variabile înconjurătoare ca argumente. [00:18:01](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1081s) Obțineți valoarea fiecărui argument înainte de executarea corpului.
10. [00:18:10](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1090s) Fiecare variabilă-argument acționează ca o expresie care citește conținutul său curent. [00:18:20](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1100s) Citirile jucătorului dau unu și trei; [00:18:33](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1113s) citirile inamicului dau trei și doi. Acestea sunt valori, nu referințe la variabilele apelantului.
11. [00:18:38](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1118s) Păstrați valorile temporar în timp ce pregătiți apelul. [00:18:45](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1125s) Ele vor inițializa parametrii.
12. [00:18:52](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1132s) Invocați `distance`. [00:18:57](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1137s) Parametrii săi primesc propriile celule, afișate în ordinea declarației la [00:19:07](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1147s).

[00:19:17](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1157s) Primul parametru, `xA`, primește unu de la primul argument. [00:19:34](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1174s) Acest unu a fost copiat din celula x a apelantului. [00:19:46](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1186s) Fiecare parametru aparține acestei invocații și trăiește pentru apel. [00:19:57](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1197s) După inițializarea celor patru, starea este `xA = 1, yA = 3, xB = 3, yB = 2`.

Desenul separă alocarea și umplerea pentru a explica copiile. Nu necesită ca celulele mașinii reale să fie alocate în acea ordine. Potrivirea pozițională nu promite, de asemenea, evaluarea argumentelor de la stânga la dreapta; [regulile de apel C++](https://eel.is/c++draft/expr.call) disting aceste chestiuni. Aceste citiri independente produc aceleași valori, oricare argument este evaluat primul.

## Întoarcerea unei valori și încheierea apelului

[00:20:21](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1221s) Intrați în corpul funcției și efectuați instrucțiunile sale pe noile locale. [Parcursul corpului](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1246s) se reduce la:

```cpp
int x_dist = std::abs(xA - xB); // abs(1 - 3) dă 2
int y_dist = std::abs(yA - yB); // abs(3 - 2) dă 1
return x_dist + y_dist;        // 2 + 1 dă 3
```

1. [00:20:46](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1246s) Citiți unu și trei din parametrii locali `xA` și `xB`.
2. [00:20:53](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1253s) Creați intermediarul orizontal local și stocați doi în el. Intermediarul vertical corespunzător primește unu.
3. [00:21:11](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1271s) Instrucțiunea de întoarcere evaluează mai întâi expresia sa.
4. [00:21:20](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1280s) Citiți valorile stocate ale intermediarilor. [00:21:30](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1290s) Adunarea lui doi și unu dă trei.
5. [00:21:39](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1299s) Acest trei devine valoarea întregii expresii de apel.
6. [00:21:52](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1312s) Păstrați rezultatul în timp ce completați apelul.
7. [00:22:00](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1320s) Încheiați duratele de viață ale intermediarilor locali. [00:22:15](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1335s) Duratele de viață ale parametrilor se încheie și ele. Acestea sunt copiile apelatului; variabilele coordonate ale apelantului rămân.
8. [00:22:26](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1346s) „Ștergerea” localelor nu înseamnă zeroarea memoriei. Bite vechi pot rămâne, dar obiectele nu mai există și numele lor nu le pot accesa.
9. [00:22:40](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1360s) Înapoi în apelant, rezultatul concret trei inițializează `dist_player_enemy`.

Destinația de întoarcere desenată explică unde merge rezultatul. Nu necesită ca fiecare compilator să rezerve un slot fizic separat al stivei pentru un rezultat scalar.

<details>
<summary>Ce supraviețuiește acestui apel: parametrii, intermediarii sau trei-ul întors?</summary>

Apelantul primește trei. Parametrii și intermediarii apelatului își încheie duratele de viață. Valorile lor copiate nu transformă acele locale în variabile partajate ale apelantului.

</details>

## Păstrarea fiecărei perechi de coordonate într-o poziție

[00:23:06](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1386s) Patru argumente întregi lasă un pericol de ordonare. Apelantul trebuie să-și amintească x al lui A, y al lui A, x al lui B, y al lui B. O permutare greșită poate încă compila, pentru că toate cele patru tipuri sunt `int`.

[00:23:18](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1398s) Transmiteți coordonatele fiecărui obiect împreună ca o singură poziție. [00:23:35](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1415s) Schimbarea a două poziții complete dă același răspuns pentru acest calcul simetric de distanță. Aceasta este o proprietate a formulei, nu o regulă că ordinea argumentelor funcției nu contează niciodată.

[00:23:41](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1421s) O **structură** introduce un tip care grupează **câmpuri** numite într-o singură valoare. Un `Position` conține x și y. [00:23:50](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1430s) Definiți-o, apoi [00:24:01](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1441s) înlocuiți cei patru parametri de coordonate cu două poziții. Reconstrucție simplificată:

```cpp
struct Position
{
    int x;
    int y;
};

int distance(Position a, Position b)
{
    int x_dist = std::abs(a.x - b.x);
    int y_dist = std::abs(a.y - b.y);
    return x_dist + y_dist;
}
```

[00:24:12](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1452s) Puneți definiția structurii înainte de definiția funcției, ca compilatorul să cunoască tipul și câmpurile sale. Punctul și virgula după acolada de închidere a structurii completează declarația ei.

[00:24:20](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1460s) **Accesul cu punct** selectează un câmp numit: `a.x`, `a.y`, `b.x` și `b.y` înlocuiesc variabilele coordonate libere. [00:24:32](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1472s) Atât a, cât și b poartă propria pereche de coordonate. [00:24:43](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1483s) Apelul furnizează în continuare date echivalente cu patru întregi, acum prin doi parametri. [00:24:53](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1493s) Interfața păstrează care coordonate aparțin împreună.

## Inițializarea câmpurilor explicit

[00:25:01](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1501s) Aplicați gruparea și în apelant. Înlocuiți coordonatele libere ale jucătorului cu o variabilă numită `player`, de tip `Position`.

[00:25:13](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1513s) **Inițializarea cu acolade** furnizează valori inițiale în acolade. [00:25:22](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1522s) Pentru această structură simplă, prima valoare inițializează x, iar a doua inițializează y, urmând ordinea declarației câmpurilor. [Starea apelantului grupată](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1551s) devine:

```cpp
Position player{1, 3};
Position enemy{3, 2};
Position tree{0, 0};

int dist_player_enemy = distance(player, enemy); // 3
int dist_tree_enemy = distance(tree, enemy);     // 5
```

[00:25:51](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1551s) Fiecare apel furnizează acum poziții întregi. [00:26:04](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1564s) Coordonatele lor nu pot fi împletite între patru sloturi separate de argumente.

[00:26:11](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1571s) Cu toate acestea, acoladele poziționale permit totuși unui programator să scrie y unde se intenționa x. Gruparea a mutat riscul la inițializare, nu a abolit fiecare greșeală posibilă. [00:26:27](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1587s) **Inițializarea desemnată** etichetează câmpurile:

```cpp
Position player{.x = 1, .y = 3};
Position enemy{.x = 3, .y = 2};
Position tree{.x = 0, .y = 0};
```

Etichetele spun ce câmp inițializează fiecare valoare. [Regulile de inițializare agregată C++](https://eel.is/c++draft/dcl.init.aggr) cer în continuare acești designatori în ordinea declarației câmpurilor, x înainte de y. Această formă este sintaxă standard C++20; înregistrarea descrie suportul compilatorului ei. Etichetele expun intenția, dar nu pot dovedi că programatorul a ales numerele corecte.

[00:26:42](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1602s) Alegerea de editare este să comute aceste inițializări la forma etichetată în mod consecvent.

## Urmărirea valorilor pozițiilor prin memorie

[00:26:51](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1611s) Revenim la desenul memoriei. O variabilă `Position` conține un câmp întreg x și un câmp întreg y, reprezentat de două celule. [00:27:14](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1634s) Numele variabilei identifică obiectul complet, în timp ce numele câmpurilor identifică părțile sale.

[Versiunea câmp cu câmp](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1708s) este echivalentă pentru acest calcul odată ce ambele coordonate au fost atribuite:

```cpp
Position player;
player.x = 1;
player.y = 3;

Position enemy;
enemy.x = 3;
enemy.y = 2;

int result = distance(player, enemy);
```

[00:27:28](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1648s) `player` identifică întreaga pereche; `player.x` și `player.y` selectează celulele individuale din desen. [00:27:48](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1668s) `enemy` este o altă variabilă completă cu propria pereche. [00:28:01](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1681s) Tipul lor comun determină numele de câmpuri disponibile: ambele au x și y declarate în `Position`.

[00:28:28](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1708s) O **atribuire** la un câmp, cum ar fi `player.x = 1`, scrie doar acea parte a obiectului. [00:28:44](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1724s) O declarație locală fără inițializatori nu stabilește valori semnificative ale coordonatelor. Atribuirile ulterioare înlocuiesc conținuturile anterioare ale stocării cu x egal cu unu și y egal cu trei. Atribuirile inamicului fac același lucru cu trei și doi. Niciun obiect nu este citit până când coordonatele sale intenționate sunt stabilite.

Urmați apelul folosind aceste valori grupate:

1. [00:28:53](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1733s) Desenul rezervă destinația rezultatului. Tipul ei urmează declarația funcției.
2. [00:29:04](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1744s) `distance` întoarce `int`, deci această destinație reprezintă un singur întreg, nu o poziție. Tipurile parametrilor nu determină tipul de întoarcere.
3. [00:29:12](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1752s) Citirea argumentului jucător obține valoarea sa curentă de poziție, `(1, 3)`, ca întreg.
4. [00:29:20](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1760s) O valoare nu trebuie să fie un **scalar**, un singur număr. Această valoare de structură conține mai multe câmpuri.
5. [00:29:29](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1769s) Furnizați stocare pentru parametri de tipurile declarate. Un parametru `Position` are propriile stocări x și y.
6. [00:29:48](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1788s) Numele comun al primului parametru este `a`. [00:30:00](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1800s) El grupează perechea, în timp ce [00:30:03](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1803s) **accesul cu punct** selectează câmpurile sale ca `a.x` și `a.y`. Al doilea parametru, `b`, are propria pereche.
7. [00:30:09](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1809s) Potriviți argumentele după poziție, ca înainte: primul argument întreg inițializează a, al doilea inițializează b.
8. [00:30:13](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1813s) **Transmiterea prin valoare** copiază câmpurile. Apelatul primește a egal cu `(1, 3)` și b egal cu `(3, 2)`, separat de obiectele originale.
9. [00:30:16](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1816s) Reutilizați același corp: creați intermediari orizontal și vertical, calculați doi și unu, evaluați expresia de întoarcere la trei și încheiați duratele de viață locale ale apelului. Înregistrarea continuă acest parcurs până la întoarcere la [00:31:23](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1883s).
10. [00:31:23](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1883s) Trei călătorește înapoi ca rezultat și este stocat în apelant. Variabilele locale ale apelatului nu supraviețuiesc ca variabile ale apelantului.

[00:31:35](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1895s) O poziție completă împiedică împletirea accidentală a coordonatelor din obiecte diferite de interfața cu patru întregi. [00:31:44](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1904s) Face, de asemenea, modelul intenționat vizibil: cele două coordonate ale fiecărui obiect sunt o unitate de date.

## Extragerea acțiunii de tipărire

[00:32:02](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1922s) Următorul fragment repetat calculează atât distanța, cât și tipărește o propoziție numind capetele. Un mesaj de la inamic la jucător oglindește un mesaj de la jucător la inamic; exemplul compară și variantele jucător/inamic și copac/inamic. Numărul poate fi neschimbat la inversarea capetelor, dar mesajul se schimbă.

[00:32:11](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1931s) Extrageți munca lor comună. [00:32:47](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1967s) Cele două poziții variază. [00:32:55](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1975s) Și numele lor, chiar și atunci când acele nume apar inițial ca text literal, nu ca variabile. Acesta este exemplul promis în care textul mesajului diferit devine și el intrare.

[00:33:00](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1980s) Acțiunea comună calculează și afișează răspunsul. [00:33:11](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1991s) Distanța ei internă nu este întorsă apelantului ca valoare. [00:33:26](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=2006s) Alegeți **void**, tipul de întoarcere care înseamnă fără valoare de întoarcere. Lecția numește aceasta o **procedură**.

[00:33:31](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=2011s) O procedură efectuează o acțiune, sau **efect secundar**. Aici scrie în **consolă**, ieșirea de text a programului. Alte proceduri ar putea schimba memoria sau interacționa cu sistemul de operare. [00:33:55](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=2035s) Tipărirea este o ieșire observabilă, dar distinctă de o valoare de întoarcere: acest apel void nu furnizează niciun întreg care ar putea inițializa o variabilă rezultat.

[00:34:00](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=2040s) Intrările sale sunt două poziții și două nume. [00:34:09](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=2049s) Declarați tipul fiecărui parametru explicit. [00:34:13](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=2053s) Numiți parametrii după conținutul lor, folosind nume de poziții în loc de litere inexplicate. [00:34:22](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=2062s) Înlocuiți coordonatele și numele hardcodate din interiorul corpului cu aceste intrări.

Codul inspectat la [00:35:11](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=2111s), decodat la 2111.000 de secunde, folosește `std::string_view` pentru nume. O **vizualizare de șir** se referă la text existent; un **literal de șir** între ghilimele, cum ar fi `"player"`, furnizează acel text aici. Acesta nu este un `std::string` deținător. O versiune simplificată este:

```cpp
#include <iostream>
#include <string_view>

void calcAndShowDist(Position a_pos, Position b_pos,
                     std::string_view a_name,
                     std::string_view b_name)
{
    int dist = distance(a_pos, b_pos);
    std::cout << "The distance from " << a_name
              << " to " << b_name << " is " << dist << '\n';
}
```

`std::cout << value` scrie o valoare în fluxul consolei. Legarea pieselor în lanț construiește propoziția, iar `'\n'` încheie linia.

[00:34:30](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=2070s) Cele patru argumente trebuie totuși furnizate în ordinea declarată. Gruparea fiecărei poziții cu numele ei ar putea reduce acest risc, dar extragerea lasă inițial acest lucru deoparte pentru a continua rapid. [00:34:59](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=2099s) Această grupare ulterioară rămâne o opțiune de design și este implementată în continuare.

[00:35:07](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=2107s) Completați apelurile cu variabile de entitate semnificative și nume. Cadru de apel de la [00:35:20](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=2120s), decodat la 2120.000 de secunde, arată această etapă, simplificat alături de apelul corespunzător copac:

```cpp
calcAndShowDist(player, enemy, "player", "enemy");
calcAndShowDist(tree, enemy, "tree", "enemy");
```

Pozițiile au în continuare tipul `Position`. Acest pas furnizează argumentele jucător și inamic; nu definește tipuri separate Player și Enemy sau introduce operațiuni de mișcare.

## Asocierea unei poziții cu numele ei de afișare

[00:35:28](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=2128s) Introduceți **Unit**, o structură care combină o poziție cu numele ei de afișare. Numele este o vizualizare de șir, deci cele două lucruri care descriu o entitate călătoresc acum împreună. Aceasta repetă ideea de grupare a coordonatelor un nivel mai sus.

[Refactorul Unit](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=2151s) are această formă simplificată:

```cpp
struct Unit
{
    Position pos;
    std::string_view displayName;
};

void calcAndShowDist(Unit a, Unit b)
{
    int dist = distance(a.pos, b.pos);
    std::cout << "The distance from " << a.displayName
              << " to " << b.displayName
              << " is " << dist << '\n';
}
```

Câmpul de poziție este în sine o valoare de structură. Accesul cu punct `a.pos` selectează poziția întreagă pentru aritmetică, în timp ce `a.displayName` selectează eticheta însoțitoare.

[00:35:51](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=2151s) Construiți o unitate jucător folosind poziția existentă a jucătorului și numele literal. [00:36:05](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=2165s) Câmpurile sale grupate conțin acele două valori furnizate. [00:36:33](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=2193s) Numele de afișare este exact `"player"`. Declarațiile intermediare inspectate la [00:36:45](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=2205s), decodate la 2205.000 de secunde, corespund la:

```cpp
Position playerPos;
playerPos.x = 1;
playerPos.y = 3;

Unit player{
    .pos = playerPos,
    .displayName = "player",
};
```

[00:36:42](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=2202s) O **valoare temporară** poate fi, în schimb, inițializată direct într-o listă de argumente, evitând o unitate numită suplimentară. [00:36:52](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=2212s) Unitatea inamic combină poziția inamicului cu literalul de șir `"enemy"`. Tipul `Unit` al parametrului îi spune compilatorului ce inițializează argumentul cu acolade.

[00:37:05](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=2225s) În timpul acestei editări, cadrul inspectat la 2225.000 de secunde este încă o stare intermediară: noul argument copac păstrează temporar numele copiat `"enemy"`, iar un apel vechi cu patru argumente rămâne cu un diagnostic de editor „No matching function”. Completați conversia etichetând copacul corect și eliminând apelul învechit. Apelurile completate, reconstruite pentru a corespunde rulării finale, sunt:

```cpp
calcAndShowDist(player, {
    .pos = enemy,
    .displayName = "enemy",
});
calcAndShowDist(player, {
    .pos = tree,
    .displayName = "tree",
});
```

Aici `player` este o unitate; `enemy` și `tree` sunt poziții împachetate în argumente unitate. Acoladele inițializează valori, mai degrabă decât să creeze blocuri de calcul independente.

[00:37:06](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=2226s) Rulați după conversie. Terminalul inspectat la [00:37:11](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=2231s), decodat la 2231.166666 de secunde, arată cea mai recentă ieșire:

```text
The distance from player to enemy is 3
The distance from player to tree is 4
```

Formula de distanță funcționează în continuare. Al doilea apel final măsoară acum jucător–copac, dând `|1 - 0| + |3 - 0| = 4`. Rulările anterioare măsurau copac–inamic și tipăreau cinci. Schimbarea perechii selectate este separată de păstrarea formulei în timp ce îi grupăm intrările.

<details>
<summary>Ce date trebuie furnizate pentru a tipări distanța către un alt obiect numit?</summary>

Furnizați o unitate care conține poziția acelui obiect și numele său de afișare. Atât calculul distanței, cât și acțiunea de tipărire rămân partajate. Valoarea grupată păstrează eticheta lângă poziția descrisă de ea.

</details>

<!-- Evidence and reconciliation decisions:
This fresh narrative preserves corrected meaning where the supplied points conflict with the recording. The coverage map routes those IDs to the corrected explanations; it must not be taken as endorsement of defective point wording.
TP-005 names the top-left object incorrectly: it is a tree. Reopened frame inspection-e067352dbc7552bc2f9058e8-e158f36e6ca96974a8efe196-51bb403732ec31e6.png, actual 70.000s, sha256 28ed4dffcf73b3e2ae7ad9cd836297a2be11fa97d00effbe6d7bf38ec0ec95b0.
TP-010 reverses the above-left relationship. The supplied primary caption gives enemy (3,2), player (1,1); with downward-positive y the player is above-left.
TP-028 merges counting cells with output: only 3 and 5 print. Reopened frame inspection-70e86006645162c28db669f7-829a56aac0a5ee053abc85d5-6c90fcd78688f3a3.png, actual 371.000s, sha256 05d84fb46faccddc9e218d796ca00b3ac7758df2d6483b0729c34cb6df1e3845.
TP-049/050 need the distinction between nested-scope shadowing and same-scope redefinition. TP-125/138/139 must not imply that struct argument order generally ceases to matter or that positional braces prevent swapped intended coordinates.
TP-151 must read int result, Position inputs, consistent with the primary caption at 1744s.
TP-176/181 misstate the text type and entity cleanup. Reopened frame inspection-dd29e4bda6ab44ae0739df89-556920dc2e9944ec2c60278d-d6982beaa25a5d25.png, actual 2111.000s, sha256 d1701ccdcb2d45a9e919ecf11cdc77680b4b874ae678829bd0bdbb7bbf2e51f8, shows Position and std::string_view. Reopened frame inspection-1ab17b72acbce81ac31ecaf2-c65cf70141c06e48119a73eb-8340037a0bbf048f.png, actual 2120.000s, sha256 5c756c3ccaeed91a5fc43436c218e6763384f1952399b937d37619e981786e92, shows player/enemy arguments, not new entity types.
New capture inspection-8ebd125d28012ab2306a284d-38ba238f4fd303a105c8c3b5-74fdd05c30718b12.png, actual 2205.000s, sha256 f7ff5c0feb0093498df581848b99c42c0db34dc982bcf95a651b182cf01b4a20, establishes the named player's Unit construction.
New capture inspection-b4aa54eea72b60cc05470ab6-62c788f4606d3836f9fe2252-5c0330de7949d338.png, actual 2225.000s, sha256 5b9319faccab730a40f7ba5a02d9c3cba1494cfa9429ace63f2f80530736016f, is unfinished editing, not final source. A follow-up inspection at [00:37:07](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=2227s), frame inspection-40228c2334c72803c9ef768e-6554406e1bb9fb32c3e2eba1-c4c2f10f5caa5332.png, actual 2227.000s, sha256 e4b4b752eac60779d7b5344cb7b5a142ad981d5363f21e01a35123c66aa288fb, shows terminal scrollback including older diagnostics and output, so it cannot establish the final source.
TP-188's successful run does not preserve the earlier second endpoint pair. Reopened frame inspection-c8fd960527a26f6f69f5f0da-d7ee873d392bba6702be13c1-0fea590930ce831a.png, actual 2231.166666s, sha256 6909dbb2537af8a0336c2d03075b14f2f82c4dd91b199f5d0fa3b8799964ce2b, establishes latest output player/enemy 3 and player/tree 4. Final calls above are explicitly reconstructed, not an exact transcription of the unfinished 2225s frame.
All frame receipts identify repository uniCourse_dataStructuresAndAlgorithms, upload 6JtlzvwhHr0, transcript sha256 a1e40177b6567a06e8994b38891d7ca6578de68c6faa38a125631928eb330b58. Frames were inspected, not published as note assets.
Retained research's claims that no note exists and that the named conflicts have never been examined are historical and superseded by the inspected current note and this run's primary-source checks. Its coordinate-drift concern is resolved by the supplied caption's explicit counterfactual at 154-176s. Its uppercase-identifier inference is not evidence of exact source spelling; these samples deliberately normalize names.
App-owned git_history returned no commits for test.cpp. The pinned doc.md was reopened and used only for its related stack explanation. The inspected function_example_1/main.cpp is an earlier void-call example, not the distance program; it cannot establish a recorded distance state. Exercise adding commits are likewise not code-state evidence. Research write scope was not granted; this comment retains the consequential reconciliation reasons.
-->

## Istoricul modificărilor de cod

Aceste legături identifică stări înregistrate ale programului, în ordinea construcției, mai degrabă decât commit-uri exacte ale depozitului.

- [00:03:55](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=235s) — Stocați coordonate separate pentru jucător și inamic și calculați distanța lor.
- [00:05:08](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=308s) — Copiați formula pentru copac, corectați referințele învechite la intermediari și verificați trei și cinci.
- [00:10:18](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=618s) — Limitați intermediarii la blocuri, păstrând rezultatele în exterior.
- [00:14:43](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=883s) — Extrageți distanța într-o funcție care întoarce `int`, cu patru parametri de coordonate.
- [00:23:50](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1430s) — Definiți `Position` și transmiteți două perechi complete de coordonate.
- [00:26:27](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=1587s) — Etichetați câmpurile în inițializatorii cu acolade.
- [00:34:09](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=2049s) — Extrageți acțiunea de tipărire `void` cu intrări de poziție și nume.
- [00:35:28](https://www.youtube.com/watch?v=6JtlzvwhHr0&t=2128s) — Grupați poziția și numele în `Unit`, convertiți apelurile și verificați perechile finale selectate.
