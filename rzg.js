/* RZG: welche Themen sind freigeschaltet? Schüler lesen ohne Login. */
window.RZG = (() => {
  const CONFIG = {
    apiKey: "AIzaSyBHHhgjAvY0D0trm2IMxauhFp-ssw9ooz4",
    authDomain: "zufallsgenerator-209f3.firebaseapp.com",
    projectId: "zufallsgenerator-209f3",
    appId: "1:274439019701:web:b90892c5745657e39972fc"
  };
  /* [Kennung, Name, Fach, Standard] – der Standard gilt, solange nichts gespeichert ist */
  const TOPICS = [
    ['storm', 'Wirbelsturm', 'Geografie', true],
    ['tsunami', 'Tsunami', 'Geografie', true],
    ['vulkan', 'Vulkanausbruch', 'Geografie', true],
    ['beben', 'Erdbeben', 'Geografie', true],
    ['flut', 'Hochwasser', 'Geografie', true],
    ['mur', 'Murgang', 'Geografie', true],
    ['stein', 'Steinschlag', 'Geografie', true],
    ['platten', 'Plattengrenzen', 'Geografie', true],
    ['zeitstrahl', 'Zeitstrahl 1760 bis 1914', 'Geschichte', false],
    ['film', 'Film: Weg in den Ersten Weltkrieg', 'Geschichte', false]
  ];
  const URL_ = `https://firestore.googleapis.com/v1/projects/${CONFIG.projectId}/databases/(default)/documents/rzgConfig/visibility?key=${CONFIG.apiKey}`;
  const defaults = () => Object.fromEntries(TOPICS.map(t => [t[0], t[3]]));
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} }
  };
  const preview = () => new URLSearchParams(location.search).has('vorschau') && store.get('rzgTeacher') === '1';

  async function load() {
    if (preview()) return Object.fromEntries(TOPICS.map(t => [t[0], true]));
    const v = defaults();
    try {
      const c = new AbortController(); setTimeout(() => c.abort(), 6000);
      const r = await fetch(URL_, { cache: 'no-store', signal: c.signal });
      if (r.status === 404) return v;
      if (!r.ok) throw new Error(r.status);
      const f = (await r.json()).fields || {};
      for (const k in v) if (f[k] && typeof f[k].booleanValue === 'boolean') v[k] = f[k].booleanValue;
      store.set('rzgVis', JSON.stringify(v));
      return v;
    } catch (e) {
      try { return Object.assign(v, JSON.parse(store.get('rzgVis'))); } catch (_) { return v; }
    }
  }
  /* ruft cb beim Laden, alle 30 Sekunden und beim Zurückkehren auf die Seite auf */
  function watch(cb) {
    const run = () => load().then(cb);
    run();
    setInterval(() => { if (!document.hidden) run(); }, 30000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) run(); });
  }
  /* Sperrbildschirm für eine ganze Seite; isOpen(v) entscheidet */
  function gate(isOpen) {
    const g = document.getElementById('rzgGate');
    watch(v => {
      const open = isOpen(v);
      g.style.display = open ? 'none' : 'flex';
      if (!open) g.querySelector('p').textContent = 'Dieses Thema ist noch nicht freigeschaltet.';
    });
  }
  return { CONFIG, TOPICS, defaults, store, preview, load, watch, gate };
})();
