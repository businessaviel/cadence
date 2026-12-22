import type { LangCode } from '../i18n';

export const LEGAL_CONTACT_EMAIL = 'business.aviel7@gmail.com';
export const LEGAL_UPDATED_AT_FR = '21 décembre 2026';
export const LEGAL_UPDATED_AT_EN = 'December 21, 2026';

export const PPA_EMAIL = 'ppa@justice.gov.il';
export const PPA_URL =
  'https://www.gov.il/en/departments/the_privacy_protection_authority';

export type StructuredLegalKind = 'terms' | 'privacy' | 'legal';

export interface LegalSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface LegalDocument {
  title: string;
  updatedLabel: string;
  intro: string;
  sections: LegalSection[];
}

const FR_DOCUMENTS: Record<StructuredLegalKind, LegalDocument> = {
  terms: {
    title: "Conditions Générales d'Utilisation (CGU)",
    updatedLabel: `Dernière mise à jour : ${LEGAL_UPDATED_AT_FR}`,
    intro:
      "Les présentes Conditions Générales d'Utilisation régissent l'accès et l'utilisation de Cadence, une application web de suivi d'habitudes éditée en Israël, 100 % gratuite, sans publicité et sans vente de données.",
    sections: [
      {
        heading: '1. Éditeur et objet du service',
        paragraphs: [
          "Cadence est éditée en Israël à titre personnel et non professionnel par un particulier (sans société commerciale). L'application permet de créer, suivre et analyser ses habitudes quotidiennes depuis un navigateur ou en tant qu'application web installable (PWA).",
          `Pour toute question relative aux présentes CGU, vous pouvez contacter l'éditeur à l'adresse : ${LEGAL_CONTACT_EMAIL}.`,
        ],
      },
      {
        heading: '2. Âge minimum',
        paragraphs: [
          'Ce service est réservé aux personnes âgées de 18 ans et plus. Si tu as moins de 18 ans, tu ne peux pas créer de compte. Conformément au droit israélien, les mineurs de moins de 18 ans doivent obtenir le consentement de leur représentant légal pour utiliser ce service.',
          `Un projet d'amendement israélien (n°15) envisage la possibilité pour certains mineurs de plus de 14 ans de consentir seuls à des services en ligne, mais il n'est pas encore en vigueur. À ce jour, le seuil applicable sur Cadence est donc fixé à 18 ans. Tout compte ouvert en violation de cette règle pourra être supprimé sur simple demande à ${LEGAL_CONTACT_EMAIL}.`,
        ],
      },
      {
        heading: '3. Compte utilisateur et accès',
        paragraphs: [
          "L'accès aux fonctionnalités de synchronisation nécessite la création d'un compte (e-mail et mot de passe, ou connexion via Google). L'authentification est assurée par Google Firebase.",
        ],
        bullets: [
          'Vous vous engagez à fournir une adresse e-mail valide et à préserver la confidentialité de vos identifiants.',
          'Vous êtes responsable des activités effectuées depuis votre compte.',
          'Cadence est destiné à un usage personnel, loyal et conforme au droit israélien.',
        ],
      },
      {
        heading: '4. Vos données, portabilité et effacement',
        paragraphs: [
          "Vous conservez l'entière propriété des habitudes, séries, records et préférences que vous saisissez dans Cadence. Aucune donnée n'est revendue, cédée à des tiers ou exploitée à des fins publicitaires.",
        ],
        bullets: [
          "Droit à la portabilité des données : vous pouvez exporter l'intégralité de vos données au format JSON à tout moment depuis Paramètres → Exporter.",
          `Droit à l'effacement : vous pouvez supprimer toutes vos habitudes immédiatement depuis Paramètres → Tout supprimer, ou demander la suppression définitive de votre compte par e-mail à ${LEGAL_CONTACT_EMAIL} (sauf raison légale impérieuse de conservation).`,
        ],
      },
      {
        heading: '5. Disponibilité et limites techniques',
        paragraphs: [
          "Cadence est fournie gratuitement « en l'état », sans garantie de disponibilité permanente ni d'absence totale d'erreurs. L'éditeur se réserve le droit de faire évoluer ou d'interrompre tout ou partie du service à tout moment.",
          "Le mode hors ligne repose sur le cache local IndexedDB de votre navigateur. Les notifications de rappel locales dépendent des autorisations et des restrictions de votre navigateur ou système d'exploitation (notamment sur iOS lorsque l'application est fermée).",
        ],
      },
      {
        heading: '6. Hébergement',
        paragraphs: [
          "Le service et les données utilisateur sont hébergés sur Google Firebase (Google Cloud) — Google LLC, 1600 Amphitheatre Parkway, Mountain View, CA 94043, États-Unis et Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irlande. Les données peuvent être stockées sur des serveurs situés hors d'Israël, avec des garanties appropriées (clauses contractuelles types et décision d'adéquation).",
        ],
      },
      {
        heading: '7. Évolution des CGU',
        paragraphs: [
          `L'éditeur peut modifier les présentes CGU afin d'adapter le service aux évolutions techniques ou légales. La date de dernière mise à jour affichée en haut de cette page (${LEGAL_UPDATED_AT_FR}) fait foi.`,
        ],
      },
      {
        heading: '8. Droit applicable et juridiction compétente',
        paragraphs: [
          "Les présentes CGU sont régies par le droit israélien, incluant notamment la Protection of Privacy Law, 5741-1981 (PPL). En cas de différend, une solution amiable sera recherchée en priorité. À défaut d'accord, les tribunaux compétents en Israël seront seuls saisis du litige.",
        ],
      },
    ],
  },
  privacy: {
    title: 'Politique de confidentialité',
    updatedLabel: `Dernière mise à jour : ${LEGAL_UPDATED_AT_FR}`,
    intro:
      'La protection de votre vie privée est au cœur de Cadence. Cette politique explique quelles données sont traitées, où elles sont hébergées et comment exercer vos droits conformément à la Protection of Privacy Law, 5741-1981 (PPL) israélienne et à ses règlements.',
    sections: [
      {
        heading: '1. Responsable du traitement',
        paragraphs: [
          `Cadence est éditée en Israël par un particulier agissant à titre non professionnel (pas de société). Pour toute question relative à vos données personnelles ou pour exercer vos droits, contactez : ${LEGAL_CONTACT_EMAIL}.`,
        ],
      },
      {
        heading: '2. Cadre légal applicable',
        paragraphs: [
          "Le traitement des données personnelles repose principalement sur la Protection of Privacy Law, 5741-1981 (PPL) et les Privacy Protection Regulations (Data Security), 5777-2017. L'amendement n°13 à la PPL (entré en vigueur le 15 août 2025) a modernisé ce cadre juridique et renforcé les obligations de transparence et de sécurité.",
          "La Commission européenne a par ailleurs accordé à Israël une décision d'adéquation au RGPD (maintenue), autorisant les transferts de données personnelles depuis l'Union européenne vers Israël.",
        ],
      },
      {
        heading: '3. Données collectées',
        paragraphs: [
          "Cadence applique un principe de minimisation : seules les données strictement nécessaires au fonctionnement de l'application sont enregistrées.",
        ],
        bullets: [
          "Données de compte (via Firebase Authentication) : adresse e-mail, identifiant unique (UID), et le cas échéant nom d'affichage et URL de photo de profil fournis par Google.",
          "Données d'habitudes (via Cloud Firestore) : nom des habitudes, emoji, dates complétées, dates protégées (gels de série), séries et records personnels, badges débloqués.",
          "Préférences applicatives : langue de l'interface, activation et heure du rappel quotidien, date du dernier rappel affiché.",
        ],
      },
      {
        heading: '4. Finalités et base légale',
        bullets: [
          "Exécution du service : créer votre compte, synchroniser vos habitudes entre appareils et afficher vos statistiques.",
          'Consentement : afficher des notifications locales de rappel uniquement après votre autorisation explicite, révocable à tout moment.',
          'Aucune finalité marketing, aucun profilage publicitaire et aucune prise de décision automatisée.',
        ],
      },
      {
        heading: '5. Hébergeur et transferts internationaux',
        paragraphs: [
          "Vos données sont stockées sur Google Firebase (Google Cloud) — Google LLC, 1600 Amphitheatre Parkway, Mountain View, CA 94043, États-Unis et Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irlande. Les serveurs de Google peuvent être situés hors d'Israël.",
          "Des garanties appropriées sont en place pour encadrer ces transferts : clauses contractuelles types (CCT) et décision d'adéquation UE-Israël (maintenue par la Commission européenne). Chaque utilisateur ne peut accéder qu'à ses propres documents grâce aux règles de sécurité Firestore.",
        ],
      },
      {
        heading: '6. Absence de partage à des tiers et de publicité',
        paragraphs: [
          "Cadence ne vend, ne loue et ne partage aucune donnée personnelle avec des tiers commerciaux. L'application ne contient aucune publicité, aucun réseau publicitaire et aucun outil de ciblage.",
        ],
      },
      {
        heading: '7. Cookies et stockage local',
        paragraphs: [
          "Cadence n'utilise aucun cookie de tracking, aucun traceur publicitaire et aucun outil d'analyse tiers intrusif.",
          "Seuls des stockages techniques locaux indispensables au fonctionnement sont utilisés dans votre navigateur : session d'authentification Firebase, cache hors ligne (IndexedDB), préférence de langue et mise en cache statique de l'application (Service Worker).",
        ],
      },
      {
        heading: '8. Âge minimum',
        paragraphs: [
          'Ce service est réservé aux personnes âgées de 18 ans et plus. Si tu as moins de 18 ans, tu ne peux pas créer de compte. Conformément au droit israélien, les mineurs de moins de 18 ans doivent obtenir le consentement de leur représentant légal pour utiliser ce service.',
          `En droit israélien, les mineurs de moins de 18 ans sont généralement considérés comme n'ayant pas la capacité juridique de consentir seuls. Un projet d'amendement (n°15) envisage un consentement autonome dès 14 ans pour certains services en ligne, mais il n'est pas encore en vigueur. Si vous constatez qu'un mineur de moins de 18 ans a transmis des données sans consentement légal, écrivez à ${LEGAL_CONTACT_EMAIL} pour obtenir leur suppression.`,
        ],
      },
      {
        heading: '9. Durée de conservation',
        paragraphs: [
          "Vos données sont conservées tant que votre compte reste actif afin d'assurer le suivi de vos habitudes. Si vous supprimez vos habitudes depuis l'application, elles sont immédiatement effacées de Firestore. En cas de demande de suppression de compte par e-mail, le compte et l'ensemble des données associées sont supprimés dans un délai maximal de 30 jours, sauf raison légale impérieuse de conservation.",
        ],
      },
      {
        heading: '10. Droits des personnes concernées',
        paragraphs: [
          'Conformément à la Protection of Privacy Law, 5741-1981 (PPL) israélienne et aux standards applicables, vous disposez des droits suivants :',
        ],
        bullets: [
          "Droit d'être informé sur le traitement de vos données personnelles.",
          "Droit d'accès aux données enregistrées dans votre compte.",
          'Droit de rectification des données inexactes ou incomplètes.',
          `Droit à l'effacement (droit à l'oubli) — sauf raison légale impérieuse de conservation — via Paramètres → Tout supprimer ou par e-mail à ${LEGAL_CONTACT_EMAIL}.`,
          'Droit à la limitation du traitement.',
          "Droit à la portabilité des données : téléchargement de l'intégralité de vos données au format JSON depuis Paramètres → Exporter.",
          "Droit d'opposition au traitement.",
          'Droit de retirer votre consentement à tout moment (notamment pour les notifications de rappel dans les paramètres du navigateur ou de Cadence).',
          `Droit de déposer une plainte auprès de la Privacy Protection Authority (PPA) : ${PPA_URL}.`,
        ],
      },
      {
        heading: '11. Autorité de contrôle',
        paragraphs: [
          "L'autorité de contrôle compétente en Israël est la Privacy Protection Authority (PPA) :",
        ],
        bullets: [
          'Autorité : Privacy Protection Authority (PPA) — Ministry of Justice, Israël',
          `E-mail : ${PPA_EMAIL}`,
          `Site officiel : ${PPA_URL}`,
        ],
      },
      {
        heading: '12. Sécurité et juridiction',
        paragraphs: [
          "Les échanges entre votre appareil et Google Firebase sont chiffrés via HTTPS/TLS. L'accès aux données est strictement cloisonné par utilisateur conformément aux principes des Privacy Protection Regulations (Data Security), 5777-2017.",
          'La présente politique est régie par le droit israélien et relève de la compétence des tribunaux compétents en Israël.',
        ],
      },
    ],
  },
  legal: {
    title: 'Mentions légales',
    updatedLabel: `Dernière mise à jour : ${LEGAL_UPDATED_AT_FR}`,
    intro:
      "Voici les informations légales relatives à l'application web Cadence, éditée en Israël à titre personnel et non professionnel.",
    sections: [
      {
        heading: '1. Éditeur',
        paragraphs: [
          "Cadence est une application web gratuite de suivi d'habitudes éditée en Israël à titre non professionnel par un particulier (personne physique, sans société commerciale).",
          `Contact direct : ${LEGAL_CONTACT_EMAIL}`,
        ],
      },
      {
        heading: '2. Hébergeur',
        paragraphs: [
          "L'application et la base de données sont hébergées sur Google Firebase (Google Cloud). Les données peuvent être stockées sur des serveurs Google situés hors d'Israël, avec des garanties appropriées (clauses contractuelles types et décision d'adéquation UE-Israël) :",
        ],
        bullets: [
          'Google LLC — 1600 Amphitheatre Parkway, Mountain View, CA 94043, États-Unis',
          'Google Ireland Limited — Gordon House, Barrow Street, Dublin 4, Irlande',
          'Site officiel : https://firebase.google.com',
        ],
      },
      {
        heading: '3. Données personnelles, autorité de contrôle et âge minimum',
        paragraphs: [
          "Cadence est soumise à la Protection of Privacy Law, 5741-1981 (PPL), aux Privacy Protection Regulations (Data Security), 5777-2017, et à l'amendement n°13 entré en vigueur le 15 août 2025. Israël bénéficie par ailleurs d'une décision d'adéquation au RGPD maintenue par la Commission européenne.",
          "Cadence ne diffuse aucune publicité, n'utilise aucun cookie de tracking et ne partage aucune donnée à des tiers. Ce service est réservé aux personnes âgées de 18 ans et plus. Si tu as moins de 18 ans, tu ne peux pas créer de compte. Conformément au droit israélien, les mineurs de moins de 18 ans doivent obtenir le consentement de leur représentant légal pour utiliser ce service.",
          `Pour en savoir plus sur vos droits, consultez /privacy. Autorité de contrôle : Privacy Protection Authority (PPA) — ${PPA_EMAIL} — ${PPA_URL}.`,
        ],
      },
      {
        heading: '4. Propriété intellectuelle',
        paragraphs: [
          "L'interface, le design, les textes et les éléments visuels de Cadence sont la propriété de l'éditeur. Les habitudes et contenus créés par chaque utilisateur demeurent sa propriété exclusive.",
        ],
      },
      {
        heading: '5. Responsabilité',
        paragraphs: [
          "Cadence est un projet personnel gratuit mis à disposition sans garantie commerciale. L'éditeur s'efforce d'assurer la disponibilité du service, mais ne peut être tenu responsable d'une interruption temporaire, d'un dysfonctionnement réseau ou d'une perte de données liée à un cache local effacé avant synchronisation.",
        ],
      },
      {
        heading: '6. Droit applicable et juridiction israélienne',
        paragraphs: [
          "Les présentes mentions légales sont soumises au droit israélien. En cas de litige et à défaut de règlement amiable, seuls les tribunaux compétents en Israël pourront être saisis.",
        ],
      },
    ],
  },
};

