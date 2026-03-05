"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { registerUser } from "@/app/actions/auth.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Wrench } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [role, setRole] = useState<"CITIZEN" | "VOLUNTEER">("CITIZEN");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const result = await registerUser({
      name: formData.get("name") as string,
      email: formData.get("email") as string,
      password: formData.get("password") as string,
      phone: formData.get("phone") as string || undefined,
      role,
    });

    if (result.error) {
      setError(result.error);
      setLoading(false);
    } else {
      router.push("/auth/login?registered=1");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 text-2xl font-bold text-primary">
            <Wrench className="h-7 w-7" />
            Repair Café
          </div>
        </div>
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Konto erstellen</CardTitle>
            <CardDescription>
              Registrieren Sie sich, um Reparaturanfragen zu stellen oder als Helfer mitzumachen.
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              {error && (
                <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                  {error}
                </div>
              )}
              {/* Role selection */}
              <div className="space-y-2">
                <Label>Ich bin...</Label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole("CITIZEN")}
                    className={`rounded-md border p-3 text-sm font-medium transition-colors ${
                      role === "CITIZEN"
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-gray-200 hover:border-primary/50"
                    }`}
                  >
                    🔧 Besucher
                    <span className="mt-1 block text-xs text-gray-500">
                      Ich bringe etwas zum Reparieren
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole("VOLUNTEER")}
                    className={`rounded-md border p-3 text-sm font-medium transition-colors ${
                      role === "VOLUNTEER"
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-gray-200 hover:border-primary/50"
                    }`}
                  >
                    🛠️ Helfer
                    <span className="mt-1 block text-xs text-gray-500">
                      Ich helfe beim Reparieren
                    </span>
                  </button>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  name="name"
                  placeholder="Max Mustermann"
                  required
                  minLength={2}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">E-Mail</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="ihre@email.de"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Passwort</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  required
                  minLength={6}
                  placeholder="Mindestens 6 Zeichen"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Telefon (optional)</Label>
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  placeholder="+49 123 456789"
                />
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-3">
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Registrieren..." : "Konto erstellen"}
              </Button>
              <p className="text-sm text-center text-gray-600">
                Bereits registriert?{" "}
                <Link href="/auth/login" className="text-primary hover:underline">
                  Jetzt anmelden
                </Link>
              </p>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}
