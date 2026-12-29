/* La carte du suivi. C'est un schéma d'Abidjan dessiné à la main, pas une vraie carte :
   la lagune, le maquis, la commune du client et la moto qui avance par étapes. */
const MAQUIS = [222, 104];
const PONT_PLATEAU = [[198, 130], [189, 168], [190, 194], [197, 213]];
const PONT_MARCORY = [[240, 130], [252, 158], [250, 180], [247, 209]];

// les points par où passe la moto pour chaque commune, le dernier est l'arrivée
const TRAJETS = {
  'Plateau': [[203, 122], [184, 158]],
  'Adjamé': [[200, 96], [172, 102]],
  'Attécoubé': [[190, 90], [150, 92], [118, 114]],
  'Yopougon': [[180, 88], [130, 90], [92, 104], [58, 134]],
  'Abobo': [[214, 82], [186, 58]],
  'Anyama': [[214, 78], [206, 50], [214, 24]],
  'Cocody': [[246, 108], [274, 134]],
  'Bingerville': [[262, 110], [310, 112], [352, 136]],
  'Treichville': [...PONT_PLATEAU, [208, 230]],
  'Marcory': [...PONT_MARCORY, [242, 230]],
  'Koumassi': [...PONT_MARCORY, [264, 218], [292, 228]],
  'Port-Bouët': [...PONT_MARCORY, [264, 230], [268, 250], [276, 272]]
};

// une ligne douce qui passe par tous les points
function ligneDouce(points) {
  let d = `M${points[0].join(' ')}`;
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b, c, e] = [points[i - 1] || points[i], points[i], points[i + 1], points[i + 2] || points[i + 1]];
    d += ` C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6} ${c[1] - (e[1] - b[1]) / 6} ${c.join(' ')}`;
  }
  return d;
}

const ETAPES_MOTO = 8;

