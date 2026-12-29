/* Le côté cuisine, pour la démonstration. Les vraies commandes du site arrivent ici,
   et faire avancer un ticket fait avancer le suivi du client, même dans un autre onglet. */
(function () {
  const zone = document.getElementById('contenuCuisine');
  const COLONNES = [
    { nom: 'À préparer', icone: 'fa-solid fa-receipt', action: 'Lancer la cuisson', vide: 'Aucune commande qui attend.' },
    { nom: 'En cuisine', icone: 'fa-solid fa-fire-burner', action: 'Donner au livreur', vide: 'Rien sur le feu.' },
    { nom: 'En route', icone: 'fa-solid fa-motorcycle', action: 'Marquer livrée', vide: 'Aucune moto sur la route.' }
  ];

  // trois tickets d'exemple pour que l'écran ne soit pas vide, ils n'avancent pas tout seuls
  function exemples() {
    const creer = (numero, nom, commune, etape, lignes) => ({
      numero, nom, commune, exemple: true, date: Date.now(), delai: CONFIG.zones.find(z => z.nom === commune).delai,
      rythme: { base: ETAPES_SUIVI[etape].part, depuis: 0, duree: 1, pause: true },
      lignes: lignes.map(([id, quantite, note]) => ({ id, quantite, note: note || '', nom: trouverPlat(id).nom }))
    });
    return [
      creer('EX-001', 'Awa', 'Cocody', 0, [['garba', 2, 'bien pimenté'], ['bissap', 2]]),
      creer('EX-002', 'Koffi', 'Marcory', 1, [['kedjenou', 1], ['foutou', 1]]),
      creer('EX-003', 'Mariam', 'Yopougon', 2, [['alloco-poulet', 3], ['gingembre', 1]])
    ];
  }

  let listeExemples = lire('exemplesCuisine', null);
  if (!listeExemples) { listeExemples = exemples(); ecrire('exemplesCuisine', listeExemples); }

  const toutes = () => [...Commandes.toutes(), ...listeExemples];

  function htmlTicket(c, etape) {
    return `
      <li class="ticket-cuisine ${c.exemple ? 'ticket-exemple' : ''}" data-numero="${c.numero}">
        <p class="ticket-cuisine-haut"><strong>${c.numero}</strong>${c.exemple ? '<span class="etiquette-exemple">Exemple</span>' : `<span>${heureAbidjan(c.date)}</span>`}</p>
        <ul>${c.lignes.map(l => `<li><b>${l.quantite} ×</b> ${echapper(l.nom)}${l.note ? `<small>« ${echapper(l.note)} »</small>` : ''}</li>`).join('')}</ul>
        <p class="ticket-cuisine-client"><i class="fa-solid fa-location-dot" aria-hidden="true"></i> ${echapper(c.nom)}, ${echapper(c.commune)}</p>
        ${etape < 3 ? `<button class="bouton bouton-principal bouton-large" data-avancer="${c.numero}">${COLONNES[etape].action} <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></button>`
          : `<p class="ticket-cuisine-note">${c.note ? htmlPiments(c.note) : 'Pas encore de note'}</p>`}
      </li>`;
  }

  let empreinte = '';
  function rendre(force) {
    const commandes = toutes().map(c => ({ c, etape: etapeCommande(c) }));
    const nouvelle = JSON.stringify(commandes.map(({ c, etape }) => [c.numero, etape, c.note]));
    if (!force && nouvelle === empreinte) return;
    empreinte = nouvelle;
    const livrees = commandes.filter(x => x.etape === 3);
    const enCours = commandes.length - livrees.length;
    const dont = liste => { const n = liste.filter(x => x.c.exemple).length; return n ? `, dont ${n} exemple${n > 1 ? 's' : ''}` : ''; };
    const moyenne = commandes.length ? Math.round(commandes.reduce((t, { c }) => t + (bornesDelai(c.delai).min + bornesDelai(c.delai).max) / 2, 0) / commandes.length) : 0;
    document.getElementById('compteursCuisine').innerHTML = `
      <div><dd>${enCours}</dd><dt>en cours${dont(commandes.filter(x => x.etape < 3))}</dt></div>
      <div><dd>${livrees.length}</dd><dt>livrée${livrees.length > 1 ? 's' : ''}${dont(livrees)}</dt></div>
      <div><dd>${moyenne} min</dd><dt>temps moyen simulé</dt></div>`;
    zone.innerHTML = `
      <div class="colonnes-cuisine">
        ${COLONNES.map((col, i) => {
          const liste = commandes.filter(x => x.etape === i);
          return `<section class="colonne-cuisine" aria-labelledby="colonne-${i}">
            <h2 id="colonne-${i}"><i class="${col.icone}" aria-hidden="true"></i> ${col.nom} <span>${liste.length}</span></h2>
            ${liste.length ? `<ul class="pile-tickets">${liste.map(x => htmlTicket(x.c, i)).join('')}</ul>` : `<p class="colonne-vide">${col.vide}</p>`}
          </section>`;
        }).join('')}
      </div>
      ${livrees.length ? `<section class="livrees-cuisine" aria-labelledby="titreLivrees"><h2 id="titreLivrees"><i class="fa-solid fa-house-circle-check" aria-hidden="true"></i> Livrées</h2>
        <ul class="pile-tickets pile-large">${livrees.slice(0, 9).map(x => htmlTicket(x.c, 3)).join('')}</ul></section>` : ''}`;
  }

  zone.addEventListener('click', e => {
    const bouton = e.target.closest('[data-avancer]');
    if (!bouton) return;
    const numero = bouton.dataset.avancer;
    const exemple = listeExemples.find(c => c.numero === numero);
    const commande = exemple || Commandes.trouver(numero);
    const suivante = Math.min(3, etapeCommande(commande) + 1);
    if (exemple) { exemple.rythme.base = ETAPES_SUIVI[suivante].part; ecrire('exemplesCuisine', listeExemples); }
    else Commandes.passerEtape(numero, suivante);
    const refaire = () => {
      rendre(true);
      (zone.querySelector(`[data-avancer="${numero}"]`) || document.getElementById('annonceCuisine')).focus({ preventScroll: true });
    };
    if (document.startViewTransition && !mouvementReduit) {
      zone.querySelector(`[data-numero="${numero}"]`).style.viewTransitionName = 'ticket-qui-bouge';
      document.startViewTransition(() => { refaire(); const t = zone.querySelector(`[data-numero="${numero}"]`); if (t) t.style.viewTransitionName = 'ticket-qui-bouge'; })
        .finished.then(() => { const t = zone.querySelector(`[data-numero="${numero}"]`); if (t) t.style.viewTransitionName = ''; });
    } else refaire();
    document.getElementById('annonceCuisine').textContent = `${numero} : ${ETAPES_SUIVI[suivante].nom}`;
  });

  document.getElementById('remettreExemples').addEventListener('click', () => {
    listeExemples = exemples();
    ecrire('exemplesCuisine', listeExemples);
    rendre(true);
    toast('Les trois tickets d\'exemple sont revenus');
  });

  rendre(true);
  // les commandes avancent avec le temps, et elles peuvent changer dans un autre onglet
  window.setInterval(() => rendre(false), 1000);
  window.addEventListener('storage', e => { if (e.key === 'gf.commandes') rendre(false); });
})();
