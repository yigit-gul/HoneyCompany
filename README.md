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
- `img/dweilen*.webp`: [Unsplash](https://unsplash.com/s/photos/professional-cleaner), foto-id 1669101602108-fa5ba89507ee, Unsplash-licentie.
- `img/team*.webp`: Pexels-foto 6195129, werkkledij zwart gekleurd, merklabel verwijderd, logo digitaal toegevoegd. `img/fitness*.webp`: Pexels-foto 4716814. `img/stofzuigen*.webp`: Pexels-foto 6195275, werkkledij zwart gekleurd, logo digitaal toegevoegd. Pexels-licentie.
