"use client";

import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Loader2 } from "lucide-react";
import { domains } from "@/data/domains";
import { departmentNames } from "@/data/site";
import { applicationsConfigured, submitApplication } from "@/lib/applications";

type Errors = Partial<Record<"name" | "email" | "department" | "year" | "domain", string>>;

const field =
  "mt-1.5 w-full rounded-xl border hairline bg-ink/70 px-4 py-3 text-[0.95rem] placeholder:text-mist/60 focus:border-sun focus:outline-none aria-[invalid=true]:border-red-400";

export default function JoinForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState("");
  const [sentName, setSentName] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) ?? "").trim();
    const errs: Errors = {};
    if (v("name").length < 2) errs.name = "Enter your full name.";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v("email"))) errs.email = "Enter an email like name@example.com.";
    if (!v("department")) errs.department = "Choose your department.";
    if (!v("year")) errs.year = "Choose your year.";
    if (!v("domain")) errs.domain = "Choose the domain you'd like to join.";
    setErrors(errs);
    if (Object.keys(errs).length) {
      (e.currentTarget.querySelector("[aria-invalid=true]") as HTMLElement | null)?.focus();
      return;
    }
    setStatus("sending");
    try {
      await submitApplication({
        name: v("name"),
        email: v("email"),
        department: v("department"),
        year: Number(v("year")),
        domain_preference: v("domain"),
        second_preference: v("domain2") || null,
        message: v("message") || null,
      });
      setSentName(v("name").split(" ")[0]);
      setStatus("sent");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Something went wrong. Try again.");
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="glass rounded-3xl p-10 text-center" role="status">
        <CheckCircle2 className="mx-auto text-sun" size={44} />
        <h3 className="font-display mt-5 text-2xl">Application sent</h3>
        <p className="mt-3 text-mist">Thanks, {sentName}. The core committee will reach out on the email you shared.</p>
        <button onClick={() => setStatus("idle")} className="mt-8 rounded-full border hairline px-5 py-2.5 text-sm hover:text-sun">
          Send another application
        </button>
      </motion.div>
    );
  }

  const err = (k: keyof Errors) =>
    errors[k] ? (
      <p id={`${k}-error`} className="mt-1.5 text-sm text-red-300">
        {errors[k]}
      </p>
    ) : null;

  return (
    <form onSubmit={onSubmit} noValidate className="glass rounded-3xl p-6 sm:p-9" aria-describedby={!applicationsConfigured ? "form-config" : undefined}>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="sm:col-span-2">
          <span className="text-sm text-mist">Full name</span>
          <input name="name" autoComplete="name" className={field} aria-invalid={!!errors.name} aria-describedby={errors.name ? "name-error" : undefined} />
          {err("name")}
        </label>
        <label className="sm:col-span-2">
          <span className="text-sm text-mist">College email</span>
          <input name="email" type="email" autoComplete="email" placeholder="you@nmit.ac.in" className={field} aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-error" : undefined} />
          {err("email")}
        </label>
        <label>
          <span className="text-sm text-mist">Department</span>
          <select name="department" defaultValue="" className={field} aria-invalid={!!errors.department} aria-describedby={errors.department ? "department-error" : undefined}>
            <option value="" disabled>
              Choose department
            </option>
            {Object.entries(departmentNames).map(([k, n]) => (
              <option key={k} value={k}>
                {n}
              </option>
            ))}
            <option value="Other">Other</option>
          </select>
          {err("department")}
        </label>
        <label>
          <span className="text-sm text-mist">Year</span>
          <select name="year" defaultValue="" className={field} aria-invalid={!!errors.year} aria-describedby={errors.year ? "year-error" : undefined}>
            <option value="" disabled>
              Choose year
            </option>
            {[1, 2, 3, 4].map((y) => (
              <option key={y} value={y}>
                Year {y}
              </option>
            ))}
          </select>
          {err("year")}
        </label>
        <label>
          <span className="text-sm text-mist">Domain you&apos;d like to join</span>
          <select name="domain" defaultValue="" className={field} aria-invalid={!!errors.domain} aria-describedby={errors.domain ? "domain-error" : undefined}>
            <option value="" disabled>
              Choose domain
            </option>
            {domains.map((d) => (
              <option key={d.slug} value={d.slug}>
                {d.name}
              </option>
            ))}
          </select>
          {err("domain")}
        </label>
        <label>
          <span className="text-sm text-mist">Second choice (optional)</span>
          <select name="domain2" defaultValue="" className={field}>
            <option value="">No second choice</option>
            {domains.map((d) => (
              <option key={d.slug} value={d.slug}>
                {d.name}
              </option>
            ))}
          </select>
        </label>
        <label className="sm:col-span-2">
          <span className="text-sm text-mist">Anything you&apos;d like us to know (optional)</span>
          <textarea name="message" rows={4} maxLength={1000} placeholder="Skills, projects you've built, what you want to learn" className={field} />
        </label>
      </div>

      <AnimatePresence>
        {status === "error" && (
          <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="alert" className="mt-5 rounded-xl border border-red-400/40 bg-red-400/10 px-4 py-3 text-sm text-red-200">
            {message}
          </motion.p>
        )}
      </AnimatePresence>

      {!applicationsConfigured && (
        <p id="form-config" className="mt-5 rounded-xl border border-amber-300/40 bg-amber-300/10 px-4 py-3 text-sm text-amber-100">
          Setup note: connect Supabase (see README) so applications are saved. Until then, submitting shows an error.
        </p>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 font-medium text-ink transition hover:bg-sun disabled:opacity-60 sm:w-auto"
      >
        {status === "sending" && <Loader2 size={17} className="animate-spin" />}
        {status === "sending" ? "Sending application" : "Send application"}
      </button>
    </form>
  );
}
