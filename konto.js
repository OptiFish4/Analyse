/* OptiFish4 – Konto (Anmeldung ueber Supabase Auth, ohne Bibliothek).
   Es wird nur der oeffentliche Schluessel aus config.js benutzt (CFG.url, CFG.anon). Passwoerter werden nie gespeichert,
   nur die Sitzung (Zugriffs- und Erneuerungstoken) liegt im localStorage dieses Browsers. */
(function () {
  "use strict";
  const CFG = window.RF4_CONFIG || {};
  const KEY = "optifish4_sitzung";
  const FEHLER = {
    "Invalid login credentials": "E-Mail oder Passwort stimmt nicht.",
    "Email not confirmed": "Die E-Mail-Adresse ist noch nicht bestätigt. Bitte den Link in der Bestätigungsmail anklicken (auch im Spam-Ordner nachsehen).",
    "User already registered": "Diese E-Mail-Adresse ist schon registriert.",
    "Password should be at least 6 characters": "Das Passwort ist zu kurz.",
    "New password should be different from the old password.": "Das neue Passwort muss sich vom alten unterscheiden.",
    "Unable to validate email address: invalid format": "Die E-Mail-Adresse ist ungültig.",
    "Signup requires a valid password": "Bitte ein gültiges Passwort eingeben.",
    "captcha verification process failed": "Die Sicherheitsprüfung ist fehlgeschlagen. Bitte noch einmal versuchen.",
    "Benutzername nicht verfuegbar": "Dieser Benutzername ist nicht verfügbar.",
    "nicht angemeldet": "Du bist nicht angemeldet."
  };
  function deutsch(m) {
    m = String(m || "");
    for (const k in FEHLER) if (m.indexOf(k) >= 0) return FEHLER[k];
    if (/rate limit|too many|over_email_send_rate_limit|security purposes/i.test(m)) return "Zu viele Versuche in kurzer Zeit. Bitte ein paar Minuten warten.";
    if (/weak|pwned|leaked|compromised/i.test(m)) return "Dieses Passwort ist zu schwach oder aus Datenlecks bekannt. Bitte ein anderes wählen.";
    return m || "Unbekannter Fehler.";
  }
  function lesen() { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch (_) { return null; } }
  function schreiben(s) { try { if (s) localStorage.setItem(KEY, JSON.stringify(s)); else localStorage.removeItem(KEY); } catch (_) {} }
  function aus(antwort) {   // Antwort von /token oder Hash-Parameter -> gespeicherte Sitzung
    const a = antwort || {};
    if (!a.access_token) return null;
    return {
      access_token: a.access_token, refresh_token: a.refresh_token,
      expires_at: a.expires_at || Math.floor(Date.now() / 1000) + (+a.expires_in || 3600),
      user: a.user || (lesen() || {}).user || null
    };
  }
  async function anfrage(pfad, opt) {
    opt = opt || {};
    const h = { apikey: CFG.anon, "Content-Type": "application/json" };
    if (opt.token) h.Authorization = "Bearer " + opt.token; else h.Authorization = "Bearer " + CFG.anon;
    let r;
    try {
      r = await fetch(CFG.url + pfad, { method: opt.methode || "POST", headers: h, body: opt.body ? JSON.stringify(opt.body) : undefined });
    } catch (e) { throw new Error("Keine Verbindung zum Server."); }
    let d = null; const text = await r.text(); try { d = text ? JSON.parse(text) : null; } catch (_) { d = { message: text }; }
    if (!r.ok) {
      const m = (d && (d.msg || d.message || d.error_description || d.error)) || ("HTTP " + r.status);
      const e = new Error(deutsch(m)); e.status = r.status; e.roh = m; throw e;
    }
    return d;
  }
  async function erneuern(s) {
    const d = await anfrage("/auth/v1/token?grant_type=refresh_token", { body: { refresh_token: s.refresh_token } });
    const n = aus(d); schreiben(n); return n;
  }
  /* Gueltige Sitzung oder null (erneuert das Token, wenn es bald ablaeuft). */
  async function sitzung() {
    let s = lesen(); if (!s) return null;
    if (s.expires_at - 60 > Date.now() / 1000) return s;
    try { return await erneuern(s); } catch (e) { if (e.status >= 400 && e.status < 500) schreiben(null); return null; }
  }
  /* Nach dem Klick auf einen Link in einer Mail steckt die Sitzung im #-Teil der Adresse. */
  function hashLesen() {
    const h = location.hash.replace(/^#/, ""); if (!h) return null;
    const p = new URLSearchParams(h);
    if (p.get("error")) return { fehler: deutsch(p.get("error_description") || p.get("error")), code: p.get("error_code") || "" };
    if (p.get("access_token")) {
      const s = aus({ access_token: p.get("access_token"), refresh_token: p.get("refresh_token"), expires_in: p.get("expires_in"), expires_at: p.get("expires_at") });
      const typ = p.get("type") || "";
      history.replaceState(null, "", location.pathname + location.search);
      return { sitzung: s, typ: typ };
    }
    return null;
  }
  async function benutzerHolen(s) {   // E-Mail und ID zur Sitzung
    const u = await anfrage("/auth/v1/user", { methode: "GET", token: s.access_token });
    s.user = u; schreiben(s); return u;
  }
  function zurueck() { return location.origin + location.pathname.replace(/[^/]*$/, "") + "konto.html"; }
  const K = {
    konfiguriert: !!(CFG.url && CFG.anon),
    lesen, sitzung, hashLesen, deutsch, benutzerHolen,
    async registrieren(email, passwort, benutzername, captcha) {
      const body = { email, password: passwort, data: { benutzername, einwilligung: true } };
      if (captcha) body.gotrue_meta_security = { captcha_token: captcha };
      const d = await anfrage("/auth/v1/signup?redirect_to=" + encodeURIComponent(zurueck()), { body });
      if (d && d.access_token) { const s = aus(d); schreiben(s); return { sofort: true }; }   // E-Mail-Bestaetigung ist aus
      return { sofort: false };
    },
    async anmelden(email, passwort, captcha) {
      const body = { email, password: passwort };
      if (captcha) body.gotrue_meta_security = { captcha_token: captcha };
      const d = await anfrage("/auth/v1/token?grant_type=password", { body });
      const s = aus(d); schreiben(s); return s;
    },
    async abmelden() {
      const s = lesen(); schreiben(null);
      if (s) { try { await anfrage("/auth/v1/logout", { token: s.access_token }); } catch (_) {} }
    },
    async passwortVergessen(email, captcha) {
      const body = { email }; if (captcha) body.gotrue_meta_security = { captcha_token: captcha };
      await anfrage("/auth/v1/recover?redirect_to=" + encodeURIComponent(zurueck()), { body });
    },
    async passwortSetzen(passwort) {
      const s = await sitzung(); if (!s) throw new Error("Du bist nicht angemeldet.");
      await anfrage("/auth/v1/user", { methode: "PUT", token: s.access_token, body: { password: passwort } });
    },
    async benutzernameFrei(name) {
      const d = await anfrage("/rest/v1/rpc/benutzername_frei", { body: { name } }); return d === true;
    },
    async profil() {
      const s = await sitzung(); if (!s) return null;
      const u = s.user && s.user.id ? s.user : await benutzerHolen(s);
      const d = await anfrage("/rest/v1/profile?select=benutzername,gesperrt&user_id=eq." + u.id, { methode: "GET", token: s.access_token });
      return { email: u.email, id: u.id, benutzername: d && d[0] ? d[0].benutzername : null, gesperrt: !!(d && d[0] && d[0].gesperrt) };
    },
    async benutzernameAendern(neu) {
      const s = await sitzung(); if (!s) throw new Error("Du bist nicht angemeldet.");
      await anfrage("/rest/v1/rpc/benutzername_aendern", { token: s.access_token, body: { neu } });
    },
    async kontoLoeschen() {
      const s = await sitzung(); if (!s) throw new Error("Du bist nicht angemeldet.");
      await anfrage("/rest/v1/rpc/konto_loeschen", { token: s.access_token, body: {} });
      schreiben(null);
    }
  };
  window.KONTO = K;
})();
