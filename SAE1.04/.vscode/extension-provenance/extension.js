const vscode = require('vscode');
const path = require('path');
const fs = require('fs');


let decorations = {};
let legende = [];
let configs = [];
let actif = true;
let moteur = require('./moteur');
const types = () => moteur.TYPES;

function rechargerMoteur() {
    try {
        delete require.cache[require.resolve('./moteur')];
        moteur = require('./moteur');
        creerDecorations();
        toutColorier();
    } catch (e) {
        vscode.window.showWarningMessage('Provenance : erreur dans moteur.js (' + e.message + ')');
    }
}

function creerDecorations() {
    for (const d of Object.values(decorations)) d.dispose();
    decorations = {};
    const couleurs = Object.assign({}, moteur.COULEURS, ...configs.map(c => c.data.couleurs || {}));
    for (const t of types()) {
        decorations[t] = vscode.window.createTextEditorDecorationType({
            backgroundColor: couleurs[t],
            overviewRulerColor: couleurs[t].replace(/[\d.]+\)$/, '0.9)'),
            overviewRulerLane: vscode.OverviewRulerLane.Left,
        });
    }
    for (const l of legende) l.dispose();
    legende = types().map((t, i) => {
        const item = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100 - i);
        item.text = '$(circle-filled) ' + moteur.NOMS[t];
        item.color = couleurs[t].replace(/[\d.]+\)$/, '1)');
        item.tooltip = 'Provenance : ' + moteur.NOMS[t] + ' (cliquer pour afficher / masquer)';
        item.command = 'provenance.basculer';
        item.show();
        return item;
    });
}

async function chargerConfigs() {
    const fichiers = await vscode.workspace.findFiles('**/.vscode/provenance.json', '{**/node_modules/**,**/vendor/**}');
    configs = [];
    for (const uri of fichiers) {
        try {
            const data = JSON.parse(fs.readFileSync(uri.fsPath, 'utf8'));
            configs.push({ chemin: uri.fsPath, racine: path.dirname(path.dirname(uri.fsPath)), data });
        } catch (e) {
            vscode.window.showWarningMessage('Provenance : ' + uri.fsPath + ' est invalide (' + e.message + ')');
        }
    }
    creerDecorations();
    toutColorier();
}

function trouver(document) {
    for (const c of configs) {
        const rel = path.relative(c.racine, document.uri.fsPath).split(path.sep).join('/');
        if (!rel.startsWith('..') && c.data.fichiers && c.data.fichiers[rel]) {
            return { config: c, rel, regles: c.data.fichiers[rel] };
        }
    }
    return null;
}

function colorier(editor) {
    if (!editor || !decorations[types()[0]]) return;
    const trouve = actif ? trouver(editor.document) : null;
    const p = trouve ? moteur.plages(vscode, editor.document, moteur.calculer(editor.document, trouve.config, trouve.regles)) : {};
    for (const t of types()) if (decorations[t]) editor.setDecorations(decorations[t], p[t] || []);
}

function toutColorier() {
    for (const e of vscode.window.visibleTextEditors) colorier(e);
}

function marquer(type) {
    const editor = vscode.window.activeTextEditor;
    if (!editor) return;
    let trouve = trouver(editor.document);
    if (!trouve) {
        const c = configs.find(c => !path.relative(c.racine, editor.document.uri.fsPath).startsWith('..'));
        if (!c) {
            vscode.window.showWarningMessage('Provenance : aucun .vscode/provenance.json pour ce fichier.');
            return;
        }
        const rel = path.relative(c.racine, editor.document.uri.fsPath).split(path.sep).join('/');
        c.data.fichiers = c.data.fichiers || {};
        c.data.fichiers[rel] = [];
        trouve = { config: c, rel, regles: c.data.fichiers[rel] };
    }
    const textes = new Set();
    const morceaux = new Set();
    for (const s of editor.selections) {
        if (s.isSingleLine && !s.isEmpty) {
            morceaux.add(editor.document.getText(s));
            continue;
        }
        for (let i = s.start.line; i <= s.end.line; i++) {
            const t = editor.document.lineAt(i).text.trim();
            if (t) textes.add(t);
        }
    }
    if (!textes.size && !morceaux.size) return;
    if (textes.size) trouve.regles.push({ type, texte: [...textes] });
    if (morceaux.size) trouve.regles.push({ type, texte: [...morceaux], segment: true });
    fs.writeFileSync(trouve.config.chemin, JSON.stringify(trouve.config.data, null, 2) + '\n', 'utf8');
    colorier(editor);
}

function activate(context) {
    context.subscriptions.push(
        vscode.commands.registerCommand('provenance.basculer', () => { actif = !actif; toutColorier(); }),
        ...['moi', 'ia', 'externe'].map(t => vscode.commands.registerCommand('provenance.' + t, () => marquer(t))),
        vscode.commands.registerCommand('provenance.marquer', async () => {
            const choix = await vscode.window.showQuickPick(types().map(t => ({ label: moteur.NOMS[t], type: t })), { placeHolder: 'Provenance des lignes sélectionnées' });
            if (choix) marquer(choix.type);
        }),
        vscode.window.onDidChangeVisibleTextEditors(toutColorier),
        vscode.workspace.onDidChangeTextDocument(e => {
            for (const ed of vscode.window.visibleTextEditors) if (ed.document === e.document) colorier(ed);
        }),
        { dispose: () => { for (const d of Object.values(decorations)) d.dispose(); for (const l of legende) l.dispose(); } },
    );
    const watcher = vscode.workspace.createFileSystemWatcher('**/.vscode/provenance.json');
    watcher.onDidChange(chargerConfigs);
    watcher.onDidCreate(chargerConfigs);
    watcher.onDidDelete(chargerConfigs);
    context.subscriptions.push(watcher);
    let attente;
    const surveillance = fs.watch(path.join(__dirname, 'moteur.js'), () => {
        clearTimeout(attente);
        attente = setTimeout(rechargerMoteur, 200);
    });
    context.subscriptions.push({ dispose: () => surveillance.close() });
    chargerConfigs();
}

module.exports = { activate, deactivate() {} };
