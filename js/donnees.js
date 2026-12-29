/* Tout le contenu du site est ici : les plats, la livraison et les réglages.
   Pour ajouter un plat, il suffit de copier une ligne dans "plats". */
const CONFIG = {
  nom: 'GNINOU_FOOD',
  // le nom affiché pour les droits d'auteur
  titulaireDroits: 'DEV-GNINOUE',
  slogan: 'Les saveurs de chez toi, livrées en un clic',
  adresse: 'Abidjan, Côte d\'Ivoire',
  // le quartier du maquis (fictif), écrit sous la carte du suivi
  quartier: 'aux Deux-Plateaux',
  horaires: 'Tous les jours, 10 h - 22 h',
  // les heures du maquis (heure d'Abidjan), elles servent pour « Ouvert » / « Fermé »
  ouverture: { ouvre: '10:00', derniereCommande: '21:30', ferme: '22:00' },
  devise: 'FCFA',
  // à partir de ce montant la livraison est offerte (0 = jamais)
  livraisonGratuiteDes: 15000,
  // le code et son pourcentage de réduction
  codesPromo: { BIENVENUE: 10 },
  // les communes où on livre, avec le prix en FCFA et le temps en minutes
  zones: [
    { nom: 'Cocody', frais: 1000, delai: '30-45' },
    { nom: 'Plateau', frais: 1000, delai: '30-45' },
    { nom: 'Marcory', frais: 1000, delai: '30-45' },
    { nom: 'Treichville', frais: 1000, delai: '30-45' },
    { nom: 'Adjamé', frais: 1000, delai: '30-45' },
    { nom: 'Koumassi', frais: 1500, delai: '40-55' },
    { nom: 'Attécoubé', frais: 1500, delai: '40-55' },
    { nom: 'Yopougon', frais: 1500, delai: '45-60' },
    { nom: 'Abobo', frais: 1500, delai: '45-60' },
    { nom: 'Port-Bouët', frais: 1500, delai: '45-60' },
    { nom: 'Bingerville', frais: 2000, delai: '50-70' },
    { nom: 'Anyama', frais: 2000, delai: '50-70' }
  ],
  paiements: [
    { id: 'especes', nom: 'Espèces à la livraison', icone: 'fa-solid fa-money-bill-wave' },
    { id: 'orange', nom: 'Orange Money', icone: 'fa-solid fa-mobile-screen' },
    { id: 'mtn', nom: 'MTN MoMo', icone: 'fa-solid fa-mobile-screen' },
    { id: 'wave', nom: 'Wave', icone: 'fa-solid fa-water' },
    { id: 'moov', nom: 'Moov Money', icone: 'fa-solid fa-mobile-screen' }
  ]
};

// chaque catégorie a sa page dans le dossier services_pr
// assiettes : les trois plats montrés dans la bannière du menu
const CATEGORIES = [
  {
    id: 'local', nom: 'Plats Ivoiriens', page: 'services_pr/menu_local.html',
    accroche: 'Profite des plats de chez toi en un seul clic',
    image: 'res/leger/garba.webp', icone: 'fa-solid fa-utensils', couleur: '#C2410C',
    assiettes: ['garba', 'kedjenou', 'foutou']
  },
  {
    id: 'etranger', nom: 'Plats Étrangers', page: 'services_pr/menu_etranger.html',
    accroche: 'Découvre des recettes d\'autres pays tout en restant chez toi',
    image: 'res/leger/plats-japonais.webp', icone: 'fa-solid fa-earth-africa', couleur: '#1E7B3A',
    assiettes: ['ramen', 'pizza', 'sushi']
  },
  {
    id: 'douceurs', nom: 'Douceurs', page: 'services_pr/menu_douceurs.html',
    accroche: 'Régale-toi avec tes péchés mignons sucrés',
    image: 'res/leger/douceur.webp', icone: 'fa-solid fa-cake-candles', couleur: '#C9184A',
    assiettes: ['gateau-chocolat', 'macarons', 'tiramisu']
  },
  {
    id: 'boissons', nom: 'Boissons', page: 'services_pr/menu_boisson.html',
    accroche: 'Un arsenal de boissons fraîches en un mouvement',
    image: 'res/leger/boisson.webp', icone: 'fa-solid fa-wine-glass', couleur: '#0077B6',
    assiettes: ['bissap', 'citronnade', 'gingembre']
  }
];

