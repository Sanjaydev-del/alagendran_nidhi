import Link from "next/link";
import { auth, signOut } from "@/auth";

export default async function Home() {
  const session = await auth();

  return (
    <div className="container">
      <div className="card">
        <h1 className="title">Alagandra Portal</h1>
        <p className="subtitle">Role-Based Loan Management System</p>

        {session ? (
          <div>
            <p>Welcome back, {session?.user?.name}!</p>
            <p>Logged in as: <strong>{(session?.user as any)?.role}</strong></p>
            <br />
            <div className="nav">
              <Link href="/dashboard" className="btn">User Dashboard</Link>
              <Link href="/admin" className="btn">Admin Area</Link>
              <Link href="/super-admin" className="btn">Super Admin Settings</Link>
            </div>
            <br />
            <form action={async () => {
              'use server';
              await signOut();
            }}>
               <button type="submit" className="btn" style={{ background: '#ef4444' }}>Log Out</button>
            </form>
          </div>
        ) : (
          <div>
            <p>You are not logged in. Please select your portal access level.</p>
            <div className="nav">
              <Link href="/login/user" className="btn" style={{background: '#10b981'}}>User Login</Link>
              <Link href="/login/admin" className="btn" style={{background: '#0ea5e9'}}>Admin Login</Link>
              <Link href="/login/super-admin" className="btn" style={{background: '#8b5cf6'}}>Super Admin Login</Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
