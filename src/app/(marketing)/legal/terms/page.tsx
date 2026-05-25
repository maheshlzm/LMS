import { LegalArticle } from "@/components/marketing/LegalArticle";

export default function TermsPage() {
  return (
    <LegalArticle title="Terms and Conditions" updated="April 4, 2026">
      <p>
        These Terms govern access to the Embedded LMS web application and related services (&quot;Services&quot;).
        By creating an account or using the Services, you agree to these Terms.
      </p>
      <h2 className="pt-2 text-lg font-extrabold text-slate-900 dark:text-white">Accounts and roles</h2>
      <p>
        Access is role-based. Administrators manage catalog content and learners; students use learning features
        appropriate to their account. You are responsible for activity under your credentials and for keeping
        passwords confidential.
      </p>
      <h2 className="pt-2 text-lg font-extrabold text-slate-900 dark:text-white">Acceptable use</h2>
      <p>
        Do not attempt to disrupt the Services, probe for vulnerabilities without authorization, scrape data at
        scale, or use the platform for unlawful content. Respect intellectual property in course materials and
        submissions.
      </p>
      <h2 className="pt-2 text-lg font-extrabold text-slate-900 dark:text-white">Content and availability</h2>
      <p>
        We may update, add, or retire features and content to improve the LMS. We do not guarantee uninterrupted
        availability but aim for reasonable reliability.
      </p>
      <h2 className="pt-2 text-lg font-extrabold text-slate-900 dark:text-white">Disclaimer of warranties</h2>
      <p>
        The Services are provided &quot;as is&quot; without warranties of any kind, express or implied, to the
        maximum extent permitted by law.
      </p>
      <h2 className="pt-2 text-lg font-extrabold text-slate-900 dark:text-white">Limitation of liability</h2>
      <p>
        To the fullest extent permitted by law, Embedded LMS and its operators are not liable for indirect,
        incidental, or consequential damages arising from use of the Services.
      </p>
      <h2 className="pt-2 text-lg font-extrabold text-slate-900 dark:text-white">Contact</h2>
      <p>
        For account or contractual questions, contact your institution&apos;s administrator or use channels
        described on the Contact page.
      </p>
    </LegalArticle>
  );
}