/* image : la photo dans res/ (res/leger contient les photos allégées, les originales sont dans res/ ; une partie vient de Wikimedia Commons, voir js/credits.js).
   Avec null on affiche un dessin à la place.
   cadrage : la partie de la photo à garder quand elle est coupée (0% en haut, 100% en bas).
   tags : duJour (visible à l'accueil), epice, vegetarien, alcool (18+) */
const PLATS = [
  // les plats ivoiriens
  { id: 'attieke-poisson', categorie: 'local', nom: 'Attiéké Poisson', prix: 3500, description: 'Poisson braisé accompagné d\'attiéké, tomate, oignon et piment doux.', image: 'res/leger/attieke-poisson.webp', tags: ['duJour', 'epice'] },
  { id: 'alloco-poulet', categorie: 'local', nom: 'Alloco Poulet', prix: 3000, description: 'Poulet grillé servi avec alloco croustillant.', image: 'res/leger/alloco-poulet.webp', tags: [] },
  { id: 'sauce-bawhin', categorie: 'local', nom: 'Sauce Bawhin', prix: 3000, description: 'La sauce africaine qui fait sensation.', image: 'res/leger/sauce-bawhin.webp', tags: ['duJour'] },
  { id: 'kedjenou', categorie: 'local', nom: 'Kedjenou de Poulet', prix: 4000, description: 'Poulet mijoté aux légumes dans une sauce parfumée.', image: 'res/leger/kedjenoupoulet.webp', tags: ['epice'] },
  { id: 'foutou', categorie: 'local', nom: 'Foutou Banane', prix: 3500, description: 'Foutou accompagné de sauce graine.', image: 'res/leger/foutou.webp', tags: [] },
  { id: 'placali', categorie: 'local', nom: 'Placali Sauce Gombo', prix: 3000, description: 'Placali servi avec sauce gombo et poisson fumé.', image: 'res/leger/placali.webp', tags: [] },
  { id: 'riz-gras', categorie: 'local', nom: 'Riz Gras', prix: 2500, description: 'Riz parfumé à la tomate et à la viande.', image: 'res/leger/riz-gras.webp', tags: [] },
  { id: 'garba', categorie: 'local', nom: 'Garba', prix: 1500, description: 'Semoule de manioc servie avec thon frit.', image: 'res/leger/garba2.webp', cadrage: '62%', tags: ['epice'] },
  { id: 'sauce-arachide', categorie: 'local', nom: 'Sauce Arachide', prix: 3000, description: 'Délicieuse sauce aux arachides servie avec riz.', image: 'res/leger/sauce-arachide.webp', tags: [] },
  { id: 'tiep', categorie: 'local', nom: 'Tiep Bou Dien', prix: 4000, description: 'Riz au poisson sénégalais, riche en saveurs.', image: 'res/leger/tieboudien.webp', tags: [] },

  // les plats d'ailleurs
  { id: 'pizza', categorie: 'etranger', nom: 'Pizza Margherita', prix: 4000, description: 'Pizza italienne classique avec tomate, mozzarella et basilic.', image: 'res/leger/pizza.webp', tags: ['vegetarien'] },
  { id: 'sushi', categorie: 'etranger', nom: 'Sushi Assortiment', prix: 5500, description: 'Assortiment de sushi japonais frais.', image: 'res/leger/sushi.webp', tags: [] },
  { id: 'tacos', categorie: 'etranger', nom: 'Tacos Mexicains', prix: 3500, description: 'Tortillas garnies de viande, légumes et sauce épicée.', image: 'res/leger/tacos.webp', tags: ['epice'] },
  { id: 'paella', categorie: 'etranger', nom: 'Paella Espagnole', prix: 6000, description: 'Riz safrané aux fruits de mer et légumes.', image: 'res/leger/paella.webp', tags: [] },
  { id: 'burger', categorie: 'etranger', nom: 'Burger Américain', prix: 4500, description: 'Burger classique avec steak, fromage et frites.', image: 'res/leger/burger.webp', tags: [] },
  { id: 'chowmein', categorie: 'etranger', nom: 'Chow Mein Chinois', prix: 3800, description: 'Nouilles sautées aux légumes et poulet.', image: 'res/leger/chowmein.webp', tags: [] },
  { id: 'curry', categorie: 'etranger', nom: 'Curry Indien', prix: 4200, description: 'Curry parfumé au poulet et riz basmati.', image: 'res/leger/curry.webp', tags: ['epice'] },
  { id: 'kebab', categorie: 'etranger', nom: 'Kebab Turc', prix: 3700, description: 'Viande grillée servie avec pain pita et légumes.', image: 'res/leger/kebab.webp', tags: [] },
  { id: 'falafel', categorie: 'etranger', nom: 'Falafel Libanais', prix: 3000, description: 'Boulettes de pois chiches servies avec houmous.', image: 'res/leger/falafel.webp', tags: ['vegetarien'] },
  { id: 'schnitzel', categorie: 'etranger', nom: 'Schnitzel Allemand', prix: 4800, description: 'Escalope panée servie avec pommes de terre.', image: 'res/leger/schnitzel.webp', tags: [] },
  { id: 'ramen', categorie: 'etranger', nom: 'Ramen Japonais', prix: 4200, description: 'Nouilles dans un bouillon parfumé avec porc, œuf et algues.', image: 'res/leger/plats-japonais.webp', cadrage: '75%', tags: [] },
  { id: 'tempura', categorie: 'etranger', nom: 'Tempura Japonais', prix: 3800, description: 'Beignets légers de crevettes et légumes croustillants.', image: 'res/leger/tempura.webp', tags: [] },

  // les douceurs
  { id: 'gateau-chocolat', categorie: 'douceurs', nom: 'Gâteau au Chocolat', prix: 2000, description: 'Moelleux au chocolat fondant.', image: 'res/leger/gateauchocolat.webp', cadrage: '55%', tags: ['duJour', 'vegetarien'] },
  { id: 'crepes', categorie: 'douceurs', nom: 'Crêpes Sucrées', prix: 1800, description: 'Crêpes garnies de chocolat et banane.', image: 'res/leger/crepe.webp', tags: ['duJour', 'vegetarien'] },
  { id: 'beignets', categorie: 'douceurs', nom: 'Beignets Ivoiriens', prix: 1000, description: 'Petits beignets sucrés croustillants.', image: 'res/leger/beignet.webp', cadrage: '82%', tags: ['duJour', 'vegetarien'] },
  { id: 'gbofloto', categorie: 'douceurs', nom: 'Gbofloto', prix: 1200, description: 'Boulettes sucrées ivoiriennes, dorées et moelleuses.', image: 'res/leger/gbofloto.webp', tags: ['vegetarien'] },
  { id: 'attieke-sucre', categorie: 'douceurs', nom: 'Attiéké Sucré', prix: 1500, description: 'Semoule de manioc sucrée, servie en dessert.', image: 'res/leger/attieke-sucre.webp', tags: ['vegetarien'] },
  { id: 'banane-caramel', categorie: 'douceurs', nom: 'Banane Caramélisée', prix: 1800, description: 'Bananes plantains grillées au caramel.', image: 'res/leger/banane-caramel.webp', tags: ['vegetarien'] },
  { id: 'coco-grille', categorie: 'douceurs', nom: 'Noix de Coco Grillée', prix: 1500, description: 'Coco râpé grillé et sucré.', image: 'res/leger/coco-grille.webp', tags: ['vegetarien'] },
  { id: 'akassa', categorie: 'douceurs', nom: 'Akassa Sucré', prix: 1700, description: 'Pâte de maïs sucrée servie en dessert.', image: 'res/leger/akassa.webp', tags: ['vegetarien'] },
  { id: 'galette-manioc', categorie: 'douceurs', nom: 'Galette de Manioc', prix: 1600, description: 'Galette sucrée à base de manioc.', image: 'res/leger/galette-manioc.webp', tags: ['vegetarien'] },
  { id: 'salade-fruits', categorie: 'douceurs', nom: 'Salade de Fruits Tropicaux', prix: 2000, description: 'Mangue, ananas, papaye et banane.', image: 'res/leger/salade-fruits.webp', tags: ['vegetarien'] },
  { id: 'yaourt', categorie: 'douceurs', nom: 'Yaourt Local', prix: 1800, description: 'Yaourt artisanal ivoirien, légèrement sucré.', image: 'res/leger/yaourt.webp', tags: ['vegetarien'] },
  { id: 'bonbon-cacahuete', categorie: 'douceurs', nom: 'Bonbons de Cacahuète', prix: 1200, description: 'Petits bonbons croquants aux arachides caramélisées.', image: 'res/leger/bonbon-cacahuete.webp', tags: ['vegetarien'] },
  { id: 'tiramisu', categorie: 'douceurs', nom: 'Tiramisu Italien', prix: 3500, description: 'Dessert italien au café et mascarpone.', image: 'res/leger/tiramisu.webp', tags: ['vegetarien'] },
  { id: 'cheesecake', categorie: 'douceurs', nom: 'Cheesecake Américain', prix: 3800, description: 'Gâteau au fromage crémeux sur biscuit.', image: 'res/leger/cheesecake.webp', tags: ['vegetarien'] },
  { id: 'mousse-chocolat', categorie: 'douceurs', nom: 'Mousse au Chocolat', prix: 3000, description: 'Dessert aérien au chocolat noir.', image: 'res/leger/mousse-chocolat.webp', tags: ['vegetarien'] },
  { id: 'dorayaki', categorie: 'douceurs', nom: 'Dorayaki Japonais', prix: 3200, description: 'Crêpes fourrées à la pâte de haricot rouge.', image: 'res/leger/dorayaki.webp', tags: ['vegetarien'] },
  { id: 'mochi', categorie: 'douceurs', nom: 'Mochi Japonais', prix: 3000, description: 'Boulettes de riz gluant sucrées.', image: 'res/leger/mochi.webp', tags: ['vegetarien'] },
  { id: 'macarons', categorie: 'douceurs', nom: 'Macarons Français', prix: 4000, description: 'Petits biscuits colorés à la crème.', image: 'res/leger/macarons.webp', tags: ['vegetarien'] },
  { id: 'panna-cotta', categorie: 'douceurs', nom: 'Panna Cotta Italienne', prix: 3500, description: 'Dessert crémeux à la vanille et coulis de fruits.', image: 'res/leger/panna-cotta.webp', tags: ['vegetarien'] },
  { id: 'brownie', categorie: 'douceurs', nom: 'Brownie Américain', prix: 3200, description: 'Gâteau au chocolat fondant avec noix.', image: 'res/leger/brownie.webp', tags: ['vegetarien'] },
  { id: 'strudel', categorie: 'douceurs', nom: 'Strudel Autrichien', prix: 3800, description: 'Pâtisserie feuilletée aux pommes.', image: 'res/leger/strudel.webp', tags: ['vegetarien'] },

  // les boissons
  { id: 'bissap', categorie: 'boissons', nom: 'Jus de Bissap', prix: 1500, description: 'Jus naturel d\'hibiscus, servi frais.', image: 'res/leger/jusbissap.webp', cadrage: '46%', tags: ['duJour', 'vegetarien'] },
  { id: 'gingembre', categorie: 'boissons', nom: 'Jus de Gingembre', prix: 1500, description: 'Boisson piquante et rafraîchissante.', image: 'res/leger/gingembre.webp', tags: ['vegetarien', 'epice'] },
  { id: 'tamarin', categorie: 'boissons', nom: 'Jus de Tamarin', prix: 1500, description: 'Saveur acidulée et sucrée, typique d\'Afrique.', image: 'res/leger/tamarin.webp', tags: ['vegetarien'] },
  { id: 'eau-coco', categorie: 'boissons', nom: 'Eau de Coco', prix: 2000, description: 'Naturelle et désaltérante.', image: 'res/leger/eau-coco.webp', tags: ['vegetarien'] },
  { id: 'jus-mangue', categorie: 'boissons', nom: 'Jus de Mangue', prix: 1800, description: 'Pur jus de mangue ivoirienne.', image: 'res/leger/jus-mangue.webp', tags: ['vegetarien'] },
  { id: 'jus-ananas', categorie: 'boissons', nom: 'Jus d\'Ananas', prix: 1800, description: 'Jus tropical sucré et parfumé.', image: 'res/leger/jus-ananas.webp', tags: ['vegetarien'] },
  { id: 'baobab', categorie: 'boissons', nom: 'Jus de Baobab', prix: 2000, description: 'Boisson traditionnelle riche en vitamines.', image: 'res/leger/baobab.webp', tags: ['vegetarien'] },
  { id: 'jus-cola', categorie: 'boissons', nom: 'Jus de Cola', prix: 2000, description: 'Boisson locale énergisante.', image: 'res/leger/boisson.webp', cadrage: '32%', tags: ['vegetarien'] },
  { id: 'papaye', categorie: 'boissons', nom: 'Jus de Papaye', prix: 1800, description: 'Saveur douce et tropicale.', image: 'res/leger/papaye.webp', tags: ['vegetarien'] },
  { id: 'citronnade', categorie: 'boissons', nom: 'Citronnade', prix: 1500, description: 'Boisson fraîche au citron.', image: 'res/leger/citronnade.webp', tags: ['vegetarien'] },
  { id: 'coca', categorie: 'boissons', nom: 'Coca-Cola', prix: 1000, description: 'Bien frais, 33 cl.', image: 'res/leger/cocacola.webp', cadrage: '78%', tags: ['duJour', 'vegetarien'] },
  { id: 'fanta', categorie: 'boissons', nom: 'Fanta Orange', prix: 1000, description: 'Soda pétillant à l\'orange.', image: 'res/leger/fanta.webp', tags: ['vegetarien'] },
  { id: 'sprite', categorie: 'boissons', nom: 'Sprite', prix: 1000, description: 'Soda citron-lime rafraîchissant.', image: 'res/leger/sprite.webp', tags: ['vegetarien'] },
  { id: 'heineken', categorie: 'boissons', nom: 'Heineken', prix: 2500, description: 'Bière blonde importée, servie glacée.', image: 'res/leger/heineken.webp', cadrage: '85%', tags: ['duJour', 'alcool'] },
  { id: 'guinness', categorie: 'boissons', nom: 'Guinness', prix: 2800, description: 'Bière noire irlandaise.', image: 'res/leger/guinness.webp', tags: ['alcool'] },
  { id: 'redbull', categorie: 'boissons', nom: 'Boisson Énergisante', prix: 2000, description: 'Un coup de fouet bien frais.', image: 'res/leger/redbull.webp', tags: ['vegetarien'] },
  { id: 'sake', categorie: 'boissons', nom: 'Saké Japonais', prix: 3500, description: 'Alcool de riz traditionnel du Japon.', image: 'res/leger/sake.webp', tags: ['alcool'] },
  { id: 'vin', categorie: 'boissons', nom: 'Vin Français', prix: 5000, description: 'Vin rouge de Bordeaux.', image: 'res/leger/vin.webp', tags: ['alcool'] },
  { id: 'champagne', categorie: 'boissons', nom: 'Champagne', prix: 8000, description: 'Vin pétillant de prestige.', image: 'res/leger/champagne.webp', tags: ['alcool'] }
];

/* « Ça va avec » : la boisson proposée dans la fiche d'un plat.
   Pour un plat qui n'est pas dans la liste, on prend celle de sa catégorie. */
const ACCORDS = {
  garba: 'bissap', 'attieke-poisson': 'gingembre', 'alloco-poulet': 'bissap', kedjenou: 'gingembre',
  foutou: 'tamarin', placali: 'citronnade', 'sauce-arachide': 'tamarin', tiep: 'bissap',
  sushi: 'citronnade', burger: 'coca', pizza: 'coca', tacos: 'citronnade', curry: 'jus-mangue'
};
const ACCORDS_CATEGORIE = { local: 'bissap', etranger: 'citronnade', douceurs: 'jus-ananas' };

const TAGS = {
  epice: { nom: 'Épicé', icone: 'fa-solid fa-pepper-hot' },
  vegetarien: { nom: 'Végétarien', icone: 'fa-solid fa-leaf' },
  alcool: { nom: '18+', icone: 'fa-solid fa-wine-bottle' }
};
