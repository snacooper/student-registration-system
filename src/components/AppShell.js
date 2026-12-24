import Sidebar from "./Sidebar";
import Toaster from "./Toaster";

export default function AppShell({ user, children }) {
  return (
    <div className="flex flex-1 flex-col lg:flex-row">
      <Sidebar role={user.role} email={user.email} />
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-8">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
      <Toaster />
    </div>
  );
}
