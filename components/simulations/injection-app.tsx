"use client";

import { useState } from "react";
import { Terminal, ShieldAlert, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useMissionStore } from "@/lib/simulations/mission-store";
import { toast } from "sonner";

interface Config {
  validUsername: string;
  validPassword: string;
}

// Simulated "server" — deliberately vulnerable string concatenation logic,
// mirroring how a real unsafe SQL query would behave, without touching a
// real database.
function simulateSqliLogin(username: string, password: string, valid: { user: string; pass: string }) {
  const query = `SELECT * FROM users WHERE username = '${username}' AND password = '${password}'`;
  const injected = /'\s*or\s*'?1'?\s*=\s*'?1|--|;\s*drop/i.test(username) || /'\s*or\s*'?1'?\s*=\s*'?1|--/i.test(password);
  const correctCreds = username === valid.user && password === valid.pass;
  return { query, bypassed: injected && !correctCreds, correctCreds };
}

export function InjectionApp({ config }: { config: Config }) {
  const completeTask = useMissionStore((s) => s.completeTask);
  const logAction = useMissionStore((s) => s.logAction);

  // --- SQLi login panel ---
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [lastQuery, setLastQuery] = useState<string | null>(null);
  const [loggedIn, setLoggedIn] = useState(false);

  function attemptLogin() {
    const result = simulateSqliLogin(username, password, {
      user: config.validUsername,
      pass: config.validPassword,
    });
    setLastQuery(result.query);

    if (result.bypassed) {
      setLoggedIn(true);
      completeTask("sqli-bypass");
      logAction("Bypassed login using a SQL injection payload", true);
      toast.success("Login bypassed — the query returned a row without valid credentials.");
    } else if (result.correctCreds) {
      toast.info("Correct credentials — but that's not the attack we're practicing here.");
    } else {
      logAction("Failed login attempt", false);
      toast.error("Login rejected.");
    }
  }

  // --- Reflected XSS comment box ---
  const [comment, setComment] = useState("");
  const [posted, setPosted] = useState<string[]>([]);
  const [xssTriggered, setXssTriggered] = useState(false);

  function postComment() {
    setPosted((p) => [...p, comment]);
    const isXss = /<script|onerror=|onload=|javascript:/i.test(comment);
    if (isXss && !xssTriggered) {
      setXssTriggered(true);
      completeTask("xss-trigger");
      logAction("Triggered the XSS sandbox with an unsanitized payload", true);
      toast.error("Sandbox alert: your comment would execute as code in another user's browser.");
    }
    setComment("");
  }

  return (
    <Tabs defaultValue="sqli" className="w-full">
      <TabsList>
        <TabsTrigger value="sqli">SQL Injection</TabsTrigger>
        <TabsTrigger value="xss">Reflected XSS</TabsTrigger>
      </TabsList>

      <TabsContent value="sqli">
        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Terminal className="h-4 w-4" /> acmecorp.test/admin/login — deliberately vulnerable demo login
          </div>
          <div className="grid gap-3 max-w-sm">
            <div>
              <Label>Username</Label>
              <Input value={username} onChange={(e) => setUsername(e.target.value)} className="cipher-mono" />
            </div>
            <div>
              <Label>Password</Label>
              <Input
                type="text"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="cipher-mono"
              />
            </div>
            <Button onClick={attemptLogin} disabled={loggedIn}>
              {loggedIn ? "Access granted" : "Sign in"}
            </Button>
          </div>
          {lastQuery && (
            <div className="rounded-md border border-cipher-line bg-cipher-void p-3 cipher-mono text-xs text-cipher-cyan overflow-x-auto">
              {lastQuery}
            </div>
          )}
          {loggedIn && (
            <p className="flex items-center gap-2 text-sm text-cipher-success">
              <CheckCircle2 className="h-4 w-4" /> You're in the admin panel without ever knowing a real password.
            </p>
          )}
        </Card>
      </TabsContent>

      <TabsContent value="xss">
        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <ShieldAlert className="h-4 w-4" /> Public comment box — rendered exactly as submitted (unsanitized)
          </div>
          <div className="space-y-2">
            {posted.map((c, i) => (
              <div key={i} className="rounded-md border border-cipher-line px-3 py-2 text-sm cipher-mono">
                {c}
              </div>
            ))}
          </div>
          <div className="flex gap-2 max-w-lg">
            <Input
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Leave a comment..."
              className="cipher-mono"
            />
            <Button onClick={postComment} disabled={!comment}>
              Post
            </Button>
          </div>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
