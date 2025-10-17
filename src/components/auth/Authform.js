"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";
import { auth } from "@/configuration/firebase";

export default function AuthForm({
  mode = "login",          // "login" | "signup"
  redirectTo,              // optional: e.g. "/game"
  onSuccess,               // optional: (user) => void
  ctaText,                 // optional: override button label
  showName,                // optional: force name field (defaults to true for signup)
  className = "",
}) {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const needsName = showName ?? mode === "signup";

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      let userCred;

      if (mode === "login") {
        userCred = await signInWithEmailAndPassword(auth, form.email, form.password);
      } else {
        userCred = await createUserWithEmailAndPassword(auth, form.email, form.password);
        if (needsName && form.name.trim()) {
          await updateProfile(userCred.user, { displayName: form.name.trim() });
        }
      }

      // consumer hook
      if (typeof onSuccess === "function") onSuccess(userCred.user);

      // optional redirect
      if (redirectTo) router.push(redirectTo);
    } catch (err) {
      setError(readableFirebaseError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={`max-w-sm mx-auto space-y-4 ${className}`}>
      <h1 className="text-2xl font-semibold">
        {mode === "login" ? "Log in" : "Create account"}
      </h1>

      {needsName && (
        <div>
          <label htmlFor="name" className="block text-sm">Name</label>
          <input
            id="name"
            name="name"
            type="text"
            value={form.name}
            onChange={handleChange}
            className="w-full border rounded p-2"
            autoComplete="name"
          />
        </div>
      )}

      <div>
        <label htmlFor="email" className="block text-sm">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          className="w-full border rounded p-2"
          autoComplete="email"
          required
        />
      </div>

      <div>
        <label htmlFor="password" className="block text-sm">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          value={form.password}
          onChange={handleChange}
          className="w-full border rounded p-2"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          required
          minLength={6}
        />
      </div>

      {error && <p role="alert" className="text-red-600 text-sm">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-xl p-3 border shadow-sm"
      >
        {submitting
          ? "Please wait..."
          : ctaText || (mode === "login" ? "Log in" : "Sign up")}
      </button>
    </form>
  );
}

/** Map common Firebase error codes to user-friendly messages */
function readableFirebaseError(err) {
  const code = err?.code || "";
  switch (code) {
    case "auth/invalid-email": return "That email address looks invalid.";
    case "auth/user-disabled": return "This account has been disabled.";
    case "auth/user-not-found":
    case "auth/wrong-password": return "Email or password is incorrect.";
    case "auth/email-already-in-use": return "That email is already registered.";
    case "auth/weak-password": return "Password should be at least 6 characters.";
    default: return err?.message || "Something went wrong.";
  }
}
