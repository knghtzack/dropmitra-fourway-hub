import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/** Demo-only sign-in for Partner/Rider screens. Credentials are public on purpose; this is not real security. */
export const DEMO_LOGINS = {
  partner: { id: "partner", password: "partner123", title: "DropMitra Partner" },
  rider: { id: "rider", password: "rider123", title: "DropMitra Rider" },
} as const;

export function DemoGate({
  role,
  children,
}: {
  role: keyof typeof DEMO_LOGINS;
  children: ReactNode | ((logout: () => void) => ReactNode);
}) {
  const cfg = DEMO_LOGINS[role];
  const key = `dm-demo-login-${role}`;
  const [ok, setOk] = useState<boolean | null>(null);
  const [id, setId] = useState("");
  const [pw, setPw] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    setOk(sessionStorage.getItem(key) === "1");
  }, [key]);

  if (ok === null)
    return (
      <div className="grid min-h-screen place-items-center text-muted-foreground">Loading…</div>
    );
  if (ok) {
    const logout = () => {
      sessionStorage.removeItem(key);
      setOk(false);
    };
    if (typeof children === "function") return children(logout);
    return (
      <>
        {children}
        <button
          onClick={logout}
          className="fixed bottom-3 right-3 z-50 rounded-full border bg-card px-3 py-1 text-xs shadow-sm"
        >
          Log out
        </button>
      </>
    );
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (id.trim().toLowerCase() === cfg.id && pw === cfg.password) {
      sessionStorage.setItem(key, "1");
      setOk(true);
    } else setError("Wrong ID or password.");
  };
  return (
    <div className="grid min-h-screen place-items-center bg-muted/40 p-4">
      <form
        onSubmit={submit}
        className="w-full max-w-sm space-y-3 rounded-xl border bg-card p-6 shadow-sm"
      >
        <h1 className="text-xl font-bold">{cfg.title}</h1>
        <p className="text-sm text-muted-foreground">Sign in with your ID and password.</p>
        <label className="block text-sm font-medium">
          ID
          <Input
            className="mt-1"
            autoComplete="username"
            value={id}
            onChange={(e) => setId(e.target.value)}
          />
        </label>
        <label className="block text-sm font-medium">
          Password
          <Input
            className="mt-1"
            type="password"
            autoComplete="current-password"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
          />
        </label>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" className="w-full">
          Sign in
        </Button>
        <p className="rounded-md bg-muted p-2 text-xs">
          Demo login — ID: <b>{cfg.id}</b> · Password: <b>{cfg.password}</b>
        </p>
      </form>
    </div>
  );
}
