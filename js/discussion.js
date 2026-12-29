/* La discussion de démonstration, à la place d'un vrai WhatsApp.
   Personne ne répond derrière : les réponses sont calculées avec les données du site. */
(function () {
  const QUESTIONS = [
    { id: 'commande', texte: 'Où est ma commande ?' },
    { id: 'horaires', texte: 'Vous êtes ouverts ?' },
    { id: 'livraison', texte: 'Livraison chez moi ?' },
    { id: 'paiement', texte: 'Comment payer ?' },
    { id: 'evenement', texte: 'Commande pour un événement' }
  ];
  const minutesTexte = delai => `${bornesDelai(delai).min} à ${bornesDelai(delai).max} min`;
  let avant = null;

  const REPONSES = {
    commande() {
      const commande = Commandes.duCompte()[0];
      if (!commande) return 'Tu n\'as pas encore de commande ici. Choisis un plat et je te suis jusqu\'à ta porte !';
      const etape = etapeCommande(commande);
      const suite = etape === 3 ? 'Bon appétit !' : `${texteArrivee(commande)}.`;
      return `Commande <strong>${commande.numero}</strong> : ${ETAPES_SUIVI[etape].nom.toLowerCase()}. ${suite}
        <a href="${chemin('Outils_site/commande.html')}?numero=${commande.numero}">Voir la moto sur la carte</a>`;
    },
    horaires() {
      const heure = texte => heureCourte(minutesDuJour(texte));
      return `${etatMaquis().texte}. Le maquis tourne tous les jours de ${heure(CONFIG.ouverture.ouvre)} à ${heure(CONFIG.ouverture.ferme)}, dernière commande à ${heure(CONFIG.ouverture.derniereCommande)}.`;
    },
    livraison() {
      const zone = zoneChoisie();
      if (!zone) return `On livre ${CONFIG.zones.length} communes. Écris-moi le nom de la tienne, par exemple « Yopougon ».`;
      return REPONSES.zone(zone);
    },
    zone(zone) {
      const offerte = CONFIG.livraisonGratuiteDes ? ` Et c'est offert dès ${formaterPrix(CONFIG.livraisonGratuiteDes)}.` : '';
      return `${zone.nom} : ${minutesTexte(zone.delai)}, livraison à ${formaterPrix(zone.frais)}.${offerte}`;
    },
    paiement() {
      return `Tu peux choisir : ${CONFIG.paiements.map(p => p.nom).join(', ')}. Ici le paiement est simulé, aucun argent ne bouge.`;
    },
    evenement() {
      const exemple = trouverPlat('garba');
      return `Anniversaire, baptême, réunion : mets les quantités dans le panier, jusqu'à 99 par plat. Par exemple 30 ${exemple.nom} font ${formaterPrix(exemple.prix * 30)}.
        <a href="${chemin('services_pr/menu_local.html')}">Voir les plats</a>`;
    },
    inconnu() {
      return 'Je suis une réponse automatique, je n\'ai pas compris. Essaie le nom d\'un plat, d\'une commune, ou une question juste en dessous.';
    }
  };

  // on cherche des mots simples dans ce que la personne écrit
  function repondre(texte) {
    const t = sansAccents(texte);
    const zone = CONFIG.zones.find(z => t.includes(sansAccents(z.nom)));
    if (zone) return REPONSES.zone(zone);
    if (/commande|moto|livreur|suivi/.test(t) && !/evenement/.test(t)) return REPONSES.commande();
    if (/ouver|ferme|heure|horaire/.test(t)) return REPONSES.horaires();
    if (/livr|frais|delai|commune/.test(t)) return REPONSES.livraison();
    if (/pay|money|wave|espece|argent/.test(t)) return REPONSES.paiement();
    if (/evenement|anniversaire|mariage|bapteme|fete/.test(t)) return REPONSES.evenement();
    if (/^(bonjour|bonsoir|salut|cc|yo)\b/.test(t)) return 'Akwaba ! Dis-moi, tu as faim ou tu attends une commande ?';
    const mots = t.split(/[^a-z0-9]+/).filter(m => m.length > 3);
    const plat = PLATS.find(p => mots.some(m => sansAccents(p.nom).split(/[^a-z0-9]+/).includes(m)));
    if (plat) return `${echapper(plat.nom)} : ${formaterPrix(plat.prix)}. ${echapper(plat.description)} <button type="button" class="bouton-texte" data-discussion-plat="${plat.id}">Voir ce plat</button>`;
    return REPONSES.inconnu();
  }

  const boite = document.createElement('aside');
  boite.className = 'tiroir discussion';
  boite.id = 'discussion';
  boite.innerHTML = `
    <div class="tiroir-fond" data-fermer-discussion></div>
    <div class="tiroir-panneau" role="dialog" aria-modal="true" aria-labelledby="discussionTitre">
      <div class="discussion-entete">
        <img src="${chemin('res/leger/logo.webp')}" alt="" width="60" height="45">
        <div><h2 id="discussionTitre">Le maquis</h2><p>Discussion de démonstration, réponses automatiques</p></div>
        <button class="bouton-icone" data-fermer-discussion aria-label="Fermer la discussion"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
      </div>
      <div class="discussion-fil" id="discussionFil" role="log" aria-live="polite"></div>
      <div class="discussion-questions">${QUESTIONS.map(q => `<button type="button" data-question="${q.id}">${q.texte}</button>`).join('')}</div>
      <form class="discussion-saisie" id="discussionSaisie">
        <label for="discussionTexte" class="visuellement-cache">Ton message</label>
        <input id="discussionTexte" maxlength="200" autocomplete="off" placeholder="Un plat, une commune...">
        <button class="bouton-icone" aria-label="Envoyer"><i class="fa-solid fa-paper-plane" aria-hidden="true"></i></button>
      </form>
    </div>`;
  document.body.appendChild(boite);
  const fil = document.getElementById('discussionFil');

  function bulle(html, qui) {
    const el = document.createElement('p');
    el.className = `bulle bulle-${qui}`;
    el.innerHTML = html;
    fil.appendChild(el);
    fil.scrollTop = fil.scrollHeight;
    return el;
  }

  function echanger(question, reponse) {
    bulle(echapper(question), 'client');
    const attente = bulle('<span class="points" aria-label="Réponse en cours"><i></i><i></i><i></i></span>', 'maquis');
    window.setTimeout(() => { attente.innerHTML = reponse; fil.scrollTop = fil.scrollHeight; }, mouvementReduit ? 0 : 650);
  }

  function ouvrir() {
    avant = document.activeElement;
    if (!fil.children.length) bulle('Akwaba ! Pose ta question, ou choisis-en une juste en dessous.', 'maquis');
    boite.classList.add('ouvert');
    document.body.classList.add('modale-active');
    window.requestAnimationFrame(() => boite.querySelector('[data-question]').focus());
  }

  function fermer() {
    boite.classList.remove('ouvert');
    document.body.classList.remove('modale-active');
    if (avant && document.contains(avant)) avant.focus();
  }

  boite.addEventListener('keydown', e => { if (e.key === 'Escape') fermer(); garderFocus(e, boite); });
  boite.addEventListener('click', e => {
    if (e.target.closest('[data-fermer-discussion]')) { fermer(); return; }
    const question = e.target.closest('[data-question]');
    if (question) echanger(question.textContent, REPONSES[question.dataset.question]());
    const plat = e.target.closest('[data-discussion-plat]');
    if (plat) { fermer(); ouvrirFichePlat(plat.dataset.discussionPlat); }
  });
  document.getElementById('discussionSaisie').addEventListener('submit', e => {
    e.preventDefault();
    const champ = document.getElementById('discussionTexte');
    const texte = champ.value.trim();
    if (!texte) return;
    champ.value = '';
    echanger(texte, repondre(texte));
  });
  document.addEventListener('click', e => { if (e.target.closest('[data-discussion]')) { e.preventDefault(); ouvrir(); } });
})();
