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

## Licence

Le contenu du site (textes, photos, CV) est sous licence Creative Commons BY-NC-ND 4.0.

Luc Bevan - RT1 B1
