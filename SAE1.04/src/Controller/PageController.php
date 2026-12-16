<?php

namespace App\Controller;

use App\Form\InscriptionType;
use App\Service\CvWord;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Symfony\Component\HttpFoundation\HeaderUtils;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpFoundation\ResponseHeaderBag;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Contracts\Translation\TranslatorInterface;

final class PageController extends AbstractController
{
    #[Route('/', name: 'app_home')]
    public function home(): Response
    {
        return $this->render('page/home.html.twig');
    }

    #[Route('/hobbies', name: 'app_hobbies')]
    public function hobbies(): Response
    {
        return $this->render('page/hobbies.html.twig');
    }

    #[Route('/cv', name: 'app_cv')]
    public function cv(): Response
    {
        return $this->render('page/cv.html.twig');
    }

    #[Route('/portfolio', name: 'app_portfolio')]
    public function portfolio(): Response
    {
        return $this->render('page/portfolio.html.twig');
    }

    #[Route('/inscription', name: 'app_inscription')]
    public function inscription(Request $request, TranslatorInterface $translator): Response
    {
        $form = $this->createForm(InscriptionType::class);
        $form->handleRequest($request);

        if ($form->isSubmitted() && $form->isValid()) {
            $request->getSession()->set('inscrit', $form->getData());
            $this->addFlash('success', $translator->trans('flash.thanks', ['%prenom%' => $form->get('prenom')->getData()]));

            return $this->redirectToRoute('app_inscription');
        }

        return $this->render('page/inscription.html.twig', [
            'form' => $form,
            'inscrit' => $request->getSession()->get('inscrit'),
        ]);
    }

    #[Route('/cv/pdf', name: 'app_cv_pdf')]
    public function cvPdf(Request $request, TranslatorInterface $translator): BinaryFileResponse|Response
    {
        if (!$request->getSession()->get('inscrit')) {
            $this->addFlash('warning', $translator->trans('flash.register_first'));

            return $this->redirectToRoute('app_inscription');
        }

        $fichier = $this->getParameter('kernel.project_dir') . '/documents/CV-Luc-Bevan.pdf';

        $reponse = $this->file($fichier, 'CV-Luc-Bevan.pdf', ResponseHeaderBag::DISPOSITION_ATTACHMENT);
        $reponse->headers->set('Content-Type', 'application/pdf');

        return $reponse;
    }

    #[Route('/cv/word', name: 'app_cv_word')]
    public function cvWord(Request $request, TranslatorInterface $translator, CvWord $cvWord): Response
    {
        if (!$request->getSession()->get('inscrit')) {
            $this->addFlash('warning', $translator->trans('flash.register_first'));

            return $this->redirectToRoute('app_inscription');
        }

        $langue = $request->getLocale();
        $nom = $langue === 'fr' ? 'CV-Luc-Bevan.docx' : 'CV-Luc-Bevan-' . strtoupper($langue) . '.docx';

        return new Response($cvWord->generer($langue), 200, [
            'Content-Type' => 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'Content-Disposition' => HeaderUtils::makeDisposition(HeaderUtils::DISPOSITION_ATTACHMENT, $nom),
        ]);
    }
}
