"use client";

import { useAppStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Eye } from "lucide-react";

export default function AssetsPage() {
  const assets = useAppStore(state => state.assets);
  const currentUser = useAppStore(state => state.currentUser);

  if (!currentUser) return null;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900">All Assets</h1>
        <p className="text-zinc-500 mt-1">Global view of all assets currently undergoing scrap evaluation</p>
      </div>

      <Card>
        <CardHeader className="pb-3 border-b border-zinc-100 bg-zinc-50/50 rounded-t-xl">
           <CardTitle className="text-lg">Asset Inventory</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">Asset ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Request</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Condition</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right pr-6">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {assets.map((asset) => (
                <TableRow key={asset.id} className="hover:bg-zinc-50/50">
                  <TableCell className="font-medium pl-6">{asset.id}</TableCell>
                  <TableCell>{asset.name}</TableCell>
                  <TableCell>
                    <Link href={`/requests/${asset.requestId}`} className="text-primary hover:underline font-medium">
                      {asset.requestId}
                    </Link>
                  </TableCell>
                  <TableCell>{asset.category}</TableCell>
                  <TableCell className="max-w-[150px] truncate">{asset.condition}</TableCell>
                  <TableCell>
                    {asset.review_status === 'PENDING' ? (
                      <Badge variant="secondary" className="bg-zinc-100 text-zinc-600">Pending</Badge>
                    ) : asset.review_status === 'APPROVED' ? (
                      <Badge className="bg-green-100 text-green-700 shadow-none hover:bg-green-100">Approved</Badge>
                    ) : asset.review_status === 'REJECTED' ? (
                      <Badge className="bg-red-100 text-red-700 shadow-none hover:bg-red-100">Rejected</Badge>
                    ) : (
                      <Badge className="bg-zinc-100 text-zinc-700 shadow-none hover:bg-zinc-100">Removed</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right pr-6">
                    <Link href={`/assets/${asset.id}`}>
                      <Button variant="ghost" size="sm" className="h-8 gap-1 text-primary hover:text-primary hover:bg-primary/10">
                        <Eye className="w-4 h-4" /> View
                      </Button>
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
