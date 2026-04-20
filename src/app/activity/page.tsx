"use client";

import { useAppStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock } from "lucide-react";

export default function ActivityLogPage() {
  const logs = useAppStore(state => state.logs);
  const currentUser = useAppStore(state => state.currentUser);

  if (!currentUser) return null;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Activity Logs</h1>
        <p className="text-zinc-500 mt-1">Immutable ledger of all actions taken within the workflow</p>
      </div>

      <Card>
        <CardHeader className="pb-4 border-b">
           <CardTitle className="text-lg flex items-center gap-2">
             <Clock className="w-5 h-5 text-zinc-500" />
             System Timeline
           </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="space-y-8">
            {logs.length === 0 ? (
               <div className="text-center text-zinc-500 py-10">System has no recorded activity yet.</div>
            ) : (
              logs.map((log) => (
                <div key={log.id} className="relative pl-6 border-l-2 border-zinc-200 last:border-0 last:pb-0">
                  <div className="absolute left-[-9px] top-1 w-4 h-4 rounded-full bg-zinc-300 border-4 border-white"></div>
                  <div className="bg-white p-5 rounded-xl border border-zinc-200 shadow-sm transition-all hover:shadow-md">
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-3">
                       <div className="space-y-1">
                         <div className="flex items-center gap-2">
                           <Badge variant="outline" className="text-[10px] uppercase tracking-wider font-bold py-0 h-4 border-zinc-200 bg-zinc-50 text-zinc-500 rounded-sm">
                             {log.action}
                           </Badge>
                           <span className="text-xs font-medium text-zinc-400">on {log.requestId}</span>
                         </div>
                         <p className="text-sm font-semibold text-zinc-900 leading-snug">{log.message}</p>
                       </div>
                       <div className="flex flex-col items-end gap-1 shrink-0">
                         <span className="text-xs font-bold text-zinc-700 bg-zinc-100 px-2 py-0.5 rounded-md border border-zinc-200">
                           {log.user}
                         </span>
                         <time className="text-[10px] text-zinc-400 font-medium">
                           {new Date(log.timestamp).toLocaleDateString()} at {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                         </time>
                       </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
