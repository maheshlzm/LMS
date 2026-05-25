import Link from "next/link";

import { AuthPageLayout } from "@/components/auth/AuthPageLayout";
import { authCardClass } from "@/components/auth/auth-form-classes";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { BrandLogoLink } from "@/components/brand/BrandLogo";

export default function RegisterPage() {
  return (
    <AuthPageLayout>
      <div className={authCardClass}>
        <Link
          href="/"
          className="absolute right-4 top-4 text-xs font-semibold text-slate-400 transition hover:text-sky-600 dark:text-slate-500 dark:hover:text-sky-400"
        >
          Home
        </Link>

        <div className="flex justify-center pt-0.5">
          <BrandLogoLink priority wordmarkPlacement="auth" />
        </div>

        <div className="mt-4 space-y-0.5 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-[1.65rem]">
            Create account
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Get started in minutes</p>
        </div>

        <RegisterForm />

        <p className="mt-5 text-center text-sm text-slate-600 dark:text-slate-400">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-sky-600 hover:underline dark:text-sky-400">
            Sign in
          </Link>
        </p>
      </div>
    </AuthPageLayout>
  );
}
