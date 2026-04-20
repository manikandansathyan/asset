"use client";

import { useState } from "react";
import { useAppStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft, Plus, Trash2, Save } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { RoleGuard } from "@/components/auth/RoleGuard";

interface DraftAsset {
  id: string; // temporary local id
  name: string;
  condition: string;
  location: string;
  purchaseDate: string;
}

export default function NewRequestPage() {
  const currentUser = useAppStore(state => state.currentUser);
  const createRequest = useAppStore(state => state.createRequest);
  const router = useRouter();
  const { toast } = useToast();

  const [assets, setAssets] = useState<DraftAsset[]>([]);
  const [currentAsset, setCurrentAsset] = useState<DraftAsset>({
    id: '', name: '', condition: '', location: '', purchaseDate: ''
  });

  const handleAddAsset = () => {
    if (!currentAsset.name || !currentAsset.condition || !currentAsset.location) {
      toast({ title: "Validation Error", description: "Name, Condition, and Location are required.", variant: "destructive" });
      return;
    }
    
    setAssets([...assets, { ...currentAsset, id: `draft-${Date.now()}` }]);
    setCurrentAsset({ id: '', name: '', condition: '', location: '', purchaseDate: '' });
  };

  const handleRemoveAsset = (id: string) => {
    setAssets(assets.filter(a => a.id !== id));
  };

  const handleSubmitRequest = () => {
    if (assets.length === 0) {
      toast({ title: "Validation Error", description: "At least one asset is required to create a request.", variant: "destructive" });
      return;
    }
    
    if (!currentUser) return;

    // Convert DraftAsset to exactly what createRequest expects (no ID, no category, no status)
    const newAssets = assets.map(a => ({
      name: a.name,
      condition: a.condition,
      location: a.location,
      purchaseDate: a.purchaseDate || new Date().toISOString().split('T')[0]
    }));

    const res = createRequest(currentUser.id, newAssets);
    
    if (res.success) {
      toast({ title: "Success", description: `Request ${res.data} created successfully.` });
      // We navigate directly to the new request page
      router.push(`/requests/${res.data}`);
    } else {
      toast({ title: "Error", description: res.error, variant: "destructive" });
    }
  };

  if (!currentUser) return null;

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      <div className="flex items-center gap-4">
        <Link href="/requests">
          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full bg-zinc-100 hover:bg-zinc-200">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Initiate Scrap Request</h1>
          <p className="text-zinc-500 mt-1">Declare end-of-life assets for disposal workflow</p>
        </div>
      </div>

      <RoleGuard allowedRoles={['Initiator']} fallback={<div className="p-8 text-center text-zinc-500 bg-white rounded-xl border">You do not have permission to initiate requests.</div>}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Asset Entry Form */}
          <Card className="md:col-span-1 border-primary/20 shadow-sm h-fit sticky top-24">
            <CardHeader className="bg-primary/5 pb-4">
              <CardTitle className="text-lg">Add Asset</CardTitle>
              <CardDescription>Enter details of the item to be scrapped.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-700">Asset Name *</label>
                <Input placeholder="e.g. Dell Latitude 7420" value={currentAsset.name} onChange={e => setCurrentAsset({...currentAsset, name: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-700">Condition Issue *</label>
                <Input placeholder="e.g. Motherboard failure" value={currentAsset.condition} onChange={e => setCurrentAsset({...currentAsset, condition: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-700">Location *</label>
                <Input placeholder="e.g. NY Office - Floor 3" value={currentAsset.location} onChange={e => setCurrentAsset({...currentAsset, location: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-700">Approx. Purchase Date</label>
                <Input type="date" value={currentAsset.purchaseDate} onChange={e => setCurrentAsset({...currentAsset, purchaseDate: e.target.value})} />
              </div>
            </CardContent>
            <CardFooter className="pt-2 border-t mt-2">
              <Button onClick={handleAddAsset} className="w-full gap-2 bg-zinc-900 hover:bg-zinc-800">
                <Plus className="w-4 h-4" /> Add to List
              </Button>
            </CardFooter>
          </Card>

          {/* Pending Assets List */}
          <Card className="md:col-span-2 shadow-sm">
            <CardHeader className="border-b">
              <CardTitle className="flex justify-between items-center text-lg">
                Pending Assets
                <span className="bg-zinc-100 text-zinc-600 text-xs py-1 px-2.5 rounded-full font-medium">{assets.length} items</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
               <Table>
                <TableHeader className="bg-zinc-50">
                  <TableRow>
                    <TableHead>Asset Name</TableHead>
                    <TableHead>Condition</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {assets.map(asset => (
                    <TableRow key={asset.id} className="hover:bg-zinc-50/50">
                      <TableCell className="font-medium">{asset.name}</TableCell>
                      <TableCell className="text-sm text-zinc-600">{asset.condition}</TableCell>
                      <TableCell className="text-sm text-zinc-500">{asset.location}</TableCell>
                      <TableCell>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-400 hover:text-red-500 hover:bg-red-50" onClick={() => handleRemoveAsset(asset.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {assets.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} className="h-32 text-center text-zinc-500 border-b-0">
                        <div className="flex flex-col items-center justify-center gap-1">
                          <p>No assets added yet.</p>
                          <p className="text-xs text-zinc-400">Use the form to build your scrap request.</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
            <CardFooter className="border-t bg-zinc-50/50 p-4 justify-end gap-3 rounded-b-xl">
               <span className="text-sm text-zinc-500 mr-auto flex-1">
                 When submitted, these assets will enter phase <strong className="font-semibold text-zinc-800">INITIATED</strong> and remain editable until submitted for FA Review.
               </span>
               <Button variant="outline" onClick={() => router.push('/requests')}>Cancel</Button>
               <Button onClick={handleSubmitRequest} disabled={assets.length === 0} className="gap-2 bg-primary">
                 <Save className="w-4 h-4" /> Create Request ({assets.length})
               </Button>
            </CardFooter>
          </Card>
        </div>
      </RoleGuard>
    </div>
  );
}
