import type { ReactNode } from 'react';
import type { ConventionPublic, UserBrief } from '@/client';
import { formatDateShort, formatDateTime, formatMoney } from '@/lib/format';

/** Bump when the text below changes. */
const CONVENTION_VERSION = '25/10/2024';
const PLACE = 'Villeneuve d’Ascq';

const CONDITION_LABELS: Record<string, string> = {
  new: 'Neuf',
  good: 'Bon état',
  degraded: 'Dégradé',
};

/** "Jean-Pierre Dupont" → "J-P.D." */
function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  return (
    words
      .map((w) =>
        w
          .split('-')
          .map((part) => part.charAt(0).toLocaleUpperCase('fr'))
          .join('-'),
      )
      .join('.') + '.'
  );
}

/** Stylised initials standing in for a handwritten signature. */
function Signature({ user, signedAt }: { user?: UserBrief | null; signedAt?: string | null }) {
  if (!user || !signedAt) {
    return <span className="text-sm italic text-neutral-400">En attente de signature</span>;
  }
  return (
    <div>
      <p className="-rotate-3 font-signature text-4xl font-semibold leading-none text-blue-900">
        {initials(user.name)}
      </p>
      <p className="mt-1.5 text-xs text-neutral-500">Signé le {formatDateTime(signedAt)}</p>
    </div>
  );
}

function Article({ title, sub, children }: { title: string; sub?: boolean; children: ReactNode }) {
  return (
    <section className={sub ? 'mt-3 pl-6' : 'mt-5'}>
      <h3 className="font-semibold underline underline-offset-2">{title}</h3>
      <div className="mt-1 space-y-2">{children}</div>
    </section>
  );
}

