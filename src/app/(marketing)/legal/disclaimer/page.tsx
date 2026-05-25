import { LegalArticle } from "@/components/marketing/LegalArticle";

export default function DisclaimerPage() {
  return (
    <LegalArticle title="Disclaimer" updated="April 4, 2026">
      <p>
        Embedded LMS provides educational software and content for training purposes. Nothing on this platform
        constitutes professional, legal, or employment advice.
      </p>
      <h2 className="pt-2 text-lg font-extrabold text-slate-900 dark:text-white">Career outcomes</h2>
      <p>
        References to employers, logos, or placement-style graphics on marketing pages are illustrative only unless
        explicitly stated otherwise. We do not guarantee interviews, offers, or compensation outcomes.
      </p>
      <h2 className="pt-2 text-lg font-extrabold text-slate-900 dark:text-white">Third parties</h2>
      <p>
        Links or integrations may point to third-party services (for example authentication or code runners).
        Those services are governed by their own terms and policies.
      </p>
      <h2 className="pt-2 text-lg font-extrabold text-slate-900 dark:text-white">Accuracy</h2>
      <p>
        We strive for accurate materials, but technical domains evolve. Users should verify critical facts
        against official documentation and their organization&apos;s standards.
      </p>
    </LegalArticle>
  );
}
