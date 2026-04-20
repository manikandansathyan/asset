"use client";

import { useState } from "react";
import { useAppStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, Plus, Filter, Eye } from "lucide-react";
import Link from "next/link";
import { RoleGuard } from "@/components/auth/RoleGuard";

export default function RequestsPage() {
  const requests = useAppStore((state) => state.requests);
  const assets = useAppStore((state) => state.assets);
  const users = useAppStore((state) => state.users);
  const currentUser = useAppStore((state) => state.currentUser);
  const [searchQuery, setSearchQuery] = useState("");

  if (!currentUser) return null;

  const filteredRequests = requests.filter(req => 
    req.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    req.phase.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getInitiatorName = (id: string) => users.find(u => u.id === id)?.name || id;
  const getAssetCount = (reqId: string) => assets.filter(a => a.requestId === reqId).length;

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'COMPLETED': return 'bg-green-100 text-green-700 hover:bg-green-100';
      case 'ACTION_REQUIRED': return 'bg-red-100 text-red-700 hover:bg-red-100';
      case 'CANCELLED': return 'bg-zinc-100 text-zinc-700 hover:bg-zinc-100';
      case 'ACTIVE': return 'bg-yellow-100 text-yellow-700 hover:bg-yellow-100';
      default: return 'bg-zinc-100 text-zinc-600 hover:bg-zinc-100';
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Scrap Requests</h1>
          <p className="text-zinc-500 mt-1">Manage and track company asset disposal workflows</p>
        </div>

        <RoleGuard allowedRoles={['Initiator']}>
          <Link href="/requests/new">
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              New Request
            </Button>
          </Link>
        </RoleGuard>
      </div>

      <Card>
        <CardHeader className="pb-3 border-b border-zinc-100 mb-4 bg-zinc-50/50 rounded-t-xl">
          <div className="flex flex-col sm:flex-row justify-between gap-4">
            <div className="relative w-full sm:w-96">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-zinc-500" />
              <Input
                placeholder="Search by Request ID or Phase..."
                className="pl-9 bg-white"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button variant="outline" className="gap-2 shrink-0">
              <Filter className="w-4 h-4" />
              Filter
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border border-zinc-200">
            <Table>
              <TableHeader className="bg-zinc-50">
                <TableRow>
                  <TableHead className="font-semibold text-zinc-700">Request ID</TableHead>
                  <TableHead className="font-semibold text-zinc-700">Initiator</TableHead>
                  <TableHead className="font-semibold text-zinc-700 text-center">Assets</TableHead>
                  <TableHead className="font-semibold text-zinc-700">Current Phase</TableHead>
                  <TableHead className="font-semibold text-zinc-700">Status</TableHead>
                  <TableHead className="font-semibold text-zinc-700">Created Date</TableHead>
                  <TableHead className="text-right font-semibold text-zinc-700">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRequests.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center text-zinc-500">
                      No requests found matching your search.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredRequests.map((req) => (
                    <TableRow key={req.id} className="hover:bg-zinc-50/50 transition-colors">
                      <TableCell className="font-medium">{req.id}</TableCell>
                      <TableCell>{getInitiatorName(req.initiatorId)}</TableCell>
                      <TableCell className="text-center">{getAssetCount(req.id)}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="font-medium bg-zinc-50">
                          {req.phase.replace('_', ' ')}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={`${getStatusColor(req.status)} border-transparent font-medium shadow-none`}>
                          {req.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-zinc-500">
                        {new Date(req.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <Link href={`/requests/${req.id}`}>
                          <Button variant="ghost" size="sm" className="h-8 gap-1 text-primary hover:text-primary hover:bg-primary/10">
                            <Eye className="w-4 h-4" />
                            View Details
                          </Button>
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
