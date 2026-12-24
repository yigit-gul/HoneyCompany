{
  const $ = (i) => document.getElementById(i), HC = window.HC;
  const el = (t, a = {}, ...k) => { const e = Object.assign(document.createElement(t), a); e.append(...k); return e; };
  let klok;
  const meld = (t, fout) => { const m = $("melding"); m.textContent = t; m.classList.toggle("fout", !!fout); m.hidden = false; clearTimeout(klok); if (!fout) klok = setTimeout(() => (m.hidden = true), 4000); };
  const veld = (label, naam, waarde, extra = {}) => { const { breed, tag = "input", ...a } = extra; const l = el("label", { className: breed ? "breed" : "" }, label); l.append(el(tag, { name: naam, value: waarde ?? "", ...a })); return l; };
  const acties = (...k) => el("div", { className: "acties" }, ...k);
  const waarden = (f) => Object.fromEntries([...new FormData(f)].map(([k, v]) => [k, v.trim() || null]));

  if (!HC.supabaseUrl || !HC.supabaseKey) meld("Het beheerpaneel is nog niet gekoppeld. Vul eerst de Supabase-gegevens in js/config.js in.", true);
  else {
    const db = supabase.createClient(HC.supabaseUrl, HC.supabaseKey);
    // Wijzigingen vragen altijd de rij terug: 0 rijen betekent dat er niets bewaard is.
    const doe = async (vraag, goed) => {
      const { data, error } = await vraag;
      if (error || (goed && !data?.length)) { meld("Niet gelukt: " + (error?.message || "geen toegang. Meld u opnieuw aan."), true); return null; }
      if (goed) meld(goed);
      return data;
    };

    const laadAanvragen = async () => {
      const r = await doe(db.from("aanvragen").select("*").order("aangemaakt", { ascending: false }).limit(200)); if (!r) return;
      $("aanvragen").replaceChildren(...(r.length ? r.map((a) => el("article", { className: "kaart" + (a.behandeld ? " klaar" : "") },
        el("h3", { textContent: [a.naam, a.bedrijf].filter(Boolean).join(", ") }),
        el("p", { textContent: [new Date(a.aangemaakt).toLocaleString("nl-BE", { dateStyle: "medium", timeStyle: "short" }), a.dienst, a.gemeente, a.oppervlakte && a.oppervlakte + " m²"].filter(Boolean).join(" · ") }),
        el("p", {}, el("a", { href: "tel:" + a.telefoon.replace(/[^\d+]/g, ""), textContent: a.telefoon }), " · ", el("a", { href: "mailto:" + encodeURIComponent(a.email), textContent: a.email })),
        el("p", { textContent: a.bericht || "" }),
        acties(
          el("button", { className: "btn", textContent: a.behandeld ? "Terug openzetten" : "Behandeld", onclick: async () => { if (await doe(db.from("aanvragen").update({ behandeld: !a.behandeld }).eq("id", a.id).select("id"), "Bewaard.")) laadAanvragen(); } }),
          el("button", { className: "btn weg", textContent: "Verwijderen", onclick: async () => { if (confirm("Aanvraag van " + a.naam + " verwijderen?") && await doe(db.from("aanvragen").delete().eq("id", a.id).select("id"), "Verwijderd.")) laadAanvragen(); } }))))
        : [el("p", { textContent: "Nog geen aanvragen." })]));
    };

    const dienstForm = (d) => {
      const vink = el("input", { type: "checkbox", checked: d.actief });
      const f = el("form", {},
        veld("Naam", "naam", d.naam, { required: true }), veld("Prijs", "prijs", d.prijs, { placeholder: "bv. vanaf € 35 per uur" }),
        veld("Duur", "duur", d.duur), veld("Volgorde", "volgorde", d.volgorde, { type: "number" }),
        veld("Omschrijving", "omschrijving", d.omschrijving, { tag: "textarea", breed: true }),
        el("label", { className: "vink breed" }, vink, "Tonen op de website"));
      f.append(acties(el("button", { className: "btn", textContent: "Bewaren" }), el("button", { type: "button", className: "btn weg", textContent: "Verwijderen", onclick: async () => {
        if (!d.id) return f.remove();
        if (confirm(d.naam + " verwijderen?") && await doe(db.from("diensten").delete().eq("id", d.id).select("id"), "Verwijderd.")) f.remove();
      } })));
      f.onsubmit = async (e) => {
        e.preventDefault();
        const w = { ...waarden(f), actief: vink.checked }; w.volgorde = Number(w.volgorde) || 0;
        const r = await doe(d.id ? db.from("diensten").update(w).eq("id", d.id).select() : db.from("diensten").insert(w).select(), "Bewaard.");
        if (r) d = r[0];
      };
      return f;
    };

    const laad = async () => {
      laadAanvragen();
      const [ds, us, is] = await Promise.all([doe(db.from("diensten").select("*").order("volgorde").order("id")), doe(db.from("openingsuren").select("*").order("dag")), doe(db.from("instellingen").select("*").eq("id", 1))]);
      if (ds) $("diensten").replaceChildren(...ds.map(dienstForm));
      if (us) {
        const n = ["Maandag", "Dinsdag", "Woensdag", "Donderdag", "Vrijdag", "Zaterdag", "Zondag"], f = $("uren");
        f.replaceChildren(...us.map((u) => el("div", { className: "dag" }, n[u.dag - 1],
          el("input", { type: "time", name: "o" + u.dag, value: u.open_om?.slice(0, 5) || "", ariaLabel: n[u.dag - 1] + " open" }),
          el("input", { type: "time", name: "s" + u.dag, value: u.sluit_om?.slice(0, 5) || "", ariaLabel: n[u.dag - 1] + " gesloten vanaf" }))), acties(el("button", { className: "btn", textContent: "Bewaren" })));
        f.onsubmit = async (e) => {
          e.preventDefault(); const w = waarden(f);
          const half = us.find((u) => !w["o" + u.dag] !== !w["s" + u.dag]);
          if (half) return meld(n[half.dag - 1] + ": vul beide uren in of laat beide leeg.", true);
          for (const u of us) if (!await doe(db.from("openingsuren").update({ open_om: w["o" + u.dag], sluit_om: w["s" + u.dag] }).eq("dag", u.dag).select("dag"), "Openingsuren bewaard.")) return;
        };
      }
      if (is?.[0]) {
        const f = $("contact"), i = is[0];
        f.replaceChildren(...[["Telefoon", "telefoon"], ["WhatsApp", "whatsapp"], ["E-mail", "email"], ["Adres", "adres"], ["Instagram", "instagram"], ["Btw-nummer", "btw"]].map(([l, k]) => veld(l, k, i[k])), acties(el("button", { className: "btn", textContent: "Bewaren" })));
        f.onsubmit = (e) => { e.preventDefault(); doe(db.from("instellingen").update(waarden(f)).eq("id", 1).select("id"), "Contactgegevens bewaard."); };
      }
    };

    const toon = async (s) => {
      let ok = false;
      if (s) { const { data } = await db.rpc("is_beheerder"); ok = data === true; if (!ok) meld("Dit account heeft geen toegang tot het beheer.", true); }
      $("login").hidden = ok; $("paneel").hidden = !ok; $("uit").hidden = !s;
      if (ok) { $("melding").hidden = true; laad(); }
    };
    $("nieuw").onclick = () => $("diensten").append(dienstForm({ naam: "", volgorde: 0, actief: true }));
    $("uit").onclick = async () => { await db.auth.signOut(); toon(null); };
    $("login").onsubmit = async (e) => {
      e.preventDefault();
      const { data, error } = await db.auth.signInWithPassword({ email: $("lm").value, password: $("lw").value });
      if (error) return meld("Aanmelden mislukt. Controleer e-mail en wachtwoord.", true);
      $("lw").value = ""; toon(data.session);
    };
    db.auth.getSession().then(({ data }) => toon(data.session));
  }
}
