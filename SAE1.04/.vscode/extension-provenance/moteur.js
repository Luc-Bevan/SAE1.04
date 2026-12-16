const path = require('path');

const NOMS = { moi: 'moi', ia: 'IA', externe: 'externe', bsmoi: 'Bootswatch modifié (moi)', bsia: 'Bootswatch modifié (IA)' };
const COULEURS = {
    moi: 'rgba(46, 160, 67, 0.20)',
    ia: 'rgba(240, 140, 0, 0.24)',
    externe: 'rgba(56, 139, 253, 0.22)',
    bsmoi: 'rgba(0, 200, 200, 0.28)',
    bsia: 'rgba(190, 80, 255, 0.28)',
};
const VIDES = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const OUVRANTS = { '{': '}', '[': ']', '(': ')' };
const TYPES = ['moi', 'ia', 'externe', 'bsmoi', 'bsia'];

const liste = v => (v === undefined ? [] : Array.isArray(v) ? v : [v]);
const echapper = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function blocsTwig(ligne) {
    return [...ligne.matchAll(/\{\{[\s\S]*?\}\}|\{%[\s\S]*?%\}/g)].map(m => [m.index, m.index + m[0].length]);
}

function calculer(document, config, regles) {
    const lignes = [];
    for (let i = 0; i < document.lineCount; i++) lignes.push(document.lineAt(i).text);
    const ext = path.extname(document.fileName || '').toLowerCase();
    const twig = ['.twig', '.html'].includes(ext);

    const base = lignes.map(l => (l.trim() === '' ? null : config.data.defaut || 'moi'));
    const morceaux = [];

    const chercher = (regle, r) => {
        lignes.forEach((l, i) => {
            if (base[i] === null) return;
            for (const m of l.matchAll(r)) {
                const debut = m.index;
                const fin = m.index + m[0].length;
                const bloc = twig && blocsTwig(l).find(([a, b]) => a <= debut && fin <= b);
                if (regle.segment) morceaux.push({ i, debut, fin, type: regle.type });
                else if (bloc) morceaux.push({ i, debut: bloc[0], fin: bloc[1], type: regle.type });
                else base[i] = regle.type;
                if (!m[0].length) break;
            }
        });
    };

    for (const regle of regles) {
        if (!TYPES.includes(regle.type)) continue;
        if (regle.tout) base.forEach((c, i) => { if (c !== null) base[i] = regle.type; });
        if (regle.debut) {
            const fin = regle.fin ? new RegExp(regle.fin) : null;
            for (let i = 0; i < lignes.length; i++) {
                if (!lignes[i].includes(regle.debut)) continue;
                let j = i;
                if (fin) {
                    j = i + 1;
                    while (j < lignes.length - 1 && !fin.test(lignes[j])) j++;
                }
                for (let k = i; k <= j; k++) if (base[k] !== null) base[k] = regle.type;
                i = j;
            }
        }
        for (const t of liste(regle.texte)) chercher(regle, new RegExp(echapper(t), 'g'));
        for (const r of liste(regle.regex)) chercher(regle, new RegExp(r, 'g'));
    }

    const auto = config.data.auto || [];
    for (const regle of auto.filter(r => !r.segment)) {
        const r = new RegExp(regle.regex);
        lignes.forEach((l, i) => { if (base[i] !== null && r.test(l)) base[i] = regle.type; });
    }

    const car = lignes.map((l, i) => (base[i] === null ? null : new Array(l.length).fill(base[i])));
    const remplir = (i, a, b, t) => { if (car[i]) for (let k = a; k < b; k++) car[i][k] = t; };

    for (const regle of auto.filter(r => r.segment)) {
        const r = new RegExp(regle.regex, 'g');
        lignes.forEach((l, i) => { for (const m of l.matchAll(r)) remplir(i, m.index, m.index + m[0].length, regle.type); });
    }
    for (const m of morceaux) remplir(m.i, m.debut, m.fin, m.type);

    heriter(lignes, car, ext);
    return car;
}

