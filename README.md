# SAE1.04 - Se présenter sur internet

Salut ! Ici c'est le dépôt de mon site perso, fait pour la SAE1.04 du BUT Réseaux et Télécoms (IUT de Roanne, 1re année).

Le site est fait avec Symfony et le thème Bootswatch Quartz. Il y a :

- une page d'accueil
- une page sur mes loisirs
- mon CV
- mon e-portfolio de compétences (RT1, RT2, RT3)
- une page d'inscription pour pouvoir télécharger mon CV en PDF ou en Word

Le site existe en français et en anglais (bouton en haut à droite).

## Quelle branche prendre ?

Il y a une branche par version de PHP. Prenez celle qui correspond au PHP installé sur votre PC (`php -v` pour savoir) :

| Votre PHP | Branche  | Symfony |
|-----------|----------|---------|
| 8.1       | `php8.1` | 6.4     |
| 8.2       | `php8.2` | 7.4     |
| 8.3       | `php8.3` | 7.4     |
| 8.4       | `php8.4` | 8.2     |
| 8.5       | `php8.5` | 8.2     |
| 8.6       | `php8.6` | 8.2     |

Attention, la branche par défaut c'est `php8.6`, donc si vous avez un PHP plus vieux il faut bien changer de branche, sinon ça ne marchera pas.

Je travaille seulement sur `php8.6`. Les autres branches sont mises à jour toutes seules par un workflow GitHub Actions à chaque push.

## Lancer le site

Il faut PHP et Composer. Le Symfony CLI c'est mieux mais pas obligatoire.

```bash
git clone -b php8.3 https://github.com/Luc-Bevan/SAE1.04.git
cd SAE1.04/SAE1.04
composer install
symfony serve
```

(remplacez `php8.3` par votre branche)

Si vous n'avez pas le Symfony CLI :

```bash
php -S 127.0.0.1:8000 -t public
```

Puis allez sur http://127.0.0.1:8000

Important : le site est dans le dossier `SAE1.04/`, pas à la racine. Le `composer.json` et le `vendor/` qui sont à la racine viennent d'une ancienne version, il ne faut pas faire `composer install` à cet endroit-là.

## Où sont les choses

- `SAE1.04/src/Controller/PageController.php` : le contrôleur, une méthode par page
- `SAE1.04/templates/` : les pages en Twig
- `SAE1.04/translations/` : tous les textes, en français et en anglais
- `SAE1.04/public/css/` : Bootswatch et mon CSS
- `SAE1.04/public/images/` : les photos et captures du portfolio

## Voir qui a écrit quoi (moi, l'IA, Bootswatch...)

J'ai fait une petite extension VS Code qui colore le code selon sa provenance. Elle est dans le dépôt, dans `SAE1.04/.vscode/extension-provenance/`.

| Couleur | Provenance |
|---------|------------|
| vert | écrit par moi |
| orange | écrit par l'IA |
| bleu | externe : Bootstrap, Bootswatch, Symfony, Canva, Creative Commons... |
| cyan | CSS Bootswatch que j'ai modifié moi-même |
| violet | CSS Bootswatch modifié par l'IA |

### Installer l'extension

1. Clonez le dépôt (voir plus haut).
2. Copiez le dossier de l'extension dans le dossier des extensions de VS Code.

   Sous Windows (PowerShell), depuis la racine du dépôt :

   ```powershell
   Copy-Item -Recurse SAE1.04\.vscode\extension-provenance "$env:USERPROFILE\.vscode\extensions\local.provenance-1.0.0"
   ```

   Sous Linux ou macOS :

   ```bash
   cp -r SAE1.04/.vscode/extension-provenance ~/.vscode/extensions/local.provenance-1.0.0
   ```

3. Fermez complètement VS Code puis rouvrez-le. L'extension « Provenance du code » doit apparaître dans la liste des extensions installées.

### Utiliser l'extension

1. Ouvrez le dossier du dépôt (ou le dossier `SAE1.04/`) dans VS Code.
2. Ouvrez un fichier, par exemple `SAE1.04/templates/page/home.html.twig` ou `SAE1.04/public/css/app.css`. Le fond des lignes est coloré.
3. En passant la souris sur un morceau de code, une bulle indique sa provenance.
4. La légende des couleurs est en bas à droite, dans la barre d'état. Un clic dessus affiche ou masque les couleurs.
5. Les couleurs apparaissent aussi dans la barre de défilement, à droite, ce qui permet de voir d'un coup d'œil les parties faites par l'IA dans un long fichier.

Quelques précisions :

- Une ligne qui n'est dans aucune règle compte comme écrite par moi.
- Les classes Bootstrap (`class="..."`), les attributs `data-bs-*`, `aria-*` et `role` sont colorés en bleu, même au milieu d'une ligne que j'ai écrite : c'est le nom de la classe qui vient de Bootstrap, pas la ligne entière.
- `public/css/bootstrap.css` est le thème Bootswatch Quartz tel quel, donc tout en bleu.

Toutes les règles sont dans `SAE1.04/.vscode/provenance.json`. Sans VS Code, on peut lire ce fichier directement : pour chaque fichier du site, il liste les lignes ou les morceaux de texte et leur provenance (`moi`, `ia`, `externe`, `bsmoi`, `bsia`).

## Licence

Le contenu du site (textes, photos, CV) est sous licence Creative Commons BY-NC-ND 4.0.

Luc Bevan - RT1 B1
