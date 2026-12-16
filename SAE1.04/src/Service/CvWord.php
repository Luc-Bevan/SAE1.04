<?php

namespace App\Service;

use Symfony\Contracts\Translation\TranslatorInterface;
use Twig\Environment;

final class CvWord
{
    public function __construct(
        private TranslatorInterface $translator,
        private Environment $twig,
    ) {
    }

    public function generer(string $langue): string
    {
        $t = fn (string $cle): string => $this->translator->trans($cle, [], null, $langue);
        $owner = $this->twig->getGlobals()['owner'];

        $corps = $this->paragraphe($owner['firstname'] . ' ' . $owner['lastname'], ['gras' => true, 'taille' => 36, 'centre' => true]);
        if (!str_starts_with($t('cv.dream_job'), '[')) {
            $corps .= $this->paragraphe($t('cv.dream_job'), ['taille' => 26, 'couleur' => '1F4E79', 'centre' => true]);
        }
        $intro = str_starts_with($owner['group'], '[')
            ? preg_replace('/,\s*\S+ %group%$/u', '', $t('cv.intro'))
            : str_replace('%group%', $owner['group'], $t('cv.intro'));
        $corps .= $this->paragraphe($owner['email'] . ' - ' . $intro, ['centre' => true]);
        $corps .= $this->paragraphe($t('cv.availability'), ['centre' => true, 'italique' => true]);

        $corps .= $this->titre($t('cv.education'));
        foreach (['but', 'certif', 'bac'] as $f) {
            $corps .= $this->element($t("cv.{$f}_date"), $t("cv.{$f}_title"), $f === 'bac' ? '' : $t("cv.{$f}_place"), '');
        }

        $corps .= $this->titre($t('cv.experience'));
        foreach (['job1', 'job2', 'job3'] as $j) {
            $corps .= $this->element($t("cv.{$j}_date"), $t("cv.{$j}_title"), $t("cv.{$j}_place"), $t("cv.{$j}_text"));
        }

        $corps .= $this->titre($t('cv.skills'));
        foreach (['tech' => 6, 'know_how' => 3, 'soft' => 3, 'other' => 2] as $groupe => $nombre) {
            $corps .= $this->paragraphe($t("cv.$groupe"), ['gras' => true, 'avant' => 120]);
            for ($i = 1; $i <= $nombre; ++$i) {
                $corps .= $this->paragraphe('• ' . $t("cv.$groupe$i"), ['retrait' => 360, 'apres' => 0]);
            }
        }

        return $this->zip([
            '[Content_Types].xml' => '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
                . '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
                . '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
                . '<Default Extension="xml" ContentType="application/xml"/>'
                . '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'
                . '</Types>',
            '_rels/.rels' => '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
                . '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
                . '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>'
                . '</Relationships>',
            'word/document.xml' => '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
                . '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'
                . $corps
                . '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr>'
                . '</w:body></w:document>',
        ]);
    }

    private function titre(string $texte): string
    {
        return $this->paragraphe($texte, ['gras' => true, 'taille' => 28, 'couleur' => '1F4E79', 'avant' => 360, 'trait' => true]);
    }

    private function element(string $date, string $intitule, string $lieu, string $description): string
    {
        $xml = $this->paragraphe($date, ['taille' => 18, 'couleur' => '595959', 'avant' => 120, 'apres' => 0]);
        $xml .= $this->paragraphe($intitule, ['gras' => true, 'apres' => 0]);
        if ($lieu !== '') {
            $xml .= $this->paragraphe($lieu, ['italique' => true, 'apres' => 0]);
        }
        if ($description !== '') {
            $xml .= $this->paragraphe($description, ['apres' => 0]);
        }

        return $xml;
    }

    private function paragraphe(string $texte, array $style = []): string
    {
        $p = '<w:spacing w:before="' . ($style['avant'] ?? 0) . '" w:after="' . ($style['apres'] ?? 80) . '"/>';
        if ($style['retrait'] ?? false) {
            $p .= '<w:ind w:left="' . $style['retrait'] . '"/>';
        }
        if ($style['trait'] ?? false) {
            $p .= '<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="1F4E79"/></w:pBdr>';
        }
        if ($style['centre'] ?? false) {
            $p .= '<w:jc w:val="center"/>';
        }

        $r = '<w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>';
        $r .= ($style['gras'] ?? false) ? '<w:b/>' : '';
        $r .= ($style['italique'] ?? false) ? '<w:i/>' : '';
        $r .= isset($style['couleur']) ? '<w:color w:val="' . $style['couleur'] . '"/>' : '';
        $r .= '<w:sz w:val="' . ($style['taille'] ?? 22) . '"/>';

        $texte = htmlspecialchars($texte, \ENT_XML1 | \ENT_QUOTES, 'UTF-8');

        return "<w:p><w:pPr>$p</w:pPr><w:r><w:rPr>$r</w:rPr><w:t xml:space=\"preserve\">$texte</w:t></w:r></w:p>";
    }

    private function zip(array $fichiers): string
    {
        $date = 0x21;
        $donnees = '';
        $sommaire = '';

        foreach ($fichiers as $nom => $contenu) {
            $crc = crc32($contenu);
            $taille = \strlen($contenu);
            $commun = pack('vvvvvVVVv', 20, 0x0800, 0, 0, $date, $crc, $taille, $taille, \strlen($nom));
            $position = \strlen($donnees);

            $donnees .= pack('V', 0x04034b50) . $commun . pack('v', 0) . $nom . $contenu;
            $sommaire .= pack('Vv', 0x02014b50, 20) . $commun . pack('vvvvVV', 0, 0, 0, 0, 0, $position) . $nom;
        }

        $fin = pack('VvvvvVVv', 0x06054b50, 0, 0, \count($fichiers), \count($fichiers), \strlen($sommaire), \strlen($donnees), 0);

        return $donnees . $sommaire . $fin;
    }
}
