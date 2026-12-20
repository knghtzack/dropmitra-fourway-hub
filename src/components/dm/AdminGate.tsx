import { useEffect, useState, type ReactNode } from "react";
import { accountClient, phoneToEmail, useSession } from "@/lib/account";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const adminSignOut = () => void accountClient.auth.signOut();

/** Admin screens render only for a signed-in account holding the admin role in public.user_roles. */
export function AdminGate({ children }: { children: ReactNode }) {
  const { session, ready } = useSession();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!session) {
      setIsAdmin(null);
      return;
    }
    let active = true;
    setIsAdmin(null);
    void accountClient
      .rpc("has_role", { _user_id: session.user.id, _role: "admin" })
      .then(({ data, error: e }) => {
        if (active) setIsAdmin(!e && data === true);
      });
    return () => {
      active = false;
    };
  }, [session]);

  const signIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const digits = phone.replace(/\D/g, "").slice(-10);
    if (digits.length !== 10) {
      setError("Enter a 10-digit mobile number.");
      return;
    }
    setBusy(true);
    const { error: err } = await accountClient.auth.signInWithPassword({
      email: phoneToEmail(digits),
      password,
    });
    setBusy(false);
    if (err) setError("Wrong mobile number or password.");
  };

  const signOut = () => void accountClient.auth.signOut();

  if (!ready || (session && isAdmin === null)) {
    return (
      <div className="grid min-h-screen place-items-center text-muted-foreground">
        Checking access…
      </div>
    );
  }

  if (session && isAdmin) {
    return <>{children}</>;
  }

  return (
    <div className="grid min-h-screen place-items-center bg-muted/40 p-4">
      <div className="w-full max-w-sm rounded-xl border bg-card p-6 shadow-sm">
        <h1 className="text-xl font-bold">DropMitra Admin</h1>
        {session ? (
          <div className="mt-4 space-y-4">
            <p role="alert" className="text-sm text-destructive">
              This account does not have admin access.
            </p>
            <Button className="w-full" variant="outline" onClick={signOut}>
              Log out and use another account
            </Button>
          </div>
        ) : (
          <form onSubmit={signIn} className="mt-4 space-y-3">
            <p className="text-sm text-muted-foreground">
              Sign in with your admin mobile number and password.
            </p>
            <label className="block text-sm font-medium">
              Mobile number
              <Input
                className="mt-1"
                inputMode="numeric"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit number"
              />
            </label>
            <label className="block text-sm font-medium">
              Password
              <Input
                className="mt-1"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <Button type="submit" className="w-full" disabled={busy}>
              {busy ? "Signing in…" : "Sign in"}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
