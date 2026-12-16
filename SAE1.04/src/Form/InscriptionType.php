<?php

namespace App\Form;

use Symfony\Component\Form\AbstractType;
use Symfony\Component\Form\Extension\Core\Type\EmailType;
use Symfony\Component\Form\Extension\Core\Type\SubmitType;
use Symfony\Component\Form\Extension\Core\Type\TextType;
use Symfony\Component\Form\FormBuilderInterface;
use Symfony\Component\Validator\Constraints as Assert;
use Symfony\Contracts\Translation\TranslatorInterface;

class InscriptionType extends AbstractType
{
    public function __construct(private TranslatorInterface $translator)
    {
    }

    public function buildForm(FormBuilderInterface $builder, array $options): void
    {
        $erreur = fn (string $cle): string => $this->translator->trans('form.' . $cle);

        $builder
            ->add('nom', TextType::class, [
                'label' => 'form.nom',
                'constraints' => [new Assert\NotBlank(message: $erreur('nom_vide'))],
            ])
            ->add('prenom', TextType::class, [
                'label' => 'form.prenom',
                'constraints' => [new Assert\NotBlank(message: $erreur('prenom_vide'))],
            ])
            ->add('email', EmailType::class, [
                'label' => 'form.email',
                'constraints' => [
                    new Assert\NotBlank(message: $erreur('email_vide')),
                    new Assert\Email(message: $erreur('email_invalide')),
                ],
            ])
            ->add('entreprise', TextType::class, [
                'label' => 'form.entreprise',
                'required' => false,
            ])
            ->add('envoyer', SubmitType::class, [
                'label' => 'form.submit',
                'attr' => ['class' => 'btn btn-primary'],
            ]);
    }
}
