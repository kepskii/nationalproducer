import React, { useEffect, useState } from 'react';
import { ExternalLink, FileText, Mail, Scale, ShieldAlert, ShieldCheck, X } from 'lucide-react';
import { useLanguage } from '../i18n';

export type LegalTab = 'PRIVACY' | 'TERMS' | 'DISCLAIMER';

interface LegalModalProps {
  open: boolean;
  initialTab?: LegalTab;
  onClose: () => void;
  onOpenFeedback?: () => void;
}

const CONTACT_EMAIL = 'Kevinsetyawanvevo@gmail.com';

export const LegalModal: React.FC<LegalModalProps> = ({
  open,
  initialTab = 'PRIVACY',
  onClose,
  onOpenFeedback,
}) => {
  const { tr } = useLanguage();
  const [tab, setTab] = useState<LegalTab>(initialTab);

  useEffect(() => {
    if (open) setTab(initialTab);
  }, [open, initialTab]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const tabs: { id: LegalTab; label: string; icon: React.ReactNode }[] = [
    { id: 'PRIVACY', label: 'Privacy Policy', icon: <ShieldCheck className="h-3.5 w-3.5" /> },
    { id: 'TERMS', label: 'Terms of Use', icon: <Scale className="h-3.5 w-3.5" /> },
    { id: 'DISCLAIMER', label: 'Disclaimer', icon: <ShieldAlert className="h-3.5 w-3.5" /> },
  ];

  const metaTitle =
    tab === 'PRIVACY'
      ? 'PRIVACY POLICY'
      : tab === 'TERMS'
      ? 'TERMS OF USE'
      : 'DISCLAIMER';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      className="fixed inset-0 z-[145] flex items-center justify-center bg-[#080210]/85 p-3 sm:p-4 backdrop-blur-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-[#e2b556] bg-gradient-to-b from-[#34145c] via-[#220c3d] to-[#150728] text-[#f6e7bd] shadow-[0_20px_60px_rgba(0,0,0,0.85)]">
        {/* Header */}
        <div className="relative border-b border-[#e2b556]/30 bg-gradient-to-r from-[#451b77]/70 via-[#2e1053]/80 to-[#451b77]/70 px-5 pt-5 pb-3.5">
          <button
            type="button"
            onClick={onClose}
            aria-label={tr('Tutup', 'Close', '닫기', '閉じる')}
            className="absolute top-3.5 right-3.5 flex h-10 w-10 items-center justify-center rounded-xl border border-[#e2b556]/40 bg-black/25 text-amber-200 transition hover:border-amber-300 hover:bg-white/10 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="flex flex-wrap items-center gap-2 pr-12 text-[11px] font-semibold text-purple-200/85">
            <FileText className="h-3.5 w-3.5 text-amber-300" />
            <span>{metaTitle}</span>
            <span aria-hidden="true">·</span>
            <span>Last Updated: December 13, 2026</span>
          </div>

          <h2
            id="legal-modal-title"
            className="mt-1.5 bg-gradient-to-b from-[#fff7dc] to-[#e2b556] bg-clip-text text-xl font-black leading-tight text-transparent"
          >
            NATIONAL PRODUCER: XI
          </h2>

          {/* Segmented Document Switcher */}
          <div className="mt-3 flex gap-1.5 overflow-x-auto rounded-xl border border-white/10 bg-black/30 p-1 no-scrollbar">
            {tabs.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-[#f9e7a6] to-[#e2b556] text-[#24103A] shadow-sm'
                      : 'text-purple-200 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4 text-left text-xs leading-relaxed text-[#f5ebff]">
          {tab === 'PRIVACY' && (
            <>
              <div className="space-y-2 rounded-2xl border border-[#e2b556]/25 bg-black/25 p-3.5">
                <p className="font-bold text-amber-200">Welcome to NATIONAL PRODUCER: XI!</p>
                <p>
                  NATIONAL PRODUCER: XI is an interactive idol survival simulation game where players can support trainees, make decisions, participate in competitions, and create their own debut groups.
                </p>
                <p>
                  We respect the privacy of our players. This Privacy Policy explains how we collect, use, store, and protect information when you access and use NATIONAL PRODUCER: XI.
                </p>
                <p className="text-purple-200/90">
                  By using our website and services, you acknowledge that you have read and understood this Privacy Policy.
                </p>
              </div>

              <section className="space-y-2">
                <h3 className="text-sm font-black text-amber-200">1. Information We Collect</h3>
                <p>We may collect and process the following categories of information:</p>

                <div className="space-y-1.5 rounded-xl border border-white/10 bg-black/20 p-3">
                  <p className="font-extrabold text-amber-100">A. Account and Authentication Information</p>
                  <p>
                    NATIONAL PRODUCER: XI uses Google Sign-In through Firebase Authentication to allow players to access their accounts.
                  </p>
                  <p className="text-purple-200/90">Information processed may include:</p>
                  <ul className="list-disc space-y-0.5 pl-4 text-purple-100/90">
                    <li>Google account email address.</li>
                    <li>Firebase User ID (UID).</li>
                    <li>Authentication and account-related information.</li>
                    <li>Technical information required for authentication and security, such as IP address and browser information.</li>
                  </ul>
                  <p className="pt-1 text-purple-100">
                    We do not use players&apos; Google profile names or profile pictures as their in-game Producer identity.
                  </p>
                </div>

                <div className="space-y-1.5 rounded-xl border border-white/10 bg-black/20 p-3">
                  <p className="font-extrabold text-amber-100">B. Producer Information</p>
                  <p>After signing in, players can create their own Producer name.</p>
                  <p>
                    This name is used as their identity within the game and may appear in public game features such as leaderboards and community statistics.
                  </p>
                </div>

                <div className="space-y-1.5 rounded-xl border border-white/10 bg-black/20 p-3">
                  <p className="font-extrabold text-amber-100">C. Gameplay Information</p>
                  <p>We use Firebase Cloud Firestore to store and manage game-related information, which may include:</p>
                  <ul className="list-disc space-y-0.5 pl-4 text-purple-100/90">
                    <li>Producer names.</li>
                    <li>Trainee selections and voting preferences.</li>
                    <li>Game scores and progress.</li>
                    <li>Competition results.</li>
                    <li>Debut group information and member selections.</li>
                    <li>Leaderboard rankings and statistics.</li>
                    <li>Other information necessary to operate the game.</li>
                  </ul>
                </div>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-black text-amber-200">2. How We Use Information</h3>
                <p>The information we process is used to:</p>
                <ul className="list-disc space-y-0.5 pl-4 text-purple-100/90">
                  <li>Provide account authentication and access.</li>
                  <li>Recognize returning players.</li>
                  <li>Save gameplay progress.</li>
                  <li>Display leaderboards and community statistics.</li>
                  <li>Manage trainee competitions and debut groups.</li>
                  <li>Maintain, improve, and secure the game.</li>
                  <li>Respond to player support and privacy requests.</li>
                </ul>
              </section>

              <section className="space-y-2">
                <h3 className="text-sm font-black text-amber-200">3. Third-Party Services</h3>
                <p>NATIONAL PRODUCER: XI uses third-party services to operate its features.</p>
                <div className="space-y-2 rounded-xl border border-white/10 bg-black/20 p-3">
                  <div>
                    <p className="font-extrabold text-amber-100">Google Sign-In and Firebase Authentication</p>
                    <p className="text-purple-100/90">Used to authenticate players and manage their accounts.</p>
                  </div>
                  <div>
                    <p className="font-extrabold text-amber-100">Google Firebase Cloud Firestore</p>
                    <p className="text-purple-100/90">Used to store and manage gameplay information.</p>
                  </div>
                  <p>These services may process information according to their own privacy policies and service terms.</p>
                  <div className="flex flex-col gap-1 pt-0.5">
                    <a
                      href="https://policies.google.com/privacy"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-bold text-amber-300 underline underline-offset-2 hover:text-amber-200"
                    >
                      <span>Google Privacy Policy</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                    <a
                      href="https://firebase.google.com/support/privacy"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-bold text-amber-300 underline underline-offset-2 hover:text-amber-200"
                    >
                      <span>Firebase Privacy and Security</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-black text-amber-200">4. Data Storage and Security</h3>
                <p>We use Google Firebase infrastructure to store and manage account and gameplay information.</p>
                <p>Data may be processed and stored on Google infrastructure located in different countries, depending on the services used and their configurations.</p>
                <p>We take reasonable measures to protect player information against unauthorized access, alteration, disclosure, or destruction.</p>
                <p className="text-purple-200/85">However, no internet-based service or electronic storage method can be guaranteed to be completely secure.</p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-black text-amber-200">5. Account and Data Deletion</h3>
                <p>Players may request the deletion of their accounts and associated personal information.</p>
                <p>To submit a deletion request, please contact:</p>
                <p className="font-bold text-amber-200">
                  Email:{' '}
                  <a
                    href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('[NATIONAL PRODUCER: XI] Account & Data Deletion Request')}`}
                    className="underline underline-offset-2 hover:text-white"
                  >
                    {CONTACT_EMAIL}
                  </a>
                </p>
                <p>Please include sufficient information to help us identify and verify your account.</p>
                <p>After verification, we will review and process the request, including the deletion of associated account and gameplay data where applicable.</p>
                <p className="text-purple-200/85">Some information may need to be retained where required by law or for legitimate security purposes.</p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-black text-amber-200">6. Cookies and Similar Technologies</h3>
                <p>Our website and authentication services may use cookies, browser storage, or similar technologies to support login sessions, security, and essential website functionality.</p>
                <p>If advertising services are introduced, additional cookies and advertising technologies may be used as described in the updated version of this Privacy Policy.</p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-black text-amber-200">7. Advertising and Third-Party Advertising Services</h3>
                <p>NATIONAL PRODUCER: XI may introduce third-party advertising services in the future, including Google advertising products.</p>
                <p>If advertising services are implemented, third-party vendors may use cookies, web beacons, IP addresses, or similar technologies to serve advertisements, measure advertising performance, and provide relevant advertising.</p>
                <p>This section will be updated with the applicable advertising providers and user privacy choices before advertising services are introduced.</p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-black text-amber-200">8. Children&apos;s Privacy</h3>
                <p>NATIONAL PRODUCER: XI does not knowingly collect personal information from children in circumstances where parental consent is required by applicable law without obtaining the required consent.</p>
                <p>If we become aware of inappropriate collection of children&apos;s personal information, we will take appropriate steps to address it.</p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-black text-amber-200">9. Changes to This Privacy Policy</h3>
                <p>We may update this Privacy Policy from time to time to reflect changes in our game features, services, technology, or legal requirements.</p>
                <p>Any updates will be published on this page with a revised Last Updated date.</p>
              </section>

              <section className="space-y-1.5 rounded-2xl border border-[#e2b556]/30 bg-black/25 p-3.5">
                <h3 className="text-sm font-black text-amber-200">10. Developer &amp; Contact Information</h3>
                <p>NATIONAL PRODUCER: XI is developed and maintained by:</p>
                <ul className="space-y-1 text-purple-100">
                  <li>
                    <strong className="text-amber-100">Developer:</strong> Keps Development
                  </li>
                  <li>
                    <strong className="text-amber-100">Instagram:</strong> @kepsdev
                  </li>
                  <li>
                    <strong className="text-amber-100">Email:</strong>{' '}
                    <a
                      href={`mailto:${CONTACT_EMAIL}`}
                      className="font-bold text-amber-300 underline underline-offset-2 hover:text-white"
                    >
                      {CONTACT_EMAIL}
                    </a>
                  </li>
                </ul>
                <p className="pt-1 text-purple-200/90">
                  For questions, feedback, technical support, privacy concerns, or account deletion requests, please contact us through the email address above or visit our Instagram account.
                </p>
              </section>
            </>
          )}

          {tab === 'TERMS' && (
            <>
              <div className="space-y-2 rounded-2xl border border-[#e2b556]/25 bg-black/25 p-3.5">
                <p>
                  Welcome to <strong className="text-amber-200">NATIONAL PRODUCER: XI</strong>, an interactive idol survival simulation game developed by <strong className="text-amber-200">Keps Development</strong>.
                </p>
                <p>
                  By accessing or playing this game, you agree to these Terms of Use. Please read them carefully before using the game.
                </p>
              </div>

              <section className="space-y-1.5">
                <h3 className="text-sm font-black text-amber-200">1. ABOUT THE GAME</h3>
                <p>NATIONAL PRODUCER: XI is a fictional idol survival simulation game where players take the role of a National Producer.</p>
                <p>Players can participate in various in-game activities, including:</p>
                <ul className="list-disc space-y-0.5 pl-4 text-purple-100/90">
                  <li>Supporting and voting for fictional trainees.</li>
                  <li>Participating in in-game missions and challenges.</li>
                  <li>Making storyline decisions that may affect game outcomes.</li>
                  <li>Viewing trainee rankings and leaderboards.</li>
                  <li>Creating their own final debut group consisting of 11 members.</li>
                </ul>
                <p>All voting, rankings, missions, storylines, and competition results are part of the game&apos;s fictional simulation system.</p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-black text-amber-200">2. ACCOUNT REGISTRATION AND LOGIN</h3>
                <p>The game uses Google Sign-In through Firebase Authentication to provide account access.</p>
                <p>By signing in, you acknowledge that:</p>
                <ul className="list-disc space-y-0.5 pl-4 text-purple-100/90">
                  <li>You authorize the game to authenticate your account through Google.</li>
                  <li>Certain account information, such as your email address and Firebase user ID (UID), may be processed and stored through Firebase Authentication.</li>
                  <li>You are responsible for maintaining the security of your Google account.</li>
                  <li>You must not use another person&apos;s account without permission.</li>
                </ul>
                <p>
                  After signing in, players can create their own in-game <strong className="text-amber-100">Producer Name</strong>.
                </p>
                <p>Your Producer Name is your chosen identity within the game. It may be different from your Google account name.</p>
                <p>Players are responsible for choosing appropriate Producer Names. Names that are offensive, abusive, impersonating others, or otherwise inappropriate may be restricted.</p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-black text-amber-200">3. PLAYER RESPONSIBILITIES</h3>
                <p>By using NATIONAL PRODUCER: XI, you agree not to:</p>
                <ul className="list-disc space-y-0.5 pl-4 text-purple-100/90">
                  <li>Hack, modify, reverse-engineer, or exploit the game to gain unauthorized advantages.</li>
                  <li>Use bots, scripts, or automated tools to manipulate votes, rankings, or game statistics.</li>
                  <li>Attempt to access another player&apos;s account or private information.</li>
                  <li>Interfere with the game&apos;s servers, database, or normal functionality.</li>
                  <li>Submit abusive, discriminatory, misleading, or inappropriate content.</li>
                  <li>Exploit bugs or technical vulnerabilities for unfair advantages.</li>
                </ul>
                <p>Players are expected to use the game fairly and respectfully.</p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-black text-amber-200">4. GAMEPLAY, VOTING, AND COMPETITION</h3>
                <p>All gameplay mechanics, including voting, rankings, missions, trainee performances, and debut selections, are fictional and intended for entertainment purposes.</p>
                <p>Keps Development reserves the right to:</p>
                <ul className="list-disc space-y-0.5 pl-4 text-purple-100/90">
                  <li>Adjust gameplay mechanics and voting systems.</li>
                  <li>Modify trainee rankings, missions, and competition formats.</li>
                  <li>Fix errors or inconsistencies in game results.</li>
                  <li>Update or reset certain game data when technically necessary.</li>
                </ul>
                <p>Players understand that in-game results do not represent real-world idol competitions, entertainment company decisions, or official voting results.</p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-black text-amber-200">5. LEADERBOARDS AND PLAYER INFORMATION</h3>
                <p>The game may display certain player information publicly, including:</p>
                <ul className="list-disc space-y-0.5 pl-4 text-purple-100/90">
                  <li>In-game Producer Name.</li>
                  <li>Voting activity or contribution statistics.</li>
                  <li>Leaderboard rankings.</li>
                  <li>Other gameplay-related information.</li>
                </ul>
                <p>Players should avoid using personal or sensitive information as their Producer Name.</p>
                <p>Your Google account email address and Firebase UID are not intended to be displayed publicly on the game&apos;s leaderboard.</p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-black text-amber-200">6. INTELLECTUAL PROPERTY</h3>
                <p>The game interface, original game design, gameplay systems, written storylines, branding, and other materials created specifically for NATIONAL PRODUCER: XI are owned by or used under the responsibility of Keps Development, unless otherwise stated.</p>
                <p>Players may not reproduce, redistribute, sell, commercially exploit, or claim ownership of the game&apos;s original materials without prior permission.</p>
                <p>Third-party names, trademarks, logos, references, or other materials remain the property of their respective owners.</p>
                <p>Nothing in these Terms grants players ownership of the game&apos;s intellectual property.</p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-black text-amber-200">7. AI-GENERATED CONTENT</h3>
                <p>NATIONAL PRODUCER: XI contains AI-generated and AI-assisted creative materials, which may include:</p>
                <ul className="list-disc space-y-0.5 pl-4 text-purple-100/90">
                  <li>Fictional trainee faces and character visuals.</li>
                  <li>Music and audio elements.</li>
                  <li>Other creative assets used within the game.</li>
                </ul>
                <p>Some fictional trainee names may use wordplay, parody, or creative variations inspired by publicly known idol names or entertainment culture.</p>
                <p>These creative references are intended for entertainment and do not imply any official connection, endorsement, sponsorship, or affiliation with real idols, agencies, entertainment companies, or other third parties.</p>
                <p>All trainees and competition storylines are presented as fictional game elements.</p>
                <p>Keps Development does not claim that AI-generated content represents real people or official entertainment content.</p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-black text-amber-200">8. THIRD-PARTY SERVICES</h3>
                <p>The game may rely on third-party services to operate, including:</p>
                <ul className="list-disc space-y-0.5 pl-4 text-purple-100/90">
                  <li><strong className="text-amber-100">Google Sign-In:</strong> for account authentication.</li>
                  <li><strong className="text-amber-100">Firebase Authentication:</strong> for authentication and account management.</li>
                  <li><strong className="text-amber-100">Cloud Firestore:</strong> for storing game-related data, such as player information, rankings, statistics, and gameplay progress.</li>
                </ul>
                <p>These services are governed by their respective terms, policies, and conditions.</p>
                <p>Keps Development is not responsible for service interruptions, changes, or failures caused by third-party providers beyond its reasonable control.</p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-black text-amber-200">9. GAME AVAILABILITY AND UPDATES</h3>
                <p>Keps Development may update, modify, suspend, or discontinue any part of the game at any time.</p>
                <p>Updates may include:</p>
                <ul className="list-disc space-y-0.5 pl-4 text-purple-100/90">
                  <li>New trainees, missions, or competition stages.</li>
                  <li>Gameplay improvements and bug fixes.</li>
                  <li>Changes to the interface or features.</li>
                  <li>Adjustments to game balance and mechanics.</li>
                </ul>
                <p>We do not guarantee that the game will always be available without interruptions, errors, or technical issues.</p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-black text-amber-200">10. ACCOUNT SUSPENSION AND TERMINATION</h3>
                <p>Keps Development reserves the right to restrict, suspend, or terminate access to the game if a player:</p>
                <ul className="list-disc space-y-0.5 pl-4 text-purple-100/90">
                  <li>Violates these Terms of Use.</li>
                  <li>Manipulates votes, rankings, or game data.</li>
                  <li>Attempts to compromise the game&apos;s security.</li>
                  <li>Engages in abusive or harmful behavior.</li>
                  <li>Uses the game in a way that may negatively affect other players or the service.</li>
                </ul>
                <p>Where appropriate, we may take action without prior notice to protect the game and its users.</p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-black text-amber-200">11. DISCLAIMER AND LIMITATION OF LIABILITY</h3>
                <p>NATIONAL PRODUCER: XI is provided for entertainment purposes.</p>
                <p>The game is provided on an &quot;as is&quot; and &quot;as available&quot; basis, without guarantees that it will be error-free, uninterrupted, or compatible with every device.</p>
                <p>To the extent permitted by applicable law, Keps Development shall not be liable for losses or damages arising from:</p>
                <ul className="list-disc space-y-0.5 pl-4 text-purple-100/90">
                  <li>Temporary service interruptions or technical failures.</li>
                  <li>Loss of gameplay progress or data.</li>
                  <li>Third-party service outages or changes.</li>
                  <li>Unauthorized access resulting from circumstances beyond our reasonable control.</li>
                  <li>The use or inability to use the game.</li>
                </ul>
                <p>Nothing in these Terms excludes liability that cannot legally be excluded under applicable law.</p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-black text-amber-200">12. PRIVACY</h3>
                <p>Your use of the game is also subject to our Privacy Policy.</p>
                <p>The Privacy Policy explains how information is collected, processed, stored, and protected when you use NATIONAL PRODUCER: XI.</p>
                <p>By using the game, you acknowledge that you have had the opportunity to review the Privacy Policy.</p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-black text-amber-200">13. CHANGES TO THESE TERMS</h3>
                <p>Keps Development may revise or update these Terms of Use from time to time.</p>
                <p>Any revised version will be made available through the game or its designated information page.</p>
                <p>The updated date at the top of this document indicates when the Terms were last revised.</p>
                <p>Continued use of the game after updated Terms become available constitutes acceptance of the revised Terms, to the extent permitted by applicable law.</p>
              </section>

              <section className="space-y-1.5 rounded-2xl border border-[#e2b556]/30 bg-black/25 p-3.5">
                <h3 className="text-sm font-black text-amber-200">14. CONTACT INFORMATION</h3>
                <p>If you have questions, feedback, technical issues, or concerns regarding these Terms of Use, please contact us through:</p>
                <ul className="space-y-1 text-purple-100">
                  <li>
                    <strong className="text-amber-100">Developer:</strong> Keps Development
                  </li>
                  <li>
                    <strong className="text-amber-100">Game:</strong> NATIONAL PRODUCER: XI
                  </li>
                  <li>
                    <strong className="text-amber-100">Instagram:</strong> @kepsdev
                  </li>
                  <li>
                    <strong className="text-amber-100">Email:</strong>{' '}
                    <a
                      href={`mailto:${CONTACT_EMAIL}`}
                      className="font-bold text-amber-300 underline underline-offset-2 hover:text-white"
                    >
                      {CONTACT_EMAIL}
                    </a>
                  </li>
                </ul>
              </section>
            </>
          )}

          {tab === 'DISCLAIMER' && (
            <>
              <div className="space-y-2 rounded-2xl border border-[#e2b556]/25 bg-black/25 p-3.5">
                <p className="font-bold text-amber-200">
                  Welcome to NATIONAL PRODUCER: XI, an independent idol survival simulation game developed by Keps Development.
                </p>
                <p>
                  Please read this Disclaimer carefully before accessing or playing the game. By accessing or using NATIONAL PRODUCER: XI, you acknowledge and agree to the statements outlined below.
                </p>
              </div>

              <section className="space-y-1.5">
                <h3 className="text-sm font-black text-amber-200">1. Independent Fan-Inspired Project</h3>
                <p>NATIONAL PRODUCER: XI is an independent, fan-inspired entertainment and simulation project.</p>
                <p>This game is not affiliated with, endorsed by, sponsored by, or officially connected to any real entertainment company, music label, television network, idol group, artist, or public figure.</p>
                <p>Any similarities to existing entertainment programs or idol survival formats are intended as creative inspiration and do not imply an official relationship with their respective owners.</p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-black text-amber-200">2. Fictional Characters and Trainees</h3>
                <p>All trainees, characters, groups, profiles, backgrounds, and storylines featured in NATIONAL PRODUCER: XI are fictional creations intended for entertainment purposes.</p>
                <p>Some character names may contain wordplay, parody, humorous variations, or creative modifications inspired by the names of publicly known idols, artists, or entertainers.</p>
                <p>For example, certain names may be deliberately modified into humorous or fictional expressions.</p>
                <p>These names are not intended to identify or represent the actual individuals. Their inclusion does not imply participation, endorsement, authorization, or affiliation with those individuals.</p>
                <p>Any resemblance to real persons, whether living or deceased, is coincidental or part of fictional wordplay.</p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-black text-amber-200">3. AI-Generated Visual Content</h3>
                <p>Certain visual assets used in NATIONAL PRODUCER: XI, including trainee portraits and character appearances, are generated with the assistance of artificial intelligence (AI).</p>
                <p>These images represent fictional characters and are not intended to portray actual individuals.</p>
                <p>AI-generated images may occasionally resemble real people or existing visual works. Such similarities are not intended to imply that the individuals depicted are involved in or associated with this project.</p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-black text-amber-200">4. AI-Assisted Music and Audio</h3>
                <p>Certain music and audio content featured in NATIONAL PRODUCER: XI is created with the assistance of artificial intelligence tools, including Google Gemini.</p>
                <p>The music and audio are incorporated into the game for entertainment and gameplay purposes.</p>
                <p>Keps Development does not claim ownership of third-party materials, samples, sounds, or other elements that may be incorporated into AI-generated outputs unless the relevant rights have been obtained.</p>
                <p>The use of AI tools does not automatically guarantee that every generated output is unique, free from third-party rights, or suitable for every type of commercial use. Applicable tool terms and licensing conditions remain relevant.</p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-black text-amber-200">5. Intellectual Property and Third-Party Rights</h3>
                <p>All original game elements created by Keps Development, including its original game design, written content, fictional characters, interface elements, and other original materials, are protected by applicable intellectual property laws.</p>
                <p>Third-party names, trademarks, logos, references, and other recognizable materials remain the property of their respective owners.</p>
                <p>Nothing in this Disclaimer should be interpreted as a claim of ownership over third-party intellectual property.</p>
                <p>If you are a rights holder and believe that content featured in NATIONAL PRODUCER: XI infringes your rights, please contact us using the contact information provided below so that the matter can be reviewed.</p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-black text-amber-200">6. Entertainment Purposes Only</h3>
                <p>NATIONAL PRODUCER: XI is designed solely for entertainment and simulation purposes.</p>
                <p>Game events, rankings, eliminations, voting results, trainee performances, fictional agencies, and storylines are part of the game&apos;s fictional environment.</p>
                <p>They do not represent actual entertainment industry activities, official audition results, real-world voting outcomes, or the opinions of any real artist or organization.</p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-black text-amber-200">7. No Guarantee of Accuracy or Availability</h3>
                <p>Although we aim to provide an enjoyable gaming experience, Keps Development does not guarantee that all game content will always be accurate, uninterrupted, error-free, or available at all times.</p>
                <p>Game features, characters, content, and mechanics may be updated, modified, suspended, or discontinued without prior notice.</p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-black text-amber-200">8. Limitation of Responsibility</h3>
                <p>To the extent permitted by applicable law, Keps Development shall not be held responsible for misunderstandings arising from the fictional nature of the game or for the interpretation of character names, storylines, AI-generated visuals, or AI-assisted audio.</p>
                <p>Nothing in this Disclaimer excludes or limits any liability that cannot legally be excluded or limited under applicable law.</p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-black text-amber-200">9. Changes to This Disclaimer</h3>
                <p>Keps Development reserves the right to update or modify this Disclaimer when necessary, including when new game features, content, or services are introduced.</p>
                <p>Any changes will be published on the official NATIONAL PRODUCER: XI website with an updated revision date.</p>
                <p>Continued use of the game after changes are published constitutes acknowledgment of the updated Disclaimer, to the extent permitted by applicable law.</p>
              </section>

              <section className="space-y-1.5 rounded-2xl border border-[#e2b556]/30 bg-black/25 p-3.5">
                <h3 className="text-sm font-black text-amber-200">10. Contact Information</h3>
                <p>If you have questions, concerns, or intellectual property-related requests regarding NATIONAL PRODUCER: XI, you may contact the developer through:</p>
                <ul className="space-y-1 text-purple-100">
                  <li>
                    <strong className="text-amber-100">Developer:</strong> Keps Development
                  </li>
                  <li>
                    <strong className="text-amber-100">Instagram:</strong> @kepsdev
                  </li>
                  <li>
                    <strong className="text-amber-100">Email:</strong>{' '}
                    <a
                      href={`mailto:${CONTACT_EMAIL}`}
                      className="font-bold text-amber-300 underline underline-offset-2 hover:text-white"
                    >
                      {CONTACT_EMAIL}
                    </a>
                  </li>
                </ul>
              </section>
            </>
          )}

          <div className="border-t border-white/10 pt-3 text-center">
            <p className="font-black tracking-wide text-amber-200">NATIONAL PRODUCER: XI</p>
            <p className="text-[11px] text-purple-200/85">Developed by Keps Development.</p>
            <p className="italic text-[11px] text-amber-300/85">Your Trainees. Your Decisions. Your Legacy.</p>
            <p className="mt-1 text-[10.5px] text-purple-300/70">© 2026 Keps Development. All rights reserved.</p>
          </div>
        </div>

        {/* Footer CTA */}
        <div className="flex flex-col gap-2 border-t border-[#e2b556]/25 bg-[#160729]/90 px-5 py-3.5 sm:flex-row">
          {onOpenFeedback && (
            <button
              type="button"
              onClick={onOpenFeedback}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#e2b556]/60 bg-[#2d124f] px-4 py-2.5 text-xs font-extrabold text-[#ffe9a8] transition hover:border-amber-300 hover:bg-[#3a1766] cursor-pointer"
            >
              <Mail className="h-3.5 w-3.5" />
              <span>{tr('Kirim Masukkan', 'Send Feedback', '의견 보내기', 'フィードバック')}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] flex-1 rounded-xl border border-[#fff0b8] bg-gradient-to-r from-[#f9e7a6] via-[#fff1b8] to-[#d29a38] px-5 py-2.5 text-xs font-black uppercase tracking-wider text-[#2b0f45] shadow-[0_6px_20px_rgba(226,181,86,0.4)] transition hover:brightness-105 active:scale-[0.98] cursor-pointer"
          >
            {tr('Tutup', 'Close', '닫기', '閉じる')}
          </button>
        </div>
      </div>
    </div>
  );
};
