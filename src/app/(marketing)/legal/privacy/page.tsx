import { LegalArticle } from "@/components/marketing/LegalArticle";

export default function PrivacyPage() {
  return (
    <LegalArticle title="Privacy Policy" updated="April 4, 2026">
      <p>
        Embedded LMS (&quot;we&quot;) respects your privacy. This policy describes personal data processed through
        the LMS application and public marketing site.
      </p>
      <h2 className="pt-2 text-lg font-extrabold text-slate-900 dark:text-white">Data we collect</h2>
      <p>
        Account data: name, email, role, and credentials (passwords stored using strong hashing). Learning
        activity: lesson progress, quiz attempts, assignment submissions, and support tickets you create. Technical
        data: standard server logs may include IP address and user agent for security and debugging.
      </p>
      <h2 className="pt-2 text-lg font-extrabold text-slate-900 dark:text-white">How we use data</h2>
      <p>
        We use this information to operate the platform, authenticate users, show progress dashboards, allow
        instructors and admins to support learners, and improve reliability and security.
      </p>
      <h2 className="pt-2 text-lg font-extrabold text-slate-900 dark:text-white">Retention</h2>
      <p>
        We retain information as long as your account is active or as needed to provide the Services, comply with
        law, or resolve disputes. Administrators may define retention for their organization where applicable.
      </p>
      <h2 className="pt-2 text-lg font-extrabold text-slate-900 dark:text-white">Sharing</h2>
      <p>
        We do not sell your personal data. We share data with subprocessors only as needed to host and operate the
        Service (for example your database and hosting provider), under appropriate agreements.
      </p>
      <h2 className="pt-2 text-lg font-extrabold text-slate-900 dark:text-white">Your rights</h2>
      <p>
        Depending on jurisdiction, you may have rights to access, correct, export, or delete personal data. Contact
        your organization&apos;s admin or our contact channel for requests.
      </p>
      <h2 className="pt-2 text-lg font-extrabold text-slate-900 dark:text-white">Changes</h2>
      <p>
        We may update this policy when our practices change. The &quot;Last updated&quot; date reflects the latest
        revision.
      </p>
    </LegalArticle>
  );
}
