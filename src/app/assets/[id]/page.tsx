"use client";

import { useAppStore } from "@/lib/store";
import { useParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { AlertCircle, CheckCircle, ChevronLeft, Image as ImageIcon, Send, XCircle, MessagesSquare } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";

export default function AssetDetailPage() {
  const params = useParams();
  const assetId = params.id as string;
  const { toast } = useToast();

  const currentUser = useAppStore(state => state.currentUser);
  const asset = useAppStore(state => state.assets.find(a => a.id === assetId));
  const request = useAppStore(state => state.requests.find(r => r.id === asset?.requestId));
  
  const approveAsset = useAppStore(state => state.approveAsset);
  const rejectAsset = useAppStore(state => state.rejectAsset);
  const addRemark = useAppStore(state => state.addRemark);
  const handleAssetRejectionResponse = useAppStore(state => state.handleAssetRejectionResponse);
  const requestEndConversation = useAppStore(state => state.requestEndConversation);
  const cancelEndConversation = useAppStore(state => state.cancelEndConversation);
  const confirmEndConversation = useAppStore(state => state.confirmEndConversation);

  const [remarkInput, setRemarkInput] = useState("");
  const [rejectReason, setRejectReason] = useState("");
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [justifyDialogOpen, setJustifyDialogOpen] = useState(false);
  const [justifyReason, setJustifyReason] = useState("");

  if (!asset || !request) return <div className="p-8 text-center text-zinc-500">Asset not found.</div>;

  const handleSendRemark = () => {
    if (!remarkInput.trim()) return;
    const res = addRemark(assetId, remarkInput);
    if (!res.success) {
      toast({ title: "Error", description: res.error, variant: "destructive" });
      return;
    }
    setRemarkInput("");
  };

  const handleReject = () => {
    const res = rejectAsset(assetId, rejectReason);
    if (!res.success) {
      toast({ title: "Error", description: res.error, variant: "destructive" });
      return;
    }
    setRejectDialogOpen(false);
    setRejectReason("");
    toast({ title: "Asset Rejected", description: "The initiator must resolve this rejection." });
  };

  const handleAcceptRejection = () => {
     const res = handleAssetRejectionResponse(assetId, 'accept');
     if (!res.success) {
       toast({ title: "Error", description: res.error, variant: "destructive" });
       return;
     }
     toast({ title: "Rejection Accepted", description: "Asset removed from scope." });
  };

  const handleJustifyRejection = () => {
     const res = handleAssetRejectionResponse(assetId, 'justify', justifyReason);
     if (!res.success) {
       toast({ title: "Error", description: res.error, variant: "destructive" });
       return;
     }
     setJustifyDialogOpen(false);
     setJustifyReason("");
     toast({ title: "Justification Sent", description: "Asset returned to Pending." });
  };

  const isTechPhase = request.phase === 'TECH_REVIEW';

  const getStatusBadge = () => {
    switch(asset.review_status) {
      case 'PENDING': return <Badge variant="secondary" className="bg-zinc-100 text-zinc-600 shadow-none">Pending Tech Review</Badge>;
      case 'APPROVED': return <Badge className="bg-green-100 text-green-700 shadow-none hover:bg-green-100 border-transparent">Approved</Badge>;
      case 'REJECTED': return <Badge className="bg-red-100 text-red-700 shadow-none hover:bg-red-100 border-transparent">Rejected - Dispute</Badge>;
      case 'REMOVED': return <Badge variant="outline" className="text-zinc-500 border-zinc-200">Removed</Badge>;
    }
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      <div className="flex items-center gap-4 mb-2">
        <Link href={`/requests/${request.id}`}>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-500">
            <ChevronLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">{asset.name}</h1>
          <p className="text-sm text-zinc-500">{asset.id} • Attached to {request.id}</p>
        </div>
        <div className="ml-auto">
           {getStatusBadge()}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Asset Details Panel */}
        <Card className="flex flex-col border-zinc-200 shadow-sm">
          <CardHeader className="bg-zinc-50/50 border-b border-zinc-100 pb-4">
             <CardTitle className="text-lg font-medium">Asset Specification</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 pt-6 flex flex-col flex-1">
            <div className="w-full h-48 bg-zinc-50 rounded-lg border border-zinc-200 border-dashed flex items-center justify-center">
               <ImageIcon className="w-10 h-10 text-zinc-300 pointer-events-none" />
            </div>

            <div className="grid grid-cols-2 gap-y-6 text-sm flex-1">
              <div>
                <p className="text-zinc-500 font-medium mb-1">Category</p>
                <p className="text-zinc-900">{asset.category}</p>
              </div>
              <div>
                <p className="text-zinc-500 font-medium mb-1">Purchase Date</p>
                <p className="text-zinc-900">{new Date(asset.purchaseDate).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-zinc-500 font-medium mb-1">Location</p>
                <p className="text-zinc-900">{asset.location}</p>
              </div>
              <div>
                <p className="text-zinc-500 font-medium mb-1">Condition</p>
                <p className="text-zinc-900">{asset.condition}</p>
              </div>
            </div>

            {/* Action Bar for Tech Team */}
            {(currentUser?.role === 'IT Team' || currentUser?.role === 'Non-IT Team') && isTechPhase && asset.review_status === 'PENDING' && (
              <div className="pt-6 border-t mt-auto flex gap-4">
                <Button className="flex-1 bg-green-600 hover:bg-green-700 text-white gap-2 font-medium" 
                        onClick={() => {
                           const res = approveAsset(asset.id);
                           if (!res.success) toast({ title: "Error", description: res.error, variant: "destructive" });
                        }}>
                  <CheckCircle className="w-4 h-4" />
                  Approve Asset
                </Button>
                
                <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
                  <DialogTrigger
                    render={
                      <Button className="flex-1" variant="destructive">
                        <AlertCircle className="w-4 h-4 mr-2" />
                        Reject Asset
                      </Button>
                    }
                  />
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Reject Asset: {asset.id}</DialogTitle>
                      <DialogDescription>
                        Rejecting an asset prevents it from moving to quotation. You must provide a mandatory technical remark.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                      <Textarea 
                        placeholder="Provide technical reason for rejection..." 
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        className="min-h-[100px]"
                      />
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setRejectDialogOpen(false)}>Cancel</Button>
                      <Button variant="destructive" onClick={handleReject} disabled={!rejectReason.trim()}>Confirm Rejection</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            )}

            {/* Action Bar for Initiator on Rejection */}
            {currentUser?.role === 'Initiator' && asset.review_status === 'REJECTED' && (
               <div className="pt-6 border-t mt-auto p-4 bg-red-50 rounded-xl space-y-4">
                  <div className="flex gap-2 text-red-800">
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    <p className="text-sm font-medium">This asset was rejected during technical review. You must resolve this to proceed with the workflow.</p>
                  </div>
                  <div className="flex gap-3">
                     <Button variant="outline" className="flex-1 border-red-200 text-red-700 hover:bg-red-50" onClick={handleAcceptRejection}>
                        <XCircle className="w-4 h-4 mr-2" />
                        Accept (Remove Asset)
                     </Button>
                     
                     <Dialog open={justifyDialogOpen} onOpenChange={setJustifyDialogOpen}>
                        <DialogTrigger
                          render={
                            <Button className="flex-1 bg-red-600 hover:bg-red-700 text-white">
                              <MessagesSquare className="w-4 h-4 mr-2" />
                              Provide Justification
                            </Button>
                          }
                        />
                        <DialogContent>
                           <DialogHeader>
                              <DialogTitle>Dispute Rejection</DialogTitle>
                              <DialogDescription>Provide additional context or documentation to request a re-review from the technical team.</DialogDescription>
                           </DialogHeader>
                           <div className="py-4">
                             <Textarea 
                               placeholder="I understand the policy, however..." 
                               value={justifyReason}
                               onChange={(e) => setJustifyReason(e.target.value)}
                               className="min-h-[100px]"
                             />
                           </div>
                           <DialogFooter>
                             <Button variant="outline" onClick={() => setJustifyDialogOpen(false)}>Cancel</Button>
                             <Button onClick={handleJustifyRejection} disabled={!justifyReason.trim()}>Submit Justification</Button>
                           </DialogFooter>
                        </DialogContent>
                     </Dialog>
                  </div>
               </div>
            )}
          </CardContent>
        </Card>

        {/* Dispute / Discussion Thread */}
        <Card className="flex flex-col h-[600px] border-zinc-200 shadow-sm overflow-hidden">
          <CardHeader className="border-b pb-4 bg-zinc-50/50 flex flex-row items-center justify-between">
            <CardTitle className="text-lg font-medium">Discussion Thread</CardTitle>
            {/* End Conversation Button — only during ACTIVE dispute */}
            {asset.disputeStatus === 'ACTIVE' && (currentUser?.role === 'Initiator' || currentUser?.role === 'IT Team' || currentUser?.role === 'Non-IT Team') && (
              <Button variant="outline" size="sm" className="text-orange-600 border-orange-200 hover:bg-orange-50 gap-1.5"
                onClick={() => {
                  const res = requestEndConversation(assetId);
                  if (!res.success) toast({ title: "Error", description: res.error, variant: "destructive" });
                  else toast({ title: "End Requested", description: "Waiting for the other party to confirm." });
                }}>
                <XCircle className="w-3.5 h-3.5" /> End Conversation
              </Button>
            )}
            {/* Cancel End Request — only the person who requested it */}
            {asset.disputeStatus === 'END_REQUESTED' && asset.endRequestedBy === currentUser?.role && (
              <Button variant="outline" size="sm" className="text-zinc-600 border-zinc-200 hover:bg-zinc-50 gap-1.5"
                onClick={() => {
                  const res = cancelEndConversation(assetId);
                  if (!res.success) toast({ title: "Error", description: res.error, variant: "destructive" });
                  else toast({ title: "Cancelled", description: "End request cancelled. Conversation continues." });
                }}>
                Undo End Request
              </Button>
            )}
            {/* Confirm End — the other party */}
            {asset.disputeStatus === 'END_REQUESTED' && asset.endRequestedBy !== currentUser?.role && (currentUser?.role === 'Initiator' || currentUser?.role === 'IT Team' || currentUser?.role === 'Non-IT Team') && (
              <Button size="sm" className="bg-orange-500 hover:bg-orange-600 text-white gap-1.5"
                onClick={() => {
                  const res = confirmEndConversation(assetId);
                  if (!res.success) toast({ title: "Error", description: res.error, variant: "destructive" });
                  else toast({ title: "Conversation Ended", description: "The dispute discussion is now closed." });
                }}>
                <CheckCircle className="w-3.5 h-3.5" /> Confirm End
              </Button>
            )}
          </CardHeader>

          {/* END_REQUESTED banner */}
          {asset.disputeStatus === 'END_REQUESTED' && (
            <div className="bg-orange-50 border-b border-orange-100 px-4 py-2.5 text-sm">
              <span className="font-medium text-orange-800">{asset.endRequestedBy}</span>
              <span className="text-orange-700"> has requested to end this conversation. </span>
              {asset.endRequestedBy === currentUser?.role ? (
                <span className="text-orange-600 text-xs">You can undo this before the other party confirms.</span>
              ) : (
                <span className="text-orange-600 text-xs">Click &quot;Confirm End&quot; above to close the discussion, or keep chatting to continue.</span>
              )}
            </div>
          )}

          {/* RESOLVED banner */}
          {asset.disputeStatus === 'RESOLVED' && (
            <div className="bg-green-50 border-b border-green-100 px-4 py-2.5 text-sm text-green-800 font-medium flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" /> Discussion closed by mutual agreement. The Initiator can now make a final decision on this asset.
            </div>
          )}

          <CardContent className="flex-1 p-0 flex flex-col bg-slate-50/30">
            <ScrollArea className="flex-1 p-4">
              <div className="space-y-4">
                {asset.remarks_thread.length === 0 ? (
                  <div className="text-center text-sm text-zinc-400 py-10">No remarks have been posted.</div>
                ) : (
                  asset.remarks_thread.map((remark) => {
                    const isSystem = remark.authorName === 'System';
                    const isMe = remark.authorName === currentUser?.name;
                    return (
                      <div key={remark.id} className={`flex flex-col ${isSystem ? 'items-center my-6' : isMe ? 'items-end' : 'items-start'}`}>
                        {!isSystem && <span className="text-xs text-zinc-500 mb-1 px-1">{remark.authorName} ({remark.authorRole})</span>}
                        <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
                           isSystem ? 'bg-zinc-200/50 text-zinc-600 font-medium rounded-full text-xs' : 
                           isMe ? 'bg-primary text-primary-foreground rounded-br-none' : 
                           'bg-white border border-zinc-200 text-zinc-800 rounded-bl-none shadow-sm'
                        }`}>
                          {remark.message}
                        </div>
                        {!isSystem && <span className="text-[10px] text-zinc-400 mt-1 px-1">{new Date(remark.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>}
                      </div>
                    );
                  })
                )}
              </div>
            </ScrollArea>
            {/* Input bar — disabled when dispute is resolved */}
            {asset.disputeStatus === 'RESOLVED' ? (
              <div className="p-3 bg-zinc-50 border-t text-center">
                <span className="text-sm text-zinc-500">This discussion has been closed.</span>
              </div>
            ) : (
              <div className="p-3 bg-white border-t flex items-center gap-3">
                <Input 
                  placeholder="Type your message..." 
                  className="bg-zinc-50 border-zinc-200" 
                  value={remarkInput}
                  onChange={e => setRemarkInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSendRemark();
                  }}
                />
                <Button size="icon" onClick={handleSendRemark} disabled={!remarkInput.trim()} className="shrink-0 bg-zinc-800 hover:bg-zinc-900">
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
