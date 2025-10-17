// app/ClientProviders.jsx
"use client";
import { AuthProvider } from "../contexts/authContext";
export default function ClientProviders({ children }) {
  return <AuthProvider>{children}</AuthProvider>;
}
