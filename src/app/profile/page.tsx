"use client";

import { useAppStore } from "@/lib/store";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { UserCircle, Trash2, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";

export default function ProfilePage() {
  const currentUser = useAppStore((state) => state.currentUser);
  const resetDemoData = useAppStore((state) => state.resetDemoData);
  const logout = useAppStore((state) => state.logout);
  const router = useRouter();

  if (!currentUser) return null;

  const handleReset = () => {
    resetDemoData();
    alert("Demo system has been reset to initial mock data.");
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900">User Profile</h1>
        <p className="text-zinc-500 mt-1">Manage your simulation identity and demo dataset</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
             <CardTitle className="flex items-center gap-2">
                <UserCircle className="w-5 h-5" />
                Current Role
             </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
               <p className="text-sm text-zinc-500">Name</p>
               <p className="font-medium text-lg">{currentUser.name}</p>
            </div>
            <div>
               <p className="text-sm text-zinc-500">Assigned Access Level</p>
               <p className="font-medium">{currentUser.role}</p>
            </div>
            <div>
               <p className="text-sm text-zinc-500">Email Address</p>
               <p className="font-medium">{currentUser.email}</p>
            </div>
          </CardContent>
          <CardFooter className="bg-zinc-50/50 rounded-b-xl border-t p-4 mt-auto">
             <Button variant="outline" className="w-full text-zinc-700" onClick={handleLogout}>
                <LogOut className="w-4 h-4 mr-2" /> Change Active Role
             </Button>
          </CardFooter>
        </Card>

        <Card className="border-red-100 shadow-sm">
          <CardHeader>
             <CardTitle className="text-red-700 flex items-center gap-2">
                <Trash2 className="w-5 h-5 text-red-500" />
                Danger Zone
             </CardTitle>
             <CardDescription>
                Wipe all localized state adjustments and return the Prototype simulation to its initial starting point.
             </CardDescription>
          </CardHeader>
          <CardContent>
             <p className="text-sm text-zinc-600">
               Clicking the reset button will:
             </p>
             <ul className="list-disc list-inside mt-2 text-sm text-zinc-600 space-y-1">
               <li>Delete all newly created requests</li>
               <li>Clear activity logs history</li>
               <li>Revert Asset approval workflows</li>
               <li>Restore default quotation templates</li>
             </ul>
          </CardContent>
          <CardFooter className="bg-red-50/50 rounded-b-xl border-t border-red-100 p-4 mt-auto justify-end">
             <Button variant="destructive" onClick={handleReset}>
                Reset Demo Data
             </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
