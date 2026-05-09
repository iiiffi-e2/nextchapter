"use client";

import type { FormEvent } from "react";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    try {
      const formData = new FormData(event.currentTarget);
      const email = String(formData.get("email") ?? "").trim();
      const password = String(formData.get("password") ?? "");
      const username = String(formData.get("username") ?? "").trim();
      const display_name = String(formData.get("display_name") ?? "").trim();

      if (!email || !password || !username) {
        toast.error("Email, password, and username are required.");
        return;
      }

      if (password.length < 8) {
        toast.error("Password must be at least 8 characters.");
        return;
      }

      const supabase = createClient();
      const { data: available, error: rpcError } = await supabase.rpc(
        "is_username_available",
        { p_username: username }
      );

      if (rpcError) {
        toast.error(rpcError.message);
        return;
      }

      if (!available) {
        toast.error("Username is already taken.");
        return;
      }

      const { error, data } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            username,
            display_name: display_name || null,
          },
        },
      });

      if (error) {
        toast.error(error.message);
        return;
      }

      if (!data.session) {
        toast(
          "Check your email to confirm your account before entering the universe."
        );
        router.push("/auth/login");
        return;
      }

      toast.success("Welcome to Canon.");
      router.push("/book");
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <AppShell>
      <div className="mx-auto flex max-w-md flex-col gap-8 px-4 py-16">
        <div className="space-y-2 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-muted-foreground">
            Join Canon
          </p>
          <h1 className="font-display text-4xl tracking-tight">Enter the universe</h1>
          <p className="text-sm text-muted-foreground">
            Membership unlocks canon, submissions, and the Voting Arena.
          </p>
        </div>

        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="space-y-4 rounded-2xl border border-border/70 bg-card/40 p-6"
        >
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" autoComplete="email" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="username">Username</Label>
            <Input id="username" name="username" autoComplete="username" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="display_name">Display name</Label>
            <Input id="display_name" name="display_name" autoComplete="nickname" />
          </div>
          <Button className="w-full" variant="canon" type="submit" disabled={pending}>
            {pending ? "Creating account…" : "Create account"}
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground">
          Already inside?{" "}
          <Link href="/auth/login" className="text-canon-blue hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </AppShell>
  );
}
