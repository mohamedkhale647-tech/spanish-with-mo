import { useAuth } from "@/lib/AuthContext";
export default function useStudentAccess() {
  const { user, profile, isLoadingAuth } = useAuth();
  const isAdmin = user?.role === "admin";
  return { user, loading: isLoadingAuth, isAdmin, record: profile ? { ...profile, status: "active" } : null, granted: !!user && (isAdmin || !!profile) };
}
