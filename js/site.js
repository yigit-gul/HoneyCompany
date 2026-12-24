{
  const HC = window.HC, aan = !!(HC.supabaseUrl && HC.supabaseKey);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (t, tekst, a = {}) => { const e = document.createElement(t); if (tekst) e.textContent = tekst; Object.assign(e, a); return e; };
  const api = async (pad, opt = {}) => {
    const r = await fetch(`${HC.supabaseUrl}/rest/v1/${pad}`, { ...opt, signal: AbortSignal.timeout(10000), headers: { apikey: HC.supabaseKey, "Content-Type": "application/json", ...opt.headers } });
    if (!r.ok) throw new Error(`Supabase ${r.status}`);
    return r;
  };
  let info = { ...HC.instellingen };

  // Wie de site opent of ververst, begint altijd bovenaan. Links binnen de site en de terugknop werken gewoon.
  const komst = performance.getEntriesByType("navigation")[0]?.type;
  if (komst === "reload" || (komst === "navigate" && !document.referrer.startsWith(location.origin + "/"))) {
    history.scrollRestoration = "manual";
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
    const boven = () => scrollTo({ top: 0, behavior: "instant" });
    boven();
    addEventListener("load", () => { boven(); requestAnimationFrame(boven); setTimeout(() => { history.scrollRestoration = "auto"; }, 300); }, { once: true });
  }

  // Menu
  const knop = document.getElementById("menuknop"), menu = document.getElementById("menu");
  const zet = (o) => { menu.classList.toggle("open", o); knop.setAttribute("aria-expanded", o); knop.textContent = o ? "Sluiten" : "Menu"; };
  knop.addEventListener("click", () => zet(!menu.classList.contains("open")));
  menu.addEventListener("click", (e) => e.target.closest("a") && zet(false));
  const dk = document.getElementById("dienstenknop"), sub = dk.parentElement;
  const klap = (o) => { sub.classList.toggle("open", o); dk.setAttribute("aria-expanded", o); };
  dk.addEventListener("click", () => klap(!sub.classList.contains("open")));
  addEventListener("click", (e) => { if (!sub.contains(e.target)) klap(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && sub.classList.contains("open")) { klap(false); dk.focus(); } });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && menu.classList.contains("open")) { zet(false); knop.focus(); } });

  // Contactgegevens: alleen tonen wat ingevuld is
  const cijfers = (s) => s.replace(/\D/g, "").replace(/^00/, "").replace(/^0/, "32");
  const toonContact = () => {
    const l = [];
    if (info.telefoon) l.push(["Bel " + info.telefoon, "tel:+" + cijfers(info.telefoon), "Bellen"]);
    if (info.whatsapp) l.push(["WhatsApp " + info.whatsapp, "https://wa.me/" + cijfers(info.whatsapp), "WhatsApp"]);
    if (info.email) l.push([info.email, "mailto:" + info.email]);
    if (info.instagram) l.push(["Instagram", "https://www.instagram.com/" + encodeURIComponent(info.instagram.replace(/^@|^https?:\/\/(www\.)?instagram\.com\/|\/$/g, "")) + "/"]);
    if (!l.length && !info.adres) return;
    $$("[data-contact]").forEach((d) => {
      d.replaceChildren(...l.map(([t, href]) => el("a", t, { href })));
      if (info.adres) d.append(el("p", info.adres));
    });
    $$("[data-btw]").forEach((d) => (d.textContent = info.btw ? "BTW " + info.btw : ""));
    const bel = l.filter((x) => x[2]), balk = document.querySelector("[data-belbalk]");
    balk.replaceChildren(...bel.map(([, href, t]) => el("a", t, { href, className: "btn" })));
    balk.hidden = !bel.length;
  };
  toonContact();

  if (aan) {
    api("instellingen?select=*&id=eq.1").then((r) => r.json()).then(([r]) => {
      if (r) for (const k in r) if (r[k]) info[k] = r[k];
      toonContact();
    }).catch(console.warn);
    api("openingsuren?select=*&order=dag").then((r) => r.json()).then((rijen) => {
      const dagen = ["Maandag", "Dinsdag", "Woensdag", "Donderdag", "Vrijdag", "Zaterdag", "Zondag"];
      if (!rijen.some((r) => r.open_om)) return;
      $$("[data-uren]").forEach((u) => {
        u.querySelector("dl").replaceChildren(...rijen.map((r) => {
          const d = el("div");
          d.append(el("dt", dagen[r.dag - 1]), el("dd", r.open_om && r.sluit_om ? `${r.open_om.slice(0, 5)} - ${r.sluit_om.slice(0, 5)}` : "Gesloten"));
          return d;
        }));
        u.hidden = false;
      });
    }).catch(console.warn);
    const p = document.querySelector("[data-diensten]");
    if (p) api("diensten?select=*&actief=eq.true&order=volgorde,id").then((r) => r.json()).then((rijen) => {
      if (!rijen.length) return;
      p.querySelector(".lijst").replaceChildren(...rijen.map((r) => {
        const d = el("div");
        d.append(el("strong", r.naam), el("b", [r.prijs || "Op offerte", r.duur].filter(Boolean).join(", ")));
        if (r.omschrijving) d.append(el("p", r.omschrijving));
        return d;
      }));
      p.hidden = false;
    }).catch(console.warn);
  }

  // De beweging bovenaan start pas als de foto geladen is (de pagina zelf wacht hoogstens 2,5 seconden)
  const html = document.documentElement, foto = document.querySelector(".beeld");
  const start = () => requestAnimationFrame(() => requestAnimationFrame(() => html.classList.remove("laadt")));
  if (foto) foto.decode().then(start, start); else start();
  // Terug via de terugknop: speel opnieuw
  addEventListener("pageshow", (e) => { if (e.persisted) { html.classList.add("laadt"); start(); } });

  // Video bovenaan de startpagina: niet bij "minder beweging" of databesparing, wel altijd te pauzeren
  const film = document.querySelector(".doek video"), pauze = document.getElementById("pauze");
  if (film && !matchMedia("(prefers-reduced-motion: reduce)").matches && !navigator.connection?.saveData) {
    film.muted = true;
    film.src = innerWidth > 700 ? film.dataset.groot : film.dataset.klein;
    film.addEventListener("playing", () => { film.classList.add("speelt"); pauze.hidden = false; }, { once: true });
    const speel = () => film.play().catch(() => { pauze.hidden = false; toon(); });
    const toon = () => { pauze.classList.toggle("stil", film.paused); pauze.setAttribute("aria-label", film.paused ? "Video afspelen" : "Video pauzeren"); };
    film.addEventListener("play", toon); film.addEventListener("pause", toon);
    let gestopt = false;
    pauze.addEventListener("click", () => { gestopt = !film.paused; if (gestopt) film.pause(); else speel(); });
    // Buiten beeld staat de video stil, dat spaart batterij
    new IntersectionObserver(([e]) => { if (!e.isIntersecting) film.pause(); else if (!gestopt) speel(); }).observe(film);
  }

  // Beweging bij het scrollen (niet als de bezoeker minder beweging wil)
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const tel = (e) => {
      const n = parseInt(e.dataset.tel, 10), rest = e.dataset.tel.slice(String(n).length), t0 = performance.now();
      const stap = (t) => {
        const d = Math.min(Math.max((t - t0) / 1300, 0), 1);
        e.textContent = Math.round(n * (1 - (1 - d) ** 3)) + rest;
        if (d < 1) requestAnimationFrame(stap);
      };
      requestAnimationFrame(stap);
    };
    const kijk = new IntersectionObserver((rijen) => rijen.forEach(({ isIntersecting, target: e }) => {
      if (!isIntersecting) return;
      kijk.unobserve(e);
      e.classList.replace("wacht", "toon");
      $$("[data-tel]", e).forEach(tel);
    }), { rootMargin: "0px 0px -8% 0px" });
    $$(".cijfers strong").forEach((e) => { if (/^\d+\+?$/.test(e.textContent)) e.dataset.tel = e.textContent; });
    $$("main>section:not(.hero) h2,.cijfers>div,.kaarten article,.werk li,.blok>*,.redenen article,.uitleg dl>div,.links a,.tags li,.vragen li").forEach((e) => {
      if (e.closest(".offerte,.tekstpagina") || e.parentElement.closest(".wacht")) return;
      const nr = [...e.parentElement.children].filter((x) => x.tagName === e.tagName).indexOf(e);
      e.style.setProperty("--d", Math.min(nr, 6) * 0.09 + "s");
      e.classList.add("wacht");
      kijk.observe(e);
    });
  }

  // Offerteformulier
  const f = document.getElementById("aanvraag");
  if (f) {
    // De vaste knop verdwijnt zolang het formulier in beeld is, zodat hij niets bedekt.
    const zweef = document.getElementById("zweef");
    new IntersectionObserver(([e]) => zweef.classList.toggle("weg", e.isIntersecting)).observe(f);
    const m = f.querySelector(".melding"), b = f.querySelector("button");
    const meld = (t, fout) => { m.textContent = t; m.classList.toggle("fout", !!fout); m.hidden = false; };
    f.addEventListener("input", (e) => e.target.removeAttribute("aria-invalid"));
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fout = [...f.elements].filter((x) => x.willValidate && !x.checkValidity());
      fout.forEach((x) => x.setAttribute("aria-invalid", "true"));
      if (fout.length) { fout[0].focus(); return meld("Vul uw naam, telefoon en een geldig e-mailadres in.", true); }
      const d = Object.fromEntries([...new FormData(f)].map(([k, v]) => [k, v.trim()]));
      if (d.website) return; // robot
      delete d.website;
      if (!aan) return meld("Dit is de testsite. Het formulier is nog niet gekoppeld, uw aanvraag is niet verstuurd.", true);
      b.disabled = true;
      try {
        await api("aanvragen", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify(d) });
        f.reset();
        meld("Bedankt, uw aanvraag is ontvangen. Wij nemen contact met u op.");
      } catch (err) {
        console.warn(err);
        meld("Versturen is niet gelukt. Probeer het opnieuw" + (info.telefoon ? ` of bel ${info.telefoon}.` : "."), true);
      } finally { b.disabled = false; }
    });
  }
}
