import { LoginForm } from "@/components/admin/LoginForm";
import { isSupabaseConfigured } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default function LoginPage() {
  return <LoginForm demoMode={!isSupabaseConfigured()} />;
}