function heriter(lignes, car, ext) {
    const toute = (i, t) => { if (car[i] && t) car[i].fill(t); };

    if (['.twig', '.html'].includes(ext)) {
        const balises = [];
        const twig = [];
        lignes.forEach((l, i) => {
            if (!car[i]) return;
            const seulementFermeture = /^\s*(<\/[\w-]+>\s*)+$/.test(l);
            const blocs = blocsTwig(l);
            const dansTwig = k => blocs.some(([a, b]) => a <= k && k < b);
            for (const m of l.matchAll(/<(\/?)([a-zA-Z][\w-]*)[^>]*?(\/?)>/g)) {
                const nom = m[2].toLowerCase();
                const debut = m.index;
                const fin = m.index + m[0].length;
                if (!m[1]) {
                    const zone = car[i].slice(debut, fin);
                    const bootstrap = zone.some(t => t === 'externe' || t === 'bsia' || t === 'bsmoi');
                    if (bootstrap) {
                        for (let k = debut; k < fin; k++) {
                            if ((car[i][k] === 'moi' || car[i][k] === 'ia') && !dansTwig(k)) car[i][k] = 'externe';
                        }
                    }
                    if (!VIDES.has(nom) && !m[3]) balises.push({ nom, type: bootstrap ? 'externe' : car[i][debut] });
                    continue;
                }
                const k = balises.map(b => b.nom).lastIndexOf(nom);
                if (k < 0) continue;
                const ouverture = balises[k];
                balises.length = k;
                if (seulementFermeture) toute(i, ouverture.type);
                else for (let c = debut; c < fin; c++) car[i][c] = ouverture.type;
            }
            const seulementTwig = /^\s*\{%-?\s*(else|elseif\b.*|end\w+)\s*-?%\}\s*$/.test(l);
            for (const m of l.matchAll(/\{%-?\s*(\w+)/g)) {
                const mot = m[1];
                if (['for', 'if', 'block', 'macro', 'apply', 'with'].includes(mot)) {
                    if (mot === 'block' && /\{%-?\s*block\s+\w+\s+[^%]+%\}/.test(l) && !/\{%-?\s*block\s+\w+\s*-?%\}/.test(l)) continue;
                    twig.push(car[i][m.index]);
                } else if (mot === 'else' || mot === 'elseif') {
                    if (seulementTwig && twig.length) toute(i, twig[twig.length - 1]);
                } else if (mot.startsWith('end') && twig.length) {
                    const type = twig.pop();
                    if (seulementTwig) toute(i, type);
                }
            }
        });
        return;
    }

    if (['.php', '.js', '.css', '.ts'].includes(ext)) {
        const pile = [];
        lignes.forEach((l, i) => {
            const seulementFermeture = /^\s*[}\])][}\])\s;,]*$/.test(l);
            if (/^\s*\{\s*$/.test(l)) {
                for (let j = i - 1; j >= 0; j--) if (car[j]) { toute(i, car[j][lignes[j].search(/\S/)]); break; }
            }
            let premiere = true;
            let chaine = null;
            for (let c = 0; c < l.length; c++) {
                const ch = l[c];
                if (chaine) {
                    if (ch === '\\') c++;
                    else if (ch === chaine) chaine = null;
                    continue;
                }
                if (ch === '/' && l[c + 1] === '/' && ext !== '.css') break;
                if (ch === '"' || ch === "'" || ch === '`') { chaine = ch; continue; }
                if (OUVRANTS[ch]) pile.push({ type: car[i] ? car[i][c] : null });
                else if (ch === '}' || ch === ']' || ch === ')') {
                    const ouverture = pile.pop();
                    if (ouverture && premiere && seulementFermeture) toute(i, ouverture.type);
                    premiere = false;
                }
            }
        });
    }
}

function plages(vscode, document, car) {
    const resultat = Object.fromEntries(TYPES.map(t => [t, []]));
    car.forEach((types, i) => {
        if (!types) return;
        const l = document.lineAt(i).text;
        const debut = l.search(/\S/);
        const fin = l.trimEnd().length;
        if (debut < 0) return;
        let a = debut;
        for (let k = debut + 1; k <= fin; k++) {
            if (k === fin || types[k] !== types[a]) {
                resultat[types[a]].push({ range: new vscode.Range(i, a, i, k), hoverMessage: 'Provenance : ' + NOMS[types[a]] });
                a = k;
            }
        }
    });
    return resultat;
}

module.exports = { TYPES, NOMS, COULEURS, calculer, plages };
