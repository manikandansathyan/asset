"use client";

import { useAppStore } from "@/lib/store";
import { useRouter } from "next/navigation";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle, UserCircle2 } from "lucide-react";
import { useEffect } from "react";

export default function LoginPage() {
  const users = useAppStore((state) => state.users);
  const login = useAppStore((state) => state.login);
  const currentUser = useAppStore((state) => state.currentUser);
  const router = useRouter();

  useEffect(() => {
    if (currentUser) {
      router.push("/");
    }
  }, [currentUser, router]);

  const handleLogin = (user: typeof users[0]) => {
    login(user);
    router.push("/");
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold tracking-tight text-zinc-900 mb-2">Asset Scrap & Quotation System</h1>
          <p className="text-zinc-500 text-lg">Select a demo role below to access the prototype</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {users.map((user) => (
            <Card key={user.id} className="hover:shadow-lg transition-shadow border-zinc-200">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <UserCircle2 className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-xl">{user.role}</CardTitle>
                    <CardDescription>{user.name}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pb-4">
                <div className="text-sm text-zinc-500 flex items-center gap-2 mb-1">
                  <span className="font-medium text-zinc-700">Email:</span> {user.email}
                </div>
                <div className="text-sm text-zinc-500 flex items-center gap-2">
                  <span className="font-medium text-zinc-700">Password:</span> demo123
                </div>
              </CardContent>
              <CardFooter>
                <Button className="w-full" onClick={() => handleLogin(user)}>
                  Login as {user.role}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>

        <div className="mt-12 bg-blue-50 text-blue-800 p-4 rounded-lg flex items-start gap-3 border border-blue-100 max-w-2xl mx-auto">
          <AlertCircle className="w-5 h-5 mt-0.5 shrink-0" />
          <div className="text-sm">
            <p className="font-semibold mb-1">Prototype Notice</p>
            <p>This is a localized simulation of the workspace. No real authentication is required. Clicking login will instantly assign you the permissions and dashboard view of the selected role.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
