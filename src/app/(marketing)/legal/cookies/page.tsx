import { LegalArticle } from "@/components/marketing/LegalArticle";

export default function CookiesPage() {
  return (
    <LegalArticle title="Cookie Policy" updated="April 4, 2026">
      <p>
        This policy explains how Embedded LMS may use cookies and similar technologies when you use our website
        and application.
      </p>
      <h2 className="pt-2 text-lg font-extrabold text-slate-900 dark:text-white">Essential cookies</h2>
      <p>
        We use cookies required for security and session management—for example to keep you signed in through
        NextAuth and to protect against cross-site request forgery where applicable.
      </p>
      <h2 className="pt-2 text-lg font-extrabold text-slate-900 dark:text-white">Preferences</h2>
      <p>
        Theme and UI preferences (such as light/dark mode) may be stored in local storage or cookies so your
        experience persists between visits.
      </p>
      <h2 className="pt-2 text-lg font-extrabold text-slate-900 dark:text-white">Analytics</h2>
      <p>
        We may introduce privacy-respecting analytics to understand feature usage. If we do, we will update this
        policy and any consent prompts shown on the site.
      </p>
      <h2 className="pt-2 text-lg font-extrabold text-slate-900 dark:text-white">Your choices</h2>
      <p>
        You can clear cookies and site data through your browser settings. Doing so may sign you out or reset
        preferences stored only on your device.
      </p>
    </LegalArticle>
  );
}