const EN_DOCUMENTS: Record<StructuredLegalKind, LegalDocument> = {
  terms: {
    title: 'Terms of Use',
    updatedLabel: `Last updated: ${LEGAL_UPDATED_AT_EN}`,
    intro:
      'These Terms of Use govern access to and use of Cadence, a habit-tracking web application published in Israel, 100% free, with no ads and no data resale.',
    sections: [
      {
        heading: '1. Publisher and Purpose',
        paragraphs: [
          `Cadence is published in Israel on a personal, non-commercial basis by a private individual (no registered company). The app lets users create, track, and analyze daily habits in a browser or as an installable PWA. Contact: ${LEGAL_CONTACT_EMAIL}.`,
        ],
      },
      {
        heading: '2. Minimum Age',
        paragraphs: [
          'This service is restricted to individuals aged 18 and older. If you are under 18, you may not create an account. Under Israeli law, minors under 18 must obtain consent from their legal guardian to use this service.',
          `A proposed amendment (Amendment No. 15) considers allowing minors over 14 to consent independently to certain online services, but it is not yet in force. Accounts created in violation of this rule may be deleted upon request to ${LEGAL_CONTACT_EMAIL}.`,
        ],
      },
      {
        heading: '3. Account and Proper Use',
        paragraphs: [
          'Cross-device sync requires an account authenticated via Google Firebase (email/password or Google Sign-In). You must provide a valid email address, keep your credentials confidential, and use Cadence in compliance with Israeli law.',
        ],
      },
      {
        heading: '4. Your Data, Portability and Erasure',
        paragraphs: [
          'You retain full ownership of your habits, streaks, records, and preferences. Cadence never sells or shares your data with third parties and displays no ads.',
        ],
        bullets: [
          'Right to data portability: export all your data as JSON anytime from Settings → Export.',
          `Right to erasure: delete all habits immediately from Settings → Delete all, or request full account deletion by emailing ${LEGAL_CONTACT_EMAIL} (unless there is a compelling legal retention obligation).`,
        ],
      },
      {
        heading: '5. Availability and Technical Limits',
        paragraphs: [
          'Cadence is provided free of charge "as is", without guarantee of uninterrupted availability. Offline mode relies on your browser’s local IndexedDB cache. Local reminder notifications depend on browser/OS permissions and background limits (especially on iOS when the app is closed).',
        ],
      },
      {
        heading: '6. Hosting',
        paragraphs: [
          'The service and user data are hosted on Google Firebase (Google Cloud) — Google LLC, 1600 Amphitheatre Parkway, Mountain View, CA 94043, USA and Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Ireland. Data may be stored on Google servers located outside Israel, with appropriate safeguards in place (standard contractual clauses and adequacy decision).',
        ],
      },
      {
        heading: '7. Updates to These Terms',
        paragraphs: [
          `These Terms may be updated to reflect technical or legal changes. The revision date shown at the top of this page (${LEGAL_UPDATED_AT_EN}) applies.`,
        ],
      },
      {
        heading: '8. Governing Law and Jurisdiction',
        paragraphs: [
          'These Terms are governed by Israeli law, including the Protection of Privacy Law, 5741-1981 (PPL). Any dispute not resolved amicably falls under the exclusive jurisdiction of the competent courts in Israel.',
        ],
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    updatedLabel: `Last updated: ${LEGAL_UPDATED_AT_EN}`,
    intro:
      'This Privacy Policy explains what data Cadence processes, where it is hosted, and how to exercise your rights under Israel’s Protection of Privacy Law, 5741-1981 (PPL) and related regulations.',
    sections: [
      {
        heading: '1. Data Controller',
        paragraphs: [
          `Cadence is operated in Israel by a private individual acting on a non-professional basis (no company). Contact: ${LEGAL_CONTACT_EMAIL}.`,
        ],
      },
      {
        heading: '2. Applicable Legal Framework',
        paragraphs: [
          'Personal data processing is primarily governed by Israel’s Protection of Privacy Law, 5741-1981 (PPL) and the Privacy Protection Regulations (Data Security), 5777-2017. Amendment No. 13 to the PPL (effective August 15, 2025) modernized this framework.',
          'The European Commission has granted Israel a GDPR adequacy decision (maintained), allowing personal data transfers from the European Union to Israel.',
        ],
      },
      {
        heading: '3. Data Collected',
        bullets: [
          'Account data (Firebase Authentication): email address, unique user ID (UID), and optional display name / photo URL from Google.',
          'Habit data (Cloud Firestore): habit names, emojis, completed dates, streak freezes, personal records, unlocked badges.',
          'Preferences: interface language, reminder toggle and time, last notification date.',
        ],
      },
      {
        heading: '4. Purposes and Legal Basis',
        bullets: [
          'Service delivery: account creation, multi-device sync, and habit statistics.',
          'Consent: local daily reminder notifications only after explicit permission, revocable at any time.',
          'No marketing, no advertising profiling, and no automated decision-making.',
        ],
      },
      {
        heading: '5. Hosting Provider and International Transfers',
        paragraphs: [
          'Data is hosted on Google Firebase (Google Cloud) — Google LLC, 1600 Amphitheatre Parkway, Mountain View, CA 94043, USA and Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Ireland. Google servers may be located outside Israel.',
          'Appropriate safeguards govern these transfers (standard contractual clauses and the maintained EU–Israel adequacy decision). Each user’s data is strictly isolated via Firestore security rules.',
        ],
      },
      {
        heading: '6. No Third-Party Sharing and No Ads',
        paragraphs: [
          'Cadence does not sell, rent, or share personal data with commercial third parties. There are no ads, ad networks, or targeting tools.',
        ],
      },
      {
        heading: '7. Cookies and Local Storage',
        paragraphs: [
          'Cadence uses no tracking cookies and no advertising trackers. Only strictly necessary technical storage is used in your browser (Firebase auth session, IndexedDB offline cache, language preference, Service Worker static cache).',
        ],
      },
      {
        heading: '8. Minimum Age',
        paragraphs: [
          'This service is restricted to individuals aged 18 and older. If you are under 18, you may not create an account. Under Israeli law, minors under 18 must obtain consent from their legal guardian to use this service.',
          `A draft amendment (Amendment No. 15) considers allowing minors over 14 to consent independently for online services, but it is not yet in force. If a minor under 18 submitted data without legal consent, email ${LEGAL_CONTACT_EMAIL} to request deletion.`,
        ],
      },
      {
        heading: '9. Data Retention',
        paragraphs: [
          'Data is retained while your account remains active. Deleting habits inside the app immediately removes them from Firestore. Account deletion requests sent by email are processed within 30 days, unless a compelling legal retention duty applies.',
        ],
      },
      {
        heading: '10. Data Subject Rights',
        paragraphs: [
          'Under Israel’s Protection of Privacy Law, 5741-1981 (PPL) and applicable standards, you have the following rights:',
        ],
        bullets: [
          'Right to be informed about how your personal data is processed.',
          'Right of access to your personal data.',
          'Right to rectification of inaccurate or incomplete data.',
          `Right to erasure (right to be forgotten), unless a compelling legal retention duty applies, via Settings → Delete all or ${LEGAL_CONTACT_EMAIL}.`,
          'Right to restriction of processing.',
          'Right to data portability (JSON export via Settings → Export).',
          'Right to object to processing.',
          'Right to withdraw consent at any time.',
          `Right to lodge a complaint with the Privacy Protection Authority (PPA): ${PPA_URL}.`,
        ],
      },
      {
        heading: '11. Supervisory Authority',
        paragraphs: [
          'The competent supervisory authority in Israel is the Privacy Protection Authority (PPA):',
        ],
        bullets: [
          'Authority: Privacy Protection Authority (PPA) — Ministry of Justice, Israel',
          `Email: ${PPA_EMAIL}`,
          `Website: ${PPA_URL}`,
        ],
      },
      {
        heading: '12. Security and Jurisdiction',
        paragraphs: [
          'Connections between your device and Google Firebase are encrypted over HTTPS/TLS. Data access is strictly isolated per user in line with the Privacy Protection Regulations (Data Security), 5777-2017.',
          'This policy is governed by Israeli law and falls under the jurisdiction of the competent courts in Israel.',
        ],
      },
    ],
  },
  legal: {
    title: 'Legal Notice',
    updatedLabel: `Last updated: ${LEGAL_UPDATED_AT_EN}`,
    intro:
      'Legal information concerning the Cadence web application, published in Israel on a personal and non-professional basis.',
    sections: [
      {
        heading: '1. Publisher',
        paragraphs: [
          'Cadence is a free habit-tracking web app published in Israel on a non-professional basis by a private individual (no registered company).',
          `Direct contact: ${LEGAL_CONTACT_EMAIL}`,
        ],
      },
      {
        heading: '2. Hosting Provider',
        paragraphs: [
          'The application and database are hosted on Google Firebase (Google Cloud). Data may be stored on Google servers located outside Israel, with appropriate safeguards (standard contractual clauses and the EU–Israel adequacy decision):',
        ],
        bullets: [
          'Google LLC — 1600 Amphitheatre Parkway, Mountain View, CA 94043, USA',
          'Google Ireland Limited — Gordon House, Barrow Street, Dublin 4, Ireland',
          'Website: https://firebase.google.com',
        ],
      },
      {
        heading: '3. Privacy, Supervisory Authority and Minimum Age',
        paragraphs: [
          'Cadence is governed by Israel’s Protection of Privacy Law, 5741-1981 (PPL), the Privacy Protection Regulations (Data Security), 5777-2017, and Amendment No. 13 (effective August 15, 2025). Israel holds a maintained GDPR adequacy decision granted by the European Commission.',
          'No ads, no tracking cookies, and no third-party data sharing. This service is restricted to individuals aged 18 and older. If you are under 18, you may not create an account. Under Israeli law, minors under 18 must obtain consent from their legal guardian to use this service.',
          `See /privacy for full details. Supervisory authority: Privacy Protection Authority (PPA) — ${PPA_EMAIL} — ${PPA_URL}.`,
        ],
      },
      {
        heading: '4. Intellectual Property',
        paragraphs: [
          'The interface, design, copy, and visual elements of Cadence belong to the publisher. All habits and content created by each user remain their exclusive property.',
        ],
      },
      {
        heading: '5. Liability',
        paragraphs: [
          'Cadence is a free personal project provided without commercial warranty. The publisher strives to keep the service available but cannot be held liable for temporary outages, network issues, or loss of unsynced local cache data.',
        ],
      },
      {
        heading: '6. Applicable Law and Israeli Jurisdiction',
        paragraphs: [
          'This Legal Notice is governed by Israeli law. Any dispute not resolved amicably falls under the exclusive jurisdiction of the competent courts in Israel.',
        ],
      },
    ],
  },
};

export function getLegalDocument(
  kind: StructuredLegalKind,
  lang: LangCode,
): LegalDocument {
  return lang === 'fr' ? FR_DOCUMENTS[kind] : EN_DOCUMENTS[kind];
}
