# Honey Company

Statische website (HTML/CSS/JS). Deze repository is de **testsite**; ze staat volledig los van BarberHB.

- `index.html`, drie dienstpagina's, `wie-zijn-wij.html`, `waarom-voor-ons-kiezen.html`, `contact.html`, `privacy.html`, `beheer.html` (beheerpaneel)
- `js/config.js`: Supabase-URL en publishable sleutel, plus reservegegevens voor contact
- `supabase/schema.sql`: tabellen en beveiliging, uitvoeren in een eigen Supabase-project

Kop en voet staan in elke pagina apart: pas ze overal aan.

## Zet live (pas na akkoord)

1. Bestanden naar de aparte live-repository.
2. `<meta name="robots" content="noindex,nofollow">` weghalen, behalve in `beheer.html`.
3. GitHub Pages aanzetten en het domein als custom domain instellen.
4. OVH: DNS-records naar GitHub Pages, en DNSSEC meteen op **Enabled**.
5. Controleren via Google DNS: `https://dns.google/query?name=DOMEIN&type=A` (Status 0, juiste IP's), ook voor `www` en type `AAAA`.
6. Pas daarna "Enforce HTTPS" aanzetten en testen via 4G/Proximus en in de Instagram-browser.

## Beeld

- `img/oplevering*.webp`: Tima Miroshnichenko via [Pexels](https://www.pexels.com/photo/group-of-people-cleaning-a-dining-room-6197108/), Pexels-licentie (gratis, ook commercieel). Werkkledij zwart gekleurd en logo digitaal op de werkkledij gezet.
- `img/ramen*.webp`: Pexels-foto 6197123, werkkledij zwart gekleurd, logo digitaal toegevoegd. Pexels-licentie.
- `img/team*.webp`: Pexels-foto 6195129, werkkledij zwart gekleurd, merklabel verwijderd, logo digitaal toegevoegd. `img/fitness*.webp`: Pexels-foto 4716814. `img/stofzuigen*.webp`: Pexels-foto 6195275, werkkledij zwart gekleurd, logo digitaal toegevoegd. Pexels-licentie.

Video bovenaan de startpagina (`video/start*.mp4`): montage van gratis Pexels-clips 6195516, 6195520, 6195524, 6195525, 6195531 en 13422071 (https://www.pexels.com/video/<nummer>/). Werkkledij digitaal zwart gemaakt, geen logo toegevoegd. Dit zijn acteurs, geen medewerkers: vervang de video bij voorkeur door eigen beelden van de klant.
