import { auth } from "@/auth";

export default async function SuperAdminPage() {
  const session = await auth();
  
  return (
    <div className="container">
      <div className="card">
        <h1 className="title" style={{ color: '#9333ea' }}>Super Admin Settings</h1>
        <p className="subtitle">Full system control.</p>
        <p>This page is strictly restricted to SUPER_ADMIN.</p>
        <div style={{ marginTop: '2rem', background: '#f3e8ff', padding: '1rem', borderRadius: '8px' }}>
          <h4>System Logs</h4>
          <p>No new alerts.</p>
        </div>
      </div>
    </div>
  )
}
