import DashboardLayout from '../DashboardLayout'

export default function DashboardLayoutExample() {
  return (
    <DashboardLayout
      userRole="user"
      userName="John Doe"
      currentPage="dashboard"
      onNavigate={(page) => console.log('Navigate to:', page)}
      onLogout={() => console.log('Logout clicked')}
    >
      <div className="p-8">
        <h1 className="text-3xl font-semibold mb-4">Dashboard Content</h1>
        <p className="text-muted-foreground">This is where the main content goes.</p>
      </div>
    </DashboardLayout>
  )
}
