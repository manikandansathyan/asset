"use client";

import { useAppStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, Clock, FileWarning, CheckCircle2, AlertCircle } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function DashboardPage() {
  const currentUser = useAppStore((state) => state.currentUser);
  const requests = useAppStore((state) => state.requests);
  const assets = useAppStore((state) => state.assets);
  const logs = useAppStore((state) => state.logs);

  if (!currentUser) return null;

  // Derive some basic stats depending on role
  const pendingRequests = requests.filter(r => r.status !== 'COMPLETED' && r.status !== 'CANCELLED');
  const userRequests = requests.filter(r => r.initiatorId === currentUser.id);
  const rejectedAssets = assets.filter(a => a.review_status === 'REJECTED');
  
  let myActionItemsCount = 0;
  if (currentUser.role === 'Initiator') {
    myActionItemsCount = userRequests.filter(r => r.status === 'ACTION_REQUIRED').length;
  } else if (currentUser.role === 'FA Team') {
    myActionItemsCount = pendingRequests.filter(r => r.phase === 'FA_REVIEW' || r.phase === 'PAYMENT_VERIFICATION').length;
  } else if (currentUser.role === 'IT Team' || currentUser.role === 'Non-IT Team') {
    myActionItemsCount = pendingRequests.filter(r => r.phase === 'TECH_REVIEW').length;
  } else if (currentUser.role === 'Admin') {
    myActionItemsCount = pendingRequests.filter(r => r.phase === 'QUOTATION').length;
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Welcome back, {currentUser.name}</h1>
        <p className="text-zinc-500 mt-1">Here is the overview of your workspace</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-l-4 border-l-primary">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Tasks</CardTitle>
            <Clock className="h-4 w-4 text-zinc-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{myActionItemsCount}</div>
            <p className="text-xs text-zinc-500 mt-1">Requires your attention</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Open Requests</CardTitle>
            <Activity className="h-4 w-4 text-zinc-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingRequests.length}</div>
            <p className="text-xs text-zinc-500 mt-1">Total active scraps</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rejected Assets</CardTitle>
            <AlertCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{rejectedAssets.length}</div>
            <p className="text-xs text-zinc-500 mt-1">Needs dispute resolution</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {requests.filter(r => r.status === 'COMPLETED').length}
            </div>
            <p className="text-xs text-zinc-500 mt-1">Fully processed</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Recent Requests</CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[300px]">
              <div className="space-y-4">
                {requests.slice(0, 5).map(req => (
                  <div key={req.id} className="flex items-center justify-between p-4 border rounded-lg bg-zinc-50/50">
                    <div className="flex items-center gap-4">
                      <div className="bg-primary/10 p-2 rounded-full">
                        <FileWarning className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">{req.id}</p>
                        <p className="text-sm text-zinc-500">Phase: {req.phase.replace('_', ' ')}</p>
                      </div>
                    </div>
                    <div>
                      <span className={`text-xs font-semibold px-2 py-1 rounded-full ${req.status === 'COMPLETED' ? 'bg-green-100 text-green-700' : req.status === 'ACTION_REQUIRED' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                        {req.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[300px]">
              <div className="space-y-4">
                {logs.slice(0, 5).map(log => (
                  <div key={log.id} className="relative pl-6 pb-4 border-l border-zinc-200 last:border-0 last:pb-0">
                    <div className="absolute left-[-5px] top-1.5 w-2 h-2 rounded-full bg-zinc-300 border-2 border-white"></div>
                    <p className="text-sm text-zinc-800">{log.message}</p>
                    <p className="text-xs text-zinc-500 mt-1">{new Date(log.timestamp).toLocaleDateString()} {new Date(log.timestamp).toLocaleTimeString()}</p>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
