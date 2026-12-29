/* Ce code permet de passer la commande en 3 étapes puis de la suivre.
   Avec ?numero=GF-XXXXXX dans l'adresse on arrive direct sur le suivi.
   Personne ne paie pour de vrai : c'est une démo, il n'y a pas de serveur. */
(function () {
  const zone = document.getElementById('contenuCommande');
  const parametres = new URLSearchParams(window.location.search);
  let minuteurSuivi = null;

  const ETAPES = ['Livraison', 'Paiement', 'Récapitulatif'];
  const brouillon = Object.assign({
    nom: '', telephone: '', commune: lire('zone', ''), adresse: '', instructions: '',
    paiement: 'especes', majeur: false
  }, lire('brouillonCommande', {}));
  delete brouillon.numeroMobile; // les anciens brouillons en gardaient un, la démo n'en a pas besoin
  const compte = Compte.courant();
  if (compte) {
    brouillon.nom = brouillon.nom || compte.nom;
    brouillon.telephone = brouillon.telephone || compte.telephone;
    brouillon.commune = brouillon.commune || compte.commune;
    brouillon.adresse = brouillon.adresse || compte.adresse;
  }
  let etape = 0;

  // un numéro ivoirien a 10 chiffres et commence par 01, 05, 07, 21, 25 ou 27
  function telephoneValide(numero) {
    const chiffres = numero.replace(/\D/g, '').replace(/^225/, '');
    return /^(01|05|07|21|25|27)\d{8}$/.test(chiffres);
  }

  function formaterTelephone(numero) {
    const chiffres = numero.replace(/\D/g, '').replace(/^225/, '');
    return chiffres.replace(/(\d{2})(?=\d)/g, '$1 ').trim();
  }

  // si le maquis est fermé, la cuisine commence à l'ouverture
  function departCuisine() {
    const etat = etatMaquis();
    return etat.ouvert ? Date.now() : etat.reouverture;
  }

  // Le formulaire
  function rendreFormulaire() {
    if (!Panier.lignes().length) {
      zone.innerHTML = `
        <div class="etat-vide carte-blanche">
          <i class="fa-solid fa-basket-shopping" aria-hidden="true"></i>
          <p>Ton panier est vide : ajoute quelques plats avant de commander.</p>
          <a class="bouton bouton-principal" href="${chemin('services_pr/menu_local.html')}">Voir les menus</a>
        </div>`;
      return;
    }
    const totaux = calculerTotaux(brouillon.commune, lire('promo', ''));
    zone.innerHTML = `
      <h1 class="titre-page"><i class="fa-solid fa-lock" aria-hidden="true"></i> Finaliser ma commande</h1>
      <ol class="progression" aria-label="Étapes de la commande">
        ${ETAPES.map((nom, i) => `<li class="${i < etape ? 'faite' : i === etape ? 'en-cours' : ''}" ${i === etape ? 'aria-current="step"' : ''}>
          <span>${i < etape ? '<i class="fa-solid fa-check" aria-hidden="true"></i>' : i + 1}</span><b>${nom}</b></li>`).join('')}
      </ol>
      <p class="bandeau-demo"><i class="fa-solid fa-circle-info" aria-hidden="true"></i> Démonstration : aucun paiement réel, aucune vraie livraison</p>
      ${etatMaquis().ouvert ? '' : `<p class="encart-info"><i class="fa-solid fa-clock" aria-hidden="true"></i> <span><strong>${etatMaquis().texte}.</strong> Tu peux commander maintenant : ta commande partira en cuisine à l'ouverture.</span></p>`}
      <div class="jauge-haut">${etape < 2 ? htmlJauge(totaux) : ''}</div>
      <div class="grille-panier">
        <form class="carte-blanche formulaire-commande" id="formulaireCommande" novalidate>
          ${[htmlEtapeLivraison, htmlEtapePaiement, htmlEtapeConfirmation][etape]()}
          <div class="navigation-etapes">
            <p class="total-colle">${htmlTotalColle(totaux)}</p>
            ${etape > 0 ? '<button type="button" class="bouton bouton-secondaire" id="etapePrecedente"><i class="fa-solid fa-arrow-left" aria-hidden="true"></i> <span>Retour</span></button>' : `<a class="bouton bouton-secondaire" href="panier.html"><i class="fa-solid fa-arrow-left" aria-hidden="true"></i> <span>Panier</span></a>`}
            <button type="submit" class="bouton bouton-principal">
              ${etape < 2 ? 'Continuer <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>' : `<i class="fa-solid fa-check" aria-hidden="true"></i> Confirmer<span class="montant-bouton"> · ${formaterPrix(totaux.total)}</span>`}
            </button>
          </div>
        </form>
        <aside class="carte-blanche resume" aria-labelledby="titreResumeCommande">
          <h2 id="titreResumeCommande">Ma commande</h2>
          <ul class="resume-lignes">
            ${Panier.lignes().map(l => {
              const plat = trouverPlat(l.id);
              return `<li><span class="resume-quantite">${l.quantite}×</span><span>${echapper(plat.nom)}${l.note ? `<small>« ${echapper(l.note)} »</small>` : ''}</span><strong>${formaterPrix(plat.prix * l.quantite)}</strong></li>`;
            }).join('')}
          </ul>
          ${htmlTotaux(totaux)}
          <a href="panier.html" class="bouton-texte"><i class="fa-solid fa-pen" aria-hidden="true"></i> Modifier le panier</a>
        </aside>
      </div>`;
    brancherFormulaire();
  }

  function htmlTotalColle(totaux) {
    return `<small>${totaux.zone ? 'Total' : 'Total hors livraison'}</small><strong>${formaterPrix(totaux.total)}</strong>`;
  }

  function champ(id, libelle, contenu, aide = '') {
    return `<div class="champ" id="bloc-${id}">
      <label for="${id}">${libelle}</label>
      ${contenu}
      ${aide ? `<p class="champ-aide">${aide}</p>` : ''}
      <p class="champ-erreur" id="erreur-${id}"></p>
    </div>`;
  }

  function htmlEtapeLivraison() {
    return `
      <h2 class="titre-etape"><i class="fa-solid fa-location-dot" aria-hidden="true"></i> Où livrer ?</h2>
      ${!compte ? `<p class="encart-info"><i class="fa-solid fa-user" aria-hidden="true"></i> <span>Déjà client ? <a href="page_connexion.html?retour=commande.html">Connecte-toi</a> pour remplir ce formulaire automatiquement.</span></p>` : ''}
      <div class="deux-colonnes">
        ${champ('nom', 'Nom complet', `<input type="text" id="nom" autocomplete="name" value="${echapper(brouillon.nom)}" required>`)}
        ${champ('telephone', 'Téléphone', `<input type="tel" id="telephone" autocomplete="tel" inputmode="tel" placeholder="07 00 00 00 00" value="${echapper(brouillon.telephone)}" required>`, 'Démonstration : un numéro inventé suffit, personne n\'appelle.')}
      </div>
      ${champ('commune', 'Commune', `<select id="commune" required>
          <option value="">Choisir...</option>
          ${CONFIG.zones.map(z => `<option value="${z.nom}" ${z.nom === brouillon.commune ? 'selected' : ''}>${z.nom} · ${formaterPrix(z.frais)} · ${z.delai} min</option>`).join('')}
        </select>`)}
      ${champ('adresse', 'Adresse et point de repère', `<input type="text" id="adresse" autocomplete="street-address" placeholder="Ex. : Riviera 2, en face de la pharmacie" value="${echapper(brouillon.adresse)}" required>`)}
      ${champ('instructions', 'Instructions pour le livreur <small>(facultatif)</small>', `<textarea id="instructions" rows="2" placeholder="Ex. : portail bleu, 2e étage">${echapper(brouillon.instructions)}</textarea>`)}`;
  }

  function htmlEtapePaiement() {
    return `
      <h2 class="titre-etape"><i class="fa-solid fa-wallet" aria-hidden="true"></i> Comment payer ?</h2>
      <fieldset class="choix-paiement">
        <legend class="visuellement-cache">Moyen de paiement</legend>
        ${CONFIG.paiements.map(p => `
          <label class="option-paiement option-${p.id}">
            <input type="radio" name="paiement" value="${p.id}" ${brouillon.paiement === p.id ? 'checked' : ''}>
            <span class="option-paiement-icone"><i class="${p.icone}" aria-hidden="true"></i></span>
            <span>${p.nom}</span>
          </label>`).join('')}
      </fieldset>
      <p class="encart-info" id="infoMobile" ${brouillon.paiement === 'especes' ? 'hidden' : ''}><i class="fa-solid fa-mobile-screen" aria-hidden="true"></i> <span>Après la confirmation, un téléphone dessiné affiche la demande à valider. Rien à saisir, aucun argent ne bouge.</span></p>
      ${Panier.contientAlcool() ? `
        <div class="champ" id="bloc-majeur">
          <label class="case-a-cocher"><input type="checkbox" id="majeur" ${brouillon.majeur ? 'checked' : ''}> Je certifie avoir 18 ans ou plus (ma commande contient de l'alcool).</label>
          <p class="champ-erreur" id="erreur-majeur"></p>
        </div>` : ''}`;
  }

  function htmlEtapeConfirmation() {
    const paiement = CONFIG.paiements.find(p => p.id === brouillon.paiement);
    const zoneLivraison = CONFIG.zones.find(z => z.nom === brouillon.commune);
    return `
      <h2 class="titre-etape"><i class="fa-solid fa-clipboard-check" aria-hidden="true"></i> On vérifie ?</h2>
      <div class="recapitulatif">
        <div>
          <h3><i class="fa-solid fa-location-dot" aria-hidden="true"></i> Livraison <button type="button" class="bouton-texte" data-aller-etape="0">Modifier</button></h3>
          <p><strong>${echapper(brouillon.nom)}</strong> · ${formaterTelephone(brouillon.telephone)}</p>
          <p>${echapper(brouillon.adresse)}, ${echapper(brouillon.commune)}</p>
          ${brouillon.instructions ? `<p class="note-ligne">« ${echapper(brouillon.instructions)} »</p>` : ''}
          <p class="delai"><i class="fa-solid fa-stopwatch" aria-hidden="true"></i> Arrivée estimée ${fenetreArrivee(departCuisine(), zoneLivraison?.delai)}</p>
        </div>
        <div>
          <h3><i class="fa-solid fa-wallet" aria-hidden="true"></i> Paiement <button type="button" class="bouton-texte" data-aller-etape="1">Modifier</button></h3>
          <p><i class="${paiement.icone}" aria-hidden="true"></i> ${paiement.nom}</p>
        </div>
      </div>`;
  }

  function erreur(id, message) {
    const bloc = document.getElementById(`bloc-${id}`);
    if (!bloc) return true;
    bloc.classList.toggle('invalide', !!message);
    document.getElementById(`erreur-${id}`).textContent = message || '';
    return !message;
  }

  function validerEtape() {
    let premierInvalide = null;
    const verifier = (id, message) => {
      const ok = erreur(id, message);
      if (!ok && !premierInvalide) premierInvalide = document.getElementById(id);
    };
    if (etape === 0) {
      ['nom', 'telephone', 'commune', 'adresse', 'instructions'].forEach(id => { brouillon[id] = document.getElementById(id).value.trim(); });
      verifier('nom', brouillon.nom.length < 2 ? 'Indique ton nom.' : '');
      verifier('telephone', !telephoneValide(brouillon.telephone) ? 'Numéro invalide : 10 chiffres, ex. 07 00 00 00 00.' : '');
      verifier('commune', !brouillon.commune ? 'Choisis ta commune.' : '');
      verifier('adresse', brouillon.adresse.length < 5 ? 'Donne une adresse ou un point de repère.' : '');
      if (brouillon.commune) choisirZone(brouillon.commune);
    } else if (etape === 1) {
      brouillon.paiement = document.querySelector('input[name="paiement"]:checked').value;
      if (Panier.contientAlcool()) {
        brouillon.majeur = document.getElementById('majeur').checked;
        verifier('majeur', !brouillon.majeur ? 'Obligatoire pour commander de l\'alcool.' : '');
      }
    }
    ecrire('brouillonCommande', brouillon);
    if (premierInvalide) { premierInvalide.focus(); return false; }
    return true;
  }

  function brancherFormulaire() {
    const formulaire = document.getElementById('formulaireCommande');
    formulaire.addEventListener('submit', e => {
      e.preventDefault();
      if (!validerEtape()) return;
      if (etape < 2) { etape++; rendreEtSuivre(); }
      else if (brouillon.paiement === 'especes') passerCommande();
      else demanderPaiement();
    });
    document.getElementById('etapePrecedente')?.addEventListener('click', () => { validerEtapeSansErreur(); etape--; rendreEtSuivre(); });
    formulaire.querySelectorAll('[data-aller-etape]').forEach(b => b.addEventListener('click', () => { etape = Number(b.dataset.allerEtape); rendreEtSuivre(); }));
    formulaire.querySelectorAll('input[name="paiement"]').forEach(r => r.addEventListener('change', () => {
      document.getElementById('infoMobile').hidden = r.value === 'especes';
      if (r.checked) brouillon.paiement = r.value;
    }));
    formulaire.addEventListener('change', validerEtapeSansErreur);
    const commune = document.getElementById('commune');
    commune?.addEventListener('change', () => { brouillon.commune = commune.value; choisirZone(commune.value); majResume(); });
    const telephone = document.getElementById('telephone');
    telephone?.addEventListener('blur', () => { if (telephoneValide(telephone.value)) telephone.value = formaterTelephone(telephone.value); });
  }

  function validerEtapeSansErreur() {
    if (etape === 0) ['nom', 'telephone', 'commune', 'adresse', 'instructions'].forEach(id => { brouillon[id] = document.getElementById(id).value.trim(); });
    if (etape === 1) {
      brouillon.paiement = document.querySelector('input[name="paiement"]:checked')?.value || brouillon.paiement;
    }
    ecrire('brouillonCommande', brouillon);
  }

  function majResume() {
    const totaux = calculerTotaux(brouillon.commune, lire('promo', ''));
    const ancien = document.querySelector('.resume .totaux');
    const jauge = document.querySelector('.resume .jauge-livraison');
    if (jauge) jauge.remove();
    ancien.outerHTML = htmlTotaux(totaux);
    document.querySelector('.jauge-haut').innerHTML = etape < 2 ? htmlJauge(totaux) : '';
    document.querySelector('.total-colle').innerHTML = htmlTotalColle(totaux);
  }

  function rendreEtSuivre() {
    rendreFormulaire();
    window.scrollTo({ top: 0, behavior: mouvementReduit ? 'auto' : 'smooth' });
    document.querySelector('.titre-etape')?.setAttribute('tabindex', '-1');
    document.querySelector('.titre-etape')?.focus({ preventScroll: true });
  }

  // La demande de paiement : un téléphone dessiné, sans code ni numéro à donner
  function demanderPaiement() {
    const paiement = CONFIG.paiements.find(p => p.id === brouillon.paiement);
    const { total } = calculerTotaux(brouillon.commune, lire('promo', ''));
    const modale = document.createElement('div');
    modale.className = 'modale modale-paiement';
    modale.setAttribute('role', 'dialog');
    modale.setAttribute('aria-modal', 'true');
    modale.setAttribute('aria-labelledby', 'titrePaiement');
    modale.innerHTML = `
      <div class="telephone option-${paiement.id}">
        <p class="telephone-haut" aria-hidden="true"><span>${heureAbidjan(Date.now())}</span><i class="fa-solid fa-signal"></i></p>
        <div class="telephone-ecran">
          <span class="option-paiement-icone"><i class="${paiement.icone}" aria-hidden="true"></i></span>
          <h2 id="titrePaiement">Demande de paiement</h2>
          <p>${paiement.nom} · ${CONFIG.nom}</p>
          <p class="telephone-montant">${formaterPrix(total)}</p>
          <p class="telephone-demo"><i class="fa-solid fa-circle-info" aria-hidden="true"></i> Paiement simulé, aucun argent ne bouge</p>
          <div class="telephone-actions" aria-live="polite">
            <button type="button" class="bouton bouton-vert bouton-large" data-paiement="valider">Valider</button>
            <button type="button" class="bouton bouton-secondaire bouton-large" data-paiement="refuser">Refuser</button>
          </div>
        </div>
      </div>`;
    document.body.appendChild(modale);
    document.body.classList.add('modale-active');
    let valide = false;
    const fermer = () => { modale.remove(); document.body.classList.remove('modale-active'); };
    const refuser = () => {
      if (valide) return;
      fermer();
      etape = 1;
      rendreEtSuivre();
      toast('Paiement refusé. Ton panier est intact, choisis un autre moyen.', { icone: 'fa-solid fa-rotate-left', type: 'info' });
    };
    modale.addEventListener('keydown', e => { if (e.key === 'Escape') refuser(); garderFocus(e, modale); });
    modale.querySelector('[data-paiement="refuser"]').addEventListener('click', refuser);
    modale.querySelector('[data-paiement="valider"]').addEventListener('click', () => {
      valide = true;
      modale.querySelector('.telephone-actions').innerHTML = '<p class="telephone-ok"><i class="fa-solid fa-circle-check" aria-hidden="true"></i> Paiement simulé accepté</p>';
      window.setTimeout(() => { fermer(); passerCommande(); }, 1100);
    });
    window.requestAnimationFrame(() => { modale.classList.add('ouverte'); modale.querySelector('[data-paiement="valider"]').focus(); });
  }

  // Quand on valide la commande
  function passerCommande() {
    const code = lire('promo', '');
    const totaux = calculerTotaux(brouillon.commune, code);
    const numero = `GF-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    const commande = {
      numero,
      date: Date.now(),
      depart: departCuisine(),
      email: compte ? compte.email : null,
      lignes: Panier.lignes().map(l => ({ ...l, nom: trouverPlat(l.id).nom, prix: trouverPlat(l.id).prix })),
      nom: brouillon.nom,
      telephone: formaterTelephone(brouillon.telephone),
      commune: brouillon.commune,
      adresse: brouillon.adresse,
      instructions: brouillon.instructions,
      paiement: brouillon.paiement,
      codePromo: totaux.pourcentage ? code.toUpperCase() : '',
      sousTotal: totaux.sousTotal,
      remise: totaux.remise,
      livraison: totaux.livraison,
      total: totaux.total,
      delai: totaux.zone ? totaux.zone.delai : ''
    };
    Commandes.ajouter(commande);
    if (compte) Compte.mettreAJour({ telephone: brouillon.telephone, commune: brouillon.commune, adresse: brouillon.adresse });
    Panier.vider();
    ecrire('promo', '');
    ecrire('brouillonCommande', { ...brouillon, instructions: '' });
    history.replaceState(null, '', `?numero=${numero}`);
    rendreSuivi(commande, true);
    window.setTimeout(lancerConfettis, 500);
  }

  // Le suivi
  function htmlAvancement(commande) {
    const etapeActuelle = etapeCommande(commande);
    const depart = commande.rythme ? 0 : commande.depart || commande.date;
    const statut = etapeActuelle === 3 ? '<i class="fa-solid fa-face-smile" aria-hidden="true"></i> Livrée. Bon appétit !'
      : `<i class="fa-solid fa-stopwatch" aria-hidden="true"></i> ${texteArrivee(commande)}`;
    return `
        <ol class="frise" aria-label="Avancement de la commande">
          ${ETAPES_SUIVI.map((e, i) => `
            <li class="${i < etapeActuelle ? 'faite' : i === etapeActuelle ? 'en-cours' : ''}" ${i === etapeActuelle ? 'aria-current="step"' : ''}>
              <span class="frise-icone"><i class="${e.icone}" aria-hidden="true"></i></span>
              <span class="frise-nom">${e.nom}</span>
            </li>`).join('')}
        </ol>
        ${depart > Date.now() ? `<p class="suivi-ouverture">Le maquis est fermé : ta commande part en cuisine à ${heureAbidjan(depart)}.</p>` : ''}
        <p class="suivi-statut">${statut}${etapeActuelle < 3 && commande.rythme && commande.rythme.duree === DUREE_DEMO ? `<small>${commande.rythme.pause ? 'Démo en pause' : 'Démo accélérée, une minute'}</small>` : ''}</p>`;
  }

  // Le ticket de maquis, il s'imprime quand on valide et il reste sur le suivi
  function htmlTicket(commande, nouvelle) {
    const paiement = CONFIG.paiements.find(p => p.id === commande.paiement);
    return `
        <div class="ticket-fente ${nouvelle ? 'impression' : ''}">
          <section class="ticket" aria-label="Ticket de la commande ${commande.numero}">
            <header class="ticket-entete">
              <img src="${chemin('res/leger/logo.webp')}" alt="${CONFIG.nom}" width="104" height="78">
              <p>Le maquis livré chez toi</p>
              <p class="ticket-numero">Commande <strong>${commande.numero}</strong></p>
              <p>${new Date(commande.date).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Abidjan' })}</p>
            </header>
            <ul class="ticket-lignes">
              ${commande.lignes.map(l => `<li><span>${l.quantite} × ${echapper(l.nom)}${l.note ? `<small>« ${echapper(l.note)} »</small>` : ''}</span><strong>${formaterPrix(l.prix * l.quantite)}</strong></li>`).join('')}
            </ul>
            <dl class="totaux ticket-totaux">
              <div><dt>Sous-total</dt><dd>${formaterPrix(commande.sousTotal)}</dd></div>
              ${commande.remise ? `<div class="ligne-remise"><dt>Code ${commande.codePromo}</dt><dd>- ${formaterPrix(commande.remise)}</dd></div>` : ''}
              <div><dt>Livraison · ${echapper(commande.commune)}</dt><dd>${commande.livraison ? formaterPrix(commande.livraison) : '<span class="offerte">Offerte</span>'}</dd></div>
              <div class="ligne-total-general"><dt>Total</dt><dd>${formaterPrix(commande.total)}</dd></div>
            </dl>
            <div class="ticket-livraison">
              <p><strong>${echapper(commande.nom)}</strong> · ${commande.telephone}</p>
              <p>${echapper(commande.adresse)}, ${echapper(commande.commune)}</p>
              <p>${paiement.nom}</p>
            </div>
            <span class="tampon tampon-ticket" aria-hidden="true">Chaud chaud !</span>
          </section>
        </div>`;
  }

  function rendreSuivi(commande, nouvelle) {
    zone.innerHTML = `
      <section class="carte-blanche suivi" aria-labelledby="titreSuivi">
        ${nouvelle ? `<div class="suivi-merci">
          <h1 id="titreSuivi" tabindex="-1">Merci ${echapper(commande.nom.split(' ')[0])}, c'est validé&nbsp;!</h1>
          <p>On est ensemble : voici ton ticket.</p></div>`
        : `<h1 id="titreSuivi" class="titre-page"><i class="fa-solid fa-motorcycle" aria-hidden="true"></i> Suivi de commande</h1>`}
        <div id="avancement" aria-live="polite">${htmlAvancement(commande)}</div>
        <div id="noteRepas" tabindex="-1"></div>
        <div class="suivi-grille">
          <figure class="carte-bloc">
            <div id="carteSuivi"></div>
            <figcaption>Départ : le maquis, ${CONFIG.quartier}. Carte de démonstration : un schéma, pas une vraie position.</figcaption>
            <button type="button" class="bouton bouton-principal" id="rythmeDemo"></button>
          </figure>
          ${htmlTicket(commande, nouvelle)}
        </div>
        <div class="suivi-actions">
          <button class="bouton bouton-principal" id="recommander"><i class="fa-solid fa-rotate-right" aria-hidden="true"></i> Commander à nouveau</button>
          <a class="bouton bouton-secondaire" href="${compte ? 'compte.html#commandes' : '../index.html'}">${compte ? 'Mes commandes' : 'Retour à l\'accueil'}</a>
        </div>
        <p class="encart-info"><i class="fa-solid fa-circle-info" aria-hidden="true"></i> <span>Site de démonstration : le suivi avance tout seul. Tu peux aussi le faire avancer depuis <a href="cuisine.html" target="_blank">le côté cuisine</a>.</span></p>
      </section>`;
    if (nouvelle) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      document.getElementById('titreSuivi').focus({ preventScroll: true });
    }

    document.getElementById('recommander').addEventListener('click', () => {
      commande.lignes.forEach(l => { if (trouverPlat(l.id)) Panier.ajouter(l.id, l.quantite, l.note || ''); });
      toast('Articles ajoutés au panier', { action: { libelle: 'Voir', rappel: () => ouvrirTiroir() } });
    });

    // le ticket s'imprime quand on le voit, pas avant
    const fente = zone.querySelector('.impression');
    if (fente) new IntersectionObserver((vus, o) => { if (vus[0].isIntersecting) { fente.classList.add('vue'); o.disconnect(); } }, { threshold: 0.15 }).observe(fente);

    const numero = commande.numero;
    const carte = creerCarte(document.getElementById('carteSuivi'), commande.commune);
    const actuelle = () => Commandes.trouver(numero) || commande;
    const boutonRythme = document.getElementById('rythmeDemo');
    boutonRythme.addEventListener('click', () => {
      const c = actuelle();
      const enCours = c.rythme && c.rythme.duree === DUREE_DEMO && !c.rythme.pause;
      Commandes.modifier(numero, { rythme: { base: avancementCommande(c), depuis: Date.now(), duree: DUREE_DEMO, pause: !!enCours } });
      suivre();
    });

    // chaque seconde on relit la commande (la cuisine a pu la changer), on redessine seulement si ça bouge
    let avant = '';
    function suivre() {
      const c = actuelle();
      const etapeActuelle = etapeCommande(c);
      carte.placer(avancementCommande(c));
      const cle = JSON.stringify([etapeActuelle, c.rythme, c.note, c.noteTard, !c.rythme && (c.depart || 0) > Date.now()]);
      if (cle === avant) return;
      const premier = avant === '';
      avant = cle;
      if (!premier) document.getElementById('avancement').innerHTML = htmlAvancement(c);
      const accelere = c.rythme && c.rythme.duree === DUREE_DEMO;
      boutonRythme.hidden = etapeActuelle === 3;
      boutonRythme.innerHTML = !accelere ? '<i class="fa-solid fa-forward" aria-hidden="true"></i> Accélérer la démo'
        : c.rythme.pause ? '<i class="fa-solid fa-play" aria-hidden="true"></i> Reprendre la démo'
        : '<i class="fa-solid fa-pause" aria-hidden="true"></i> Mettre en pause';
      document.getElementById('noteRepas').innerHTML = etapeActuelle === 3 ? htmlNote(c) : '';
    }

    const blocNote = document.getElementById('noteRepas');
    blocNote.addEventListener('click', e => {
      const bouton = e.target.closest('button');
      if (!bouton) return;
      Commandes.modifier(numero, bouton.dataset.note ? { note: Number(bouton.dataset.note) } : { noteTard: bouton.dataset.tard === 'oui' });
      suivre();
      blocNote.focus({ preventScroll: true });
    });

    window.clearInterval(minuteurSuivi);
    suivre();
    minuteurSuivi = window.setInterval(suivre, 1000);
  }

  // la note est facultative, et elle reste entre le client et la cuisine
  function htmlNote(commande) {
    if (commande.note) return `<p class="note-donnee">Ta note : ${htmlPiments(commande.note)}</p>`;
    if (commande.noteTard) return '<p class="note-donnee"><button type="button" class="bouton-texte" data-tard="non">Noter mon repas</button></p>';
    return `
      <div class="note-repas">
        <h2>C'était comment ?</h2>
        <div class="choix-piments" role="group" aria-label="Note du repas, de 1 à 5 piments">
          ${[1, 2, 3, 4, 5].map(i => `<button type="button" data-note="${i}" aria-label="${motsPiments(i)}"><i class="fa-solid fa-pepper-hot" aria-hidden="true"></i><span aria-hidden="true">${i}</span></button>`).join('')}
        </div>
        <p>1 piment : bof. 5 piments : ça brûle, on en redemande !</p>
        <button type="button" class="bouton-texte" data-tard="oui">Plus tard</button>
      </div>`;
  }

  function lancerConfettis() {
    if (mouvementReduit) return;
    const couleurs = ['#F77F00', '#FFFFFF', '#009E60', '#D62828', '#FFB703'];
    const conteneur = document.createElement('div');
    conteneur.className = 'confettis';
    conteneur.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 90; i++) {
      const piece = document.createElement('span');
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.background = couleurs[i % couleurs.length];
      piece.style.animationDelay = `${Math.random() * 0.6}s`;
      piece.style.animationDuration = `${2.2 + Math.random() * 1.6}s`;
      piece.style.setProperty('--derive', `${(Math.random() - 0.5) * 240}px`);
      conteneur.appendChild(piece);
    }
    // ils tombent derrière le texte, la carte et le ticket : rien n'est jamais caché
    zone.querySelector('.suivi').prepend(conteneur);
    window.setTimeout(() => conteneur.remove(), 4500);
  }

  // au chargement on regarde s'il y a un numéro de commande dans l'adresse
  const numero = parametres.get('numero');
  const commandeExistante = numero && Commandes.trouver(numero);
  if (commandeExistante) rendreSuivi(commandeExistante, false);
  else rendreFormulaire();
})();