export function ConventionDocument({ convention }: { convention: ConventionPublic }) {
  const { loan, president, vp_tech, reason } = convention;

  return (
    <article className="print-area mx-auto max-w-3xl rounded-card bg-white p-8 text-[15px] leading-relaxed text-neutral-900 shadow-lg sm:p-12">
      <p className="text-xs font-semibold text-neutral-500">
        Convention d’emprunt et utilisation du matériel CLAP (version du {CONVENTION_VERSION})
      </p>

      <header className="mt-6 flex items-center gap-4 border-b-8 border-neutral-900 pb-4">
        <img src="/logo-clap.png" alt="" className="size-14 shrink-0" />
        <h1 className="font-display text-3xl font-bold uppercase leading-tight">
          Convention d’emprunt et utilisation du matériel CLAP
        </h1>
      </header>

      <div className="mt-6 space-y-4 text-justify">
        <p>
          Le matériel audiovisuel du CLAP est possession de CLA, et la commission est chargée de sa
          bonne tenue ainsi que de sa mise à disposition aux membres de CLA, de{' '}
          <strong>manière gratuite</strong>.
        </p>
        <p>
          Centrale Lille Audiovisuel Production est donc un intermédiaire de choix pour vos
          créations audiovisuelles personnelles, scolaires ou associatives. Si vous avez des
          questions, n’hésitez pas à vous adresser aux membres de l’association qui seront ravis de
          vous expliquer les différents types de matériel à votre disposition, leur fonctionnement…
        </p>
        <p>
          Nous tenons donc à vous rappeler que le respect du matériel et des dates d’emprunt est
          indispensable pour que chacun ait toujours accès à des caméras, des micros, des trépieds
          en bon état et en temps voulu.
        </p>
        <div>
          <p className="underline underline-offset-2">Personnes à contacter</p>
          <p>Responsables en charge des emprunts :</p>
          <p>
            <strong>{vp_tech.name}</strong>, Vice-Président(e) Technique du CLAP
          </p>
          <p>
            <strong>{president.name}</strong>, Président(e) du CLAP
          </p>
        </div>
      </div>

      <div className="mt-6 border-t-8 border-neutral-900 pt-6 text-justify">
        <p>
          Je, soussigné(e) <strong>{loan.borrower.name}</strong> atteste être{' '}
          <strong>membre de Centrale Lille Associations.</strong> Je m’engage à respecter les
          conditions d’emprunts établies par Centrale Lille Audiovisuel Production, énoncées
          ci-dessous :
        </p>

        <Article title="Article 1 : Décharge de responsabilité">
          <p>
            L’emprunteur décharge CLAP de toute responsabilité lors de son utilisation du matériel,
            drone compris, durant la période d’emprunt. Ainsi, CLAP ne pourrait être tenu
            responsable des dommages sur autrui et matériels qu’il pourrait causer lors de
            l’utilisation du matériel.
          </p>
          <Article sub title="Article 1.1 : Respect du droit à l’image">
            <p>
              L’emprunteur respecte la réglementation en vigueur lors de l’utilisation du matériel
              prêté par Centrale Lille Audiovisuel Production (CLAP), notamment en ce qui concerne
              le droit à l’image.
            </p>
          </Article>
          <Article sub title="Article 1.2 : Responsabilité civile de l’emprunteur">
            <p>
              L’emprunteur doit s’assurer de respecter toutes les lois et réglementations
              applicables à l’utilisation des équipements, y compris les éventuelles autorisations
              administratives nécessaires, notamment pour l’utilisation du drone. En cas d’incident
              ou de délit commis avec le matériel, la responsabilité de l’emprunteur est la seule
              pouvant être mise en cause.
            </p>
          </Article>
          <Article sub title="Article 1.3 : Réglementation liée au drone">
            <p>
              L’emprunteur certifie être informé qu’il peut retrouver les informations concernant
              cette réglementation sur le site du gouvernement accessible à cette adresse :{' '}
              <a
                href="https://www.service-public.fr"
                target="_blank"
                rel="noreferrer"
                className="text-blue-700 underline"
              >
                www.service-public.fr
              </a>
              . Il certifie être informé qu’il est recommandé de suivre la formation «{' '}
              <strong>formation catégorie Ouverte A1/A3</strong> » avant l’utilisation du drone.
            </p>
          </Article>
        </Article>

        <Article title="Article 2 : Propriété du matériel et bonne utilisation">
          <p>
            Le matériel reste propriété de CLA. La présente convention n’implique aucun transfert de
            droits sur le matériel prêté, sans demande validée par les membres du CLAP en charge des
            prêts. L’emprunteur s’engage à restituer le matériel dans l’état initial constaté lors
            du prêt, à l’exception de l’usure normale liée à un usage conforme.
          </p>
        </Article>

        <Article title="Article 3 : Prise de connaissance du matériel">
          <p>
            L’emprunteur certifie avoir pris connaissance de l’état du matériel avant le prêt et
            avoir noté, en présence d’un membre du bureau de l’association CLAP, les éventuels
            dégâts déjà présents sur le matériel.
          </p>
        </Article>

        <Article title="Article 4 : Durée du prêt et prolongation">
          <p>
            Le prêt est consenti{' '}
            <strong>
              du {formatDateShort(loan.start_date)} au {formatDateShort(loan.end_date)}
            </strong>
            .
          </p>
          <p>
            La durée du prêt pourra toutefois être prolongée si la demande est explicitement
            formulée et validée par les membres du CLAP en charge des emprunts, sans besoin d’une
            nouvelle version de la convention présente.
          </p>
          <p>
            En l’absence de demande de prolongation validée, tout retard dans la restitution sera
            considéré comme un manquement aux termes de cette convention, pouvant entraîner des
            retenues sur la caution (voir article 5).
          </p>
        </Article>

        <Article title="Article 5 : Conditions de retour">
          <Article sub title="Article 5.1 : Retour du matériel à la date convenue">
            <p>
              L’emprunteur s’engage à <strong>rendre la totalité du matériel</strong> emprunté à la
              date convenue, stipulée dans la présente convention (ou à la nouvelle date convenue en
              cas de prolongation autorisée). Tout retard ou absence de restitution sans
              notification préalable entraînera{' '}
              <strong>l’encaissement automatique de 10 % de la caution</strong>. Si le matériel
              restitué est incomplet, un montant proportionnel à la valeur du matériel manquant
              pourra être prélevé en complément.
            </p>
          </Article>
          <Article sub title="Article 5.2 : Retour du matériel en bon état et propre">
            <p>
              L’emprunteur s’engage à <strong>restituer le matériel dans un état propre</strong>,
              prêt à l’utilisation et sans résidu (e.g., sable, poussière, liquide). Tout matériel
              restitué sali ou nécessitant un nettoyage approfondi entraînera{' '}
              <strong>une retenue de 20 % de la caution</strong> pour couvrir les frais de remise en
              état.
            </p>
            <p>
              Si le nettoyage du matériel nécessite une intervention extérieure professionnelle, les
              frais supplémentaires seront à la charge de l’emprunteur.
            </p>
          </Article>
          <Article sub title="Article 5.3 : Restitution en intégralité">
            <p>
              Tout matériel emprunté doit <strong>être restitué dans son intégralité</strong>,{' '}
              <strong>comprenant les accessoires</strong> (câbles, batteries, chargeurs, étuis,
              etc.) initialement fournis. En cas de restitution incomplète, des frais seront
              appliqués pour compenser les éléments manquants, pouvant aller jusqu’à l’encaissement
              total de la caution si les éléments essentiels au bon fonctionnement du matériel font
              défaut (voir article 7).
            </p>
          </Article>
        </Article>

        <Article title="Article 6 : Dégradation du matériel">
          <p>
            Après retour du matériel, toute réclamation concernant les dégradations du matériel
            émise par le CLAP doit être effectuée dans un{' '}
            <strong>délai de 15 jours après la restitution</strong>. Passé ce délai, l’emprunteur
            sera considéré comme libéré de ses obligations.
          </p>
          <Article sub title="Article 6.1 : Devoir d’information">
            <p>
              L’emprunteur s’engage à <strong>informer CLAP de toutes les dégradations</strong> que
              le matériel (y compris le drone) a pu subir lors du prêt. Toutes omissions volontaires
              d’un dégât qui rend l’utilisation du matériel difficile ou impossible pourra entraîner
              des poursuites et l’encaissement de la caution de manière partielle ou totale.
            </p>
          </Article>
          <Article sub title="Article 6.2 : Dégradation n’empêchant pas le fonctionnement normal">
            <p>
              L’emprunteur certifie être informé que, si à l’issue du prêt le matériel présente des
              dégradations (impacts, rayures, fissures, grincements, bris, …) n’empêchant pas son
              fonctionnement normal,{' '}
              <strong>la moitié de sa caution pour celui-ci sera encaissée.</strong> Les
              dégradations liées à une usure normale, résultant d’un usage conforme aux consignes
              fournies, ne seront pas considérées comme motif de retenue de caution.
            </p>
          </Article>
          <Article sub title="Article 6.3 : Dégradation empêchant le fonctionnement">
            <p>
              L’emprunteur certifie être informé que, si à l’issue du prêt le matériel est hors
              service, <strong>la caution pour celui-ci sera totalement encaissée.</strong> Si les
              frais de réparation ou de remplacement dépassent le montant de la caution,
              l’emprunteur sera informé et devra régler le complément sous <strong>31 jours</strong>
              .
            </p>
          </Article>
        </Article>

        <Article title="Article 7 : Perte d’accessoire">
          <p>
            L’emprunteur s’engage <strong>à rapporter ou racheter tout accessoire</strong> (batterie
            de caméra, vis de trépied, carte SD, cache objectif, pochette de transport, lanière, …)
            manquant au moment du retour ou dégradé, dans un{' '}
            <strong>délai de 15 jours suivant la fin de l’emprunt</strong>. Les accessoires
            manquants ou endommagés devront être remplacés par des modèles identiques ou
            compatibles, validés au préalable par CLAP. Dans le cas contraire, la{' '}
            <strong>totalité de la caution sera encaissée.</strong>
          </p>
        </Article>

        <div className="mt-8 space-y-3 font-semibold">
          <p>
            Je, l’emprunteur, atteste avoir pris connaissance de l’ensemble de ces conditions et
            m’engage à les respecter lors de mon emprunt
            {reason ? ' pour motif :' : '.'}
          </p>
          {reason && <p className="font-normal">{reason}</p>}
          <p>
            Montant de la caution :{' '}
            <span className="tabular-nums">{formatMoney(loan.total_deposit_cents)}</span>
          </p>
          <p>
            Le {formatDateShort(convention.created_at)} à {PLACE}
          </p>
        </div>
      </div>

      <table className="mt-6 w-full border-collapse text-left text-sm [&_td]:border [&_td]:border-neutral-300 [&_td]:p-3 [&_th]:border [&_th]:border-neutral-300 [&_th]:p-3">
        <thead>
          <tr>
            <th className="w-32" />
            <th>L’emprunteur</th>
            <th>Le responsable de l’emprunt</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th>Nom Prénom</th>
            <td>{loan.borrower.name}</td>
            <td>{convention.clap_signer?.name ?? '—'}</td>
          </tr>
          <tr>
            <th>Signature</th>
            <td className="h-24 align-middle">
              <Signature user={loan.borrower} signedAt={convention.borrower_signed_at} />
            </td>
            <td className="h-24 align-middle">
              <Signature user={convention.clap_signer} signedAt={convention.clap_signed_at} />
            </td>
          </tr>
        </tbody>
      </table>

      <section className="mt-10 break-before-page">
        <h2 className="text-center font-semibold">Détail de l’emprunt</h2>
        <table className="mt-4 w-full border-collapse text-left text-sm [&_td]:border [&_td]:border-neutral-400 [&_td]:px-3 [&_td]:py-1.5 [&_th]:border [&_th]:border-neutral-400 [&_th]:px-3 [&_th]:py-2">
          <thead>
            <tr>
              <th>Article</th>
              <th className="w-36">État</th>
            </tr>
          </thead>
          <tbody>
            {loan.loaned_items.map((li) => (
              <tr key={li.id}>
                <td>{li.item.name}</td>
                <td>{CONDITION_LABELS[li.item.condition] ?? li.item.condition}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </article>
  );
}
