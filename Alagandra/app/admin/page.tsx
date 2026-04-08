import { auth } from "@/auth";

export default async function AdminPage() {
  const session = await auth();
  
  return (
    <div className="container">
      <div className="card">
        <h1 className="title" style={{ color: '#0ea5e9' }}>Admin Dashboard</h1>
        <p className="subtitle">Manage Branch Customers and Loans.</p>
        <p>This page is accessible by ADMIN and SUPER_ADMIN.</p>
        <div style={{ marginTop: '2rem', background: '#e0f2fe', padding: '1rem', borderRadius: '8px' }}>
          <h4>Pending Loans</h4>
          <p>3 loan applications await your approval.</p>
        </div>
      </div>
    </div>
  )
}