function creerCarte(conteneur, commune) {
  const points = [MAQUIS, ...(TRAJETS[commune] || TRAJETS.Cocody)];
  const arrivee = points[points.length - 1];
  const chemin = ligneDouce(points);
  // on cadre sur le trajet : une commune proche s'affiche de plus près
  const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
  const gauche = Math.min(...xs), droite = Math.max(...xs), haut = Math.min(...ys), bas = Math.max(...ys);
  const largeur = Math.min(400, Math.max(230, droite - gauche + 120, (bas - haut + 90) * 4 / 3));
  const hauteur = largeur * 0.75;
  const caler = (milieu, taille, max) => Math.max(0, Math.min(max - taille, milieu - taille / 2));
  const cadre = [caler((gauche + droite) / 2, largeur, 400), caler((haut + bas) / 2, hauteur, 300), largeur, hauteur];
  const k = largeur / 400; // les icônes et les noms gardent la même taille à l'écran
  // le nom de la lagune se met au premier endroit de l'eau qu'on voit en entier
  const eau = [[62, 226], [104, 212], [258, 200], [58, 198]].find(([x, y]) =>
    x > cadre[0] + 6 && x + 88 * k < cadre[0] + largeur - 6 && y > cadre[1] + 20 && y < cadre[1] + hauteur - 7);
  // les noms : celui de l'arrivée à l'opposé du maquis, sur le côté s'il est trop près du bord
  const plusHaut = arrivee[1] <= MAQUIS[1];
  const surLeCote = arrivee[1] < 40 || arrivee[1] > 250;
  const nomArrivee = surLeCote ? 'x="25" y="5" style="text-anchor:start"' : `y="${plusHaut ? -25 : 36}"`;
  conteneur.innerHTML = `
    <svg class="carte-suivi" viewBox="${cadre.join(' ')}" style="--k:${k}" role="img" aria-label="Schéma d'Abidjan : du maquis à ${echapper(commune)}">
      <defs>
        <pattern id="vagues" width="26" height="12" patternUnits="userSpaceOnUse">
          <path d="M0 7 q6.5 -5 13 0 t13 0" fill="none" class="carte-vague"/>
        </pattern>
      </defs>
      <rect width="400" height="300" class="carte-terre"/>
      <g class="carte-rues">
        <path d="M0 96 C80 78 140 92 222 104 S340 104 400 118"/>
        <path d="M222 104 C214 74 206 48 216 0"/>
        <path d="M58 134 C70 90 84 50 70 0"/>
        <path d="M222 104 C290 80 330 50 400 44"/>
        <path d="M274 134 C300 128 330 130 400 150"/>
      </g>
      <g id="eau">
        <path id="lagune" d="M0 176 C30 168 62 182 96 178 C120 175 132 162 139 134 C143 123 153 123 155 135 C158 162 172 190 188 197 C202 192 207 170 209 150 C211 139 221 139 223 150 C227 172 250 184 290 180 C330 175 365 184 400 172 L400 252 C340 264 280 254 220 261 C150 267 70 255 0 263 Z" class="carte-eau"/>
        <path d="M0 291 C120 279 280 279 400 289 V300 H0 Z" class="carte-eau"/>
        <path d="M0 176 C30 168 62 182 96 178 C120 175 132 162 139 134 C143 123 153 123 155 135 C158 162 172 190 188 197 C202 192 207 170 209 150 C211 139 221 139 223 150 C227 172 250 184 290 180 C330 175 365 184 400 172 L400 252 C340 264 280 254 220 261 C150 267 70 255 0 263 Z" fill="url(#vagues)"/>
      </g>
      <path d="M184 215 C204 204 244 205 272 209 C304 211 322 221 315 233 C306 248 260 249 226 247 C198 247 172 233 184 215 Z" class="carte-ile"/>
      <g class="carte-ponts"><path d="M189 190 L197 214"/><path d="M250 176 L247 211"/><path d="M266 243 L269 261"/></g>
      ${eau ? `<g transform="translate(${eau.join(' ')}) scale(${k})"><text class="carte-nom-eau">Lagune Ébrié</text></g>` : ''}
      ${Object.entries(TRAJETS).filter(([nom]) => nom !== commune).map(([, t]) => { const [x, y] = t[t.length - 1]; return `<circle cx="${x}" cy="${y}" r="3.2" class="carte-commune"/>`; }).join('')}
      <path d="${chemin}" class="carte-trajet"/>
      <path d="${chemin}" class="carte-parcouru" pathLength="1"/>
      <g transform="translate(${MAQUIS.join(' ')}) scale(${k})">
        <circle r="13" class="carte-maquis"/>
        <text class="carte-icone" y="4.5">&#xf2e7;</text>
        <text y="${plusHaut ? 36 : -25}" class="carte-nom">Le maquis</text>
      </g>
      <g transform="translate(${arrivee.join(' ')}) scale(${k})">
        <circle r="13" class="carte-arrivee"/>
        <text class="carte-icone" y="4.5">&#xf015;</text>
        <text ${nomArrivee} class="carte-nom">${echapper(commune)}</text>
      </g>
      <g class="carte-moto"><g transform="scale(${k})"><circle r="20"/><text class="carte-icone" y="7">&#xf21c;</text></g></g>
    </svg>`;
  const trajet = conteneur.querySelector('.carte-trajet');
  const parcouru = conteneur.querySelector('.carte-parcouru');
  const moto = conteneur.querySelector('.carte-moto');
  const longueur = trajet.getTotalLength();
  let derniere = -1;
  return {
    // la moto part quand la commande est « En route », puis elle avance d'étape en étape
    placer(avancement) {
      const depart = ETAPES_SUIVI[2].part;
      const part = Math.max(0, (avancement - depart) / (1 - depart));
      const etape = part >= 1 ? ETAPES_MOTO : Math.floor(part * ETAPES_MOTO);
      if (etape === derniere) return;
      derniere = etape;
      const p = trajet.getPointAtLength(longueur * etape / ETAPES_MOTO);
      moto.style.transform = `translate(${p.x}px, ${p.y}px)`;
      parcouru.style.strokeDashoffset = 1 - etape / ETAPES_MOTO;
    }
  };
}
