"use client";
import { useAppStore } from "@/lib/store";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function GenericPlaceholderPage() {
  const currentUser = useAppStore((state) => state.currentUser);
  if (!currentUser) return null;

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Card className="max-w-md w-full text-center border-dashed">
        <CardHeader>
           <CardTitle>Section Coming Soon</CardTitle>
        </CardHeader>
        <CardContent>
           <p className="text-zinc-500 mb-6">This section of the dashboard is available in the full production version. For the current prototype, please utilize the Request Detail views to interact with Phase-specific modules.</p>
           <Link href="/requests">
             <Button>Return to Requests</Button>
           </Link>
        </CardContent>
      </Card>
    </div>
  );
}
