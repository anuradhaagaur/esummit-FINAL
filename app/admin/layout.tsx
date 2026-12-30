import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import "./admin.css";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="admin day">
      <header className="admin-bar">
        <div className="wrap">
          <Link href="/admin">
            <Image className="brand-taksh" src="/assets/logos/taksh.svg" alt="TAKSH" width={160} height={28} loading="eager" />
            Admin
          </Link>
          <Link href="/events">View website</Link>
        </div>
      </header>
      <main>
        <Suspense fallback={<p className="wrap">Loading…</p>}>{children}</Suspense>
      </main>
    </div>
  );
}
