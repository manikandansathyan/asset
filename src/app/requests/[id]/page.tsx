"use client";

import { useAppStore } from "@/lib/store";
import { useParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { Separator } from "@/components/ui/separator";
import { CheckCircle2, Clock, MessageSquare, Monitor, Upload, AlertCircle, XCircle } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { WorkflowAssistant } from "@/components/shared/WorkflowAssistant";

const VISUAL_PHASES = ['INITIATED', 'FA_REVIEW', 'TECH_REVIEW', 'QUOTATION', 'PAYMENT', 'COMPLETED'];

const getPhaseIndex = (phase: string) => {
  if (phase === 'VENDOR_SELECTED' || phase === 'PAYMENT_PENDING' || phase === 'PAYMENT_VERIFICATION') return 4;
  if (phase === 'CANCELLED') return -1;
  return VISUAL_PHASES.indexOf(phase);
}

export default function RequestDetailPage() {
  const params = useParams();
  const requestId = params.id as string;
  const { toast } = useToast();
  
  const allRequests = useAppStore(state => state.requests);
  const request = allRequests.find(r => r.id === requestId);
  
  const allAssets = useAppStore(state => state.assets);
  const requestAssets = allAssets.filter(a => a.requestId === requestId);
  
  const allLogs = useAppStore(state => state.logs);
  const requestLogs = allLogs.filter(l => l.requestId === requestId);
  
  const allQuotes = useAppStore(state => state.quotations);
  const requestQuotes = allQuotes.filter(q => q.requestId === requestId);
  
  const users = useAppStore(state => state.users);
  const currentUser = useAppStore(state => state.currentUser);
  
  const categorizeAsset = useAppStore(state => state.categorizeAsset);
  const submitRequest = useAppStore(state => state.submitRequest);
  const completeFaReview = useAppStore(state => state.completeFaReview);
  const completeTechReview = useAppStore(state => state.completeTechReview);
  const submitQuotation = useAppStore(state => state.submitQuotation);
  const selectVendor = useAppStore(state => state.selectVendor);
  const splitPayment = useAppStore(state => state.splitPayment);
  const uploadPaymentProof = useAppStore(state => state.uploadPaymentProof);
  const verifyPayment = useAppStore(state => state.verifyPayment);
  const cancelRequest = useAppStore(state => state.cancelRequest);
  const updateAssetOfficialDetails = useAppStore(state => state.updateAssetOfficialDetails);

  const [quoteState, setQuoteState] = useState({ vendorName: '', amount: '', remarks: '' });
  const [paymentState, setPaymentState] = useState({ subA: '', subB: '' });
  const [payRefA, setPayRefA] = useState(''); const [payDateA, setPayDateA] = useState(''); const [payFileA, setPayFileA] = useState('');
  const [payRefB, setPayRefB] = useState(''); const [payDateB, setPayDateB] = useState(''); const [payFileB, setPayFileB] = useState('');

  if (!request || !currentUser) return <div className="p-8 text-center text-zinc-500">Request not found or loading...</div>;

  const currentPhaseIndex = getPhaseIndex(request.phase);

  const handleCategorize = (assetId: string, category: 'IT' | 'Non-IT') => {
    const res = categorizeAsset(assetId, category);
    if (!res.success) toast({ title: "Error", description: res.error, variant: "destructive" });
  };

  const handleQuoteSubmit = () => {
    if (!quoteState.vendorName || !quoteState.amount) return;
    const res = submitQuotation(requestId, {
      vendorName: quoteState.vendorName,
      amount: Number(quoteState.amount),
      remarks: quoteState.remarks,
      documentUrl: `quote_${quoteState.vendorName.replace(/\s+/g, '').toLowerCase()}.pdf`
    });
    if (!res.success) {
      toast({ title: "Quotation Error", description: res.error, variant: "destructive" });
    } else {
      setQuoteState({ vendorName: '', amount: '', remarks: '' });
      toast({ title: "Success", description: "Quotation submitted." });
    }
  };

  const handleSplitSubmit = () => {
    if (!paymentState.subA || !paymentState.subB) return;
    const res = splitPayment(requestId, Number(paymentState.subA), Number(paymentState.subB));
    if (!res.success) toast({ title: "Error", description: res.error, variant: "destructive" });
  };

  const handleAction = (actionFn: () => any, successMsg: string) => {
    const res = actionFn();
    if (!res.success) {
      toast({ title: "Validation Block", description: res.error, variant: "destructive" });
    } else if (res.warning) {
      toast({ title: "Warning", description: res.warning });
    } else {
      toast({ title: "Success", description: successMsg });
    }
  };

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
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <WorkflowAssistant requestId={requestId} />

      {/* Header Panel */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 bg-white p-6 rounded-xl border border-zinc-200 shadow-sm relative overflow-hidden">
        {request.status === 'CANCELLED' && (
          <div className="absolute inset-0 bg-zinc-50/80 z-10 flex items-center justify-center backdrop-blur-[1px]">
            <div className="flex items-center gap-2 text-zinc-600 font-bold text-xl border-2 border-zinc-200 bg-white px-6 py-3 rounded-lg rotate-12 opacity-80 select-none">
              <XCircle className="w-6 h-6" /> CANCELLED
            </div>
          </div>
        )}
        
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-2xl font-bold tracking-tight">{request.id}</h1>
            <Badge className={`${getStatusColor(request.status)} border-transparent font-medium shadow-none`}>
              {request.status}
            </Badge>
          </div>
          <p className="text-sm text-zinc-500">Initiated by {users.find(u => u.id === request.initiatorId)?.name} on {new Date(request.createdAt).toLocaleDateString()}</p>
        </div>
        
        {/* Phase Actions */}
        <div className="flex gap-3 relative z-20 flex-wrap">
          {request.phase === 'INITIATED' && currentUser.role === 'Initiator' && (
             <Button onClick={() => handleAction(() => submitRequest(requestId), 'Request submitted to FA.')}>Submit to FA Review</Button>
          )}
          {request.phase === 'FA_REVIEW' && currentUser.role === 'FA Team' && (
             <Button onClick={() => handleAction(() => completeFaReview(requestId), 'Request advanced to Tech Review.')} disabled={requestAssets.some(a => a.category === 'Uncategorized')}>
               Complete FA Review
             </Button>
          )}
          {request.phase === 'TECH_REVIEW' && (currentUser.role === 'IT Team' || currentUser.role === 'Non-IT Team') && (
             <span className="text-sm font-medium text-zinc-500 flex items-center bg-zinc-50 px-3 py-1.5 rounded-md border border-zinc-200">
               Reviewing Assets...
             </span>
          )}
          {request.status !== 'CANCELLED' && request.status !== 'COMPLETED' && currentUser.role === 'Initiator' && (
             <Button variant="ghost" className="text-red-600 hover:text-red-700 hover:bg-red-50" onClick={() => handleAction(() => cancelRequest(requestId), 'Request Cancelled.')}>Cancel Request</Button>
          )}
        </div>
      </div>

      {/* Progress Tracker */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative flex justify-between">
            <div className="absolute top-1/2 left-0 w-full h-0.5 bg-zinc-100 -translate-y-1/2 z-0 hidden md:block"></div>
            {VISUAL_PHASES.map((phase, idx) => {
              const isCompleted = currentPhaseIndex === -1 ? false : idx < currentPhaseIndex || request.status === 'COMPLETED';
              const isCurrent = currentPhaseIndex === idx && request.status !== 'COMPLETED';
              return (
                <div key={phase} className="relative z-10 flex flex-col items-center gap-2 bg-white px-2">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-colors
                    ${isCompleted ? 'bg-green-500 border-green-500 text-white' : 
                      isCurrent ? 'bg-white border-primary text-primary' : 'bg-zinc-50 border-zinc-200 text-zinc-300'}`}>
                    {isCompleted ? <CheckCircle2 className="w-5 h-5 pointer-events-none" /> : <span className="text-sm font-semibold">{idx + 1}</span>}
                  </div>
                  <span className={`text-xs font-medium hidden md:block ${isCurrent ? 'text-zinc-900' : 'text-zinc-500'}`}>
                    {phase.replace('_', ' ')}
                  </span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left main area - 2/3 width */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Asset List */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Monitor className="w-5 h-5 text-primary" />
                Included Assets
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="border rounded-md overflow-hidden">
                <Table>
                  <TableHeader className="bg-zinc-50">
                    <TableRow>
                      <TableHead>Asset Name</TableHead>
                      <TableHead>Category</TableHead>
                      {(request.phase === 'FA_REVIEW' || currentUser.role === 'FA Team') && (
                        <>
                          <TableHead>Acq. Value</TableHead>
                          <TableHead>Assigned Date</TableHead>
                        </>
                      )}
                      <TableHead>Condition</TableHead>
                      <TableHead>Tech Status</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {requestAssets.map(asset => (
                      <TableRow key={asset.id} className={asset.review_status === 'REJECTED' ? 'bg-red-50/50' : ''}>
                        <TableCell className="font-medium">
                          {asset.name}
                          <div className="text-xs text-zinc-500 mt-0.5">{asset.id} • {asset.location}</div>
                        </TableCell>
                        <TableCell>
                          {request.phase === 'FA_REVIEW' && currentUser.role === 'FA Team' ? (
                            <Select value={asset.category !== 'Uncategorized' ? asset.category : undefined} onValueChange={(v) => handleCategorize(asset.id, v as 'IT' | 'Non-IT')}>
                              <SelectTrigger className="w-[130px] h-8 text-xs">
                                <SelectValue placeholder="Select..." />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="IT">IT Asset</SelectItem>
                                <SelectItem value="Non-IT">Non-IT Asset</SelectItem>
                              </SelectContent>
                            </Select>
                          ) : (
                            <Badge variant="outline" className={asset.category === 'Uncategorized' ? 'text-zinc-400 border-zinc-200' : ''}>
                              {asset.category}
                            </Badge>
                          )}
                        </TableCell>
                        {(request.phase === 'FA_REVIEW' || currentUser.role === 'FA Team') && (
                          <>
                            <TableCell>
                              {request.phase === 'FA_REVIEW' && currentUser.role === 'FA Team' ? (
                                <Input type="number" className="w-[100px] h-8 text-xs" placeholder="₹ Value" defaultValue={asset.acquisitionValue || ''}
                                  onBlur={(e) => {
                                    const val = Number(e.target.value);
                                    if (val > 0) updateAssetOfficialDetails(asset.id, val, asset.assignmentDate || '');
                                  }} />
                              ) : (
                                <span className="text-sm">{asset.acquisitionValue ? `₹${asset.acquisitionValue.toLocaleString()}` : '—'}</span>
                              )}
                            </TableCell>
                            <TableCell>
                              {request.phase === 'FA_REVIEW' && currentUser.role === 'FA Team' ? (
                                <Input type="date" className="w-[130px] h-8 text-xs" defaultValue={asset.assignmentDate || ''}
                                  onBlur={(e) => {
                                    if (e.target.value) updateAssetOfficialDetails(asset.id, asset.acquisitionValue || 0, e.target.value);
                                  }} />
                              ) : (
                                <span className="text-sm">{asset.assignmentDate || '—'}</span>
                              )}
                            </TableCell>
                          </>
                        )}
                        <TableCell className="text-sm">{asset.condition}</TableCell>
                        <TableCell>
                          {asset.review_status === 'PENDING' ? (
                            <Badge variant="secondary" className="bg-zinc-100 text-zinc-600 shadow-none">Pending</Badge>
                          ) : asset.review_status === 'APPROVED' ? (
                            <Badge className="bg-green-100 text-green-700 shadow-none hover:bg-green-100 border-transparent">Approved</Badge>
                          ) : asset.review_status === 'REJECTED' ? (
                            <Badge className="bg-red-100 text-red-700 shadow-none hover:bg-red-100 border-transparent">Rejected</Badge>
                          ) : (
                            <Badge variant="outline" className="text-zinc-500 border-zinc-200">Removed</Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <Link href={`/assets/${asset.id}`}>
                            <Button size="sm" variant="ghost" className="h-8">Details</Button>
                          </Link>
                        </TableCell>
                      </TableRow>
                    ))}
                    {requestAssets.length === 0 && (
                       <TableRow><TableCell colSpan={request.phase === 'FA_REVIEW' || currentUser.role === 'FA Team' ? 7 : 5} className="text-center text-zinc-500 py-6">No assets attached to this request.</TableCell></TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          {/* Conditional Rendering based on Phases for Quotes — Visible only to Initiator, Admin, FA Team */}
          {currentPhaseIndex >= 3 && request.phase !== 'CANCELLED' && (currentUser.role === 'Initiator' || currentUser.role === 'Admin' || currentUser.role === 'FA Team') && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Quotations</CardTitle>
                <CardDescription>Vendor quotes submitted for this request.</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Vendor</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Remarks</TableHead>
                      <TableHead>Document</TableHead>
                      <TableHead className="text-right">Selection</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {requestQuotes.map(quote => (
                      <TableRow key={quote.id} className={quote.selected ? "bg-green-50/50" : ""}>
                        <TableCell className="font-medium">{quote.vendorName}</TableCell>
                        <TableCell>${quote.amount.toLocaleString()}</TableCell>
                        <TableCell className="text-sm max-w-[200px] truncate" title={quote.remarks}>{quote.remarks}</TableCell>
                        <TableCell>
                          <a href="#" className="text-blue-600 hover:underline text-sm flex items-center gap-1">
                            <Upload className="w-3 h-3" /> {quote.documentUrl}
                          </a>
                        </TableCell>
                        <TableCell className="text-right">
                          {quote.selected ? (
                            <Badge className="bg-green-600 hover:bg-green-600 shadow-none text-white cursor-default">Winning Bid</Badge>
                          ) : (
                            <RoleGuard allowedRoles={['Admin']}>
                              {request.phase === 'QUOTATION' && (
                                <Button size="sm" variant="outline" className="border-primary text-primary hover:bg-primary/5" onClick={() => handleAction(() => selectVendor(request.id, quote.id), 'Vendor successfully locked.')}>
                                  Select Vendor
                                </Button>
                              )}
                            </RoleGuard>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                    {requestQuotes.length === 0 && (
                      <TableRow><TableCell colSpan={5} className="text-center text-zinc-500 py-6">No quotations submitted yet.</TableCell></TableRow>
                    )}
                  </TableBody>
                </Table>

                {request.phase === 'QUOTATION' && currentUser.role === 'Initiator' && (
                  <div className="mt-6 p-4 border rounded-lg bg-zinc-50/50 space-y-4">
                    <h4 className="font-semibold text-sm">Submit New Quotation</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <Input placeholder="Vendor Name" value={quoteState.vendorName} onChange={e => setQuoteState({...quoteState, vendorName: e.target.value})} />
                      <Input type="number" placeholder="Quote Amount ($)" value={quoteState.amount} onChange={e => setQuoteState({...quoteState, amount: e.target.value})} />
                      <div className="col-span-2">
                        <Input placeholder="Vendor Remarks" value={quoteState.remarks} onChange={e => setQuoteState({...quoteState, remarks: e.target.value})} />
                      </div>
                    </div>
                    <Button onClick={handleQuoteSubmit} className="w-full sm:w-auto">Submit Quote</Button>
                  </div>
                )}

                {request.phase === 'QUOTATION' && currentUser.role !== 'Admin' && requestQuotes.length > 0 && !requestQuotes.some(q => q.selected) && (
                  <div className="mt-4 p-3 bg-blue-50 border border-blue-100 rounded-lg flex items-center gap-3 text-sm text-blue-700">
                    <AlertCircle className="w-4 h-4" />
                    <span>Waiting for the <strong>Admin Team</strong> to select the final vendor from the submitted quotes.</span>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Payment Module — Visible only to Initiator and FA Team */}
          {currentPhaseIndex >= 4 && request.phase !== 'CANCELLED' && (currentUser.role === 'Initiator' || currentUser.role === 'FA Team') && (
             <Card>
              <CardHeader>
                <CardTitle className="text-lg">Payment Module</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                
                {/* Finance Split Section */}
                {request.totalScrapValue ? (
                  <div className="flex bg-zinc-50 p-4 rounded-lg border">
                    <div className="flex-1 border-r border-zinc-200">
                      <p className="text-sm text-zinc-500 mb-1">Total Scrap Value</p>
                      <p className="text-2xl font-bold">${request.totalScrapValue.toLocaleString()}</p>
                    </div>
                    <div className="flex-1 px-4 border-r border-zinc-200">
                      <p className="text-sm text-zinc-500 mb-1">Subsidiary A Output</p>
                      <p className="text-xl font-semibold text-zinc-700">${request.subsidiaryAAmount?.toLocaleString()}</p>
                    </div>
                    <div className="flex-1 pl-4">
                      <p className="text-sm text-zinc-500 mb-1">Subsidiary B Output</p>
                      <p className="text-xl font-semibold text-zinc-700">${request.subsidiaryBAmount?.toLocaleString()}</p>
                    </div>
                  </div>
                ) : (
                  <RoleGuard allowedRoles={['FA Team']} fallback={<div className="text-zinc-500 text-sm">FA Team is currently finalizing the payment split...</div>}>
                    <div className="p-4 border border-blue-100 bg-blue-50/50 rounded-lg space-y-4">
                      <h4 className="font-semibold text-blue-900 text-sm">Assign Payment Split</h4>
                      <p className="text-sm text-blue-700 mb-2">Total approved quote amount must be split before payment request can be generated.</p>
                      <div className="flex flex-col sm:flex-row items-center gap-4">
                        <Input type="number" placeholder="Subsidiary A Amount" value={paymentState.subA} onChange={e => setPaymentState({...paymentState, subA: e.target.value})} className="bg-white" />
                        <Input type="number" placeholder="Subsidiary B Amount" value={paymentState.subB} onChange={e => setPaymentState({...paymentState, subB: e.target.value})} className="bg-white" />
                        <Button className="shrink-0 w-full sm:w-auto" onClick={handleSplitSubmit}>Confirm Split</Button>
                      </div>
                    </div>
                  </RoleGuard>
                )}

                <Separator />

                {/* Upload Proof / Verify Section — Subsidiary A */}
                {(['A', 'B'] as const).map((sub) => {
                  const details = sub === 'A' ? request.paymentDetailsA : request.paymentDetailsB;
                  const amount = sub === 'A' ? request.subsidiaryAAmount : request.subsidiaryBAmount;
                  const ref = sub === 'A' ? payRefA : payRefB;
                  const setRef = sub === 'A' ? setPayRefA : setPayRefB;
                  const dt = sub === 'A' ? payDateA : payDateB;
                  const setDt = sub === 'A' ? setPayDateA : setPayDateB;
                  const fn = sub === 'A' ? payFileA : payFileB;
                  const setFn = sub === 'A' ? setPayFileA : setPayFileB;
                  const isVerified = (details as any)?.verified;

                  return (
                    <div key={sub} className="space-y-3">
                      <h4 className="font-semibold text-sm flex items-center gap-2">
                        Subsidiary {sub} — {amount ? `$${amount.toLocaleString()}` : '—'}
                        {isVerified && <Badge className="bg-green-100 text-green-700 shadow-none hover:bg-green-100 text-[10px]">Verified</Badge>}
                      </h4>

                      {details?.payment_receipt_file ? (
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border rounded-lg gap-4 bg-zinc-50/50">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-zinc-100 rounded flex items-center justify-center"><Upload className="w-5 h-5 text-zinc-500" /></div>
                            <div>
                              <p className="font-medium text-sm">Ref: <span className="font-normal">{details.payment_reference}</span></p>
                              <a href="#" className="text-xs text-blue-600 hover:underline">{details.payment_receipt_file}</a>
                              <p className="text-[10px] text-zinc-400 mt-0.5">Paid on {details.payment_date}</p>
                            </div>
                          </div>
                          {!isVerified && request.status !== 'COMPLETED' && (
                            <RoleGuard allowedRoles={['FA Team']} fallback={<Badge variant="secondary">Pending FA Verification</Badge>}>
                              <div className="flex gap-2">
                                <Button variant="outline" className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200" size="sm"
                                  onClick={() => handleAction(() => verifyPayment(request.id, sub, 'reject'), `Subsidiary ${sub} proof rejected.`)}>Reject</Button>
                                <Button size="sm" onClick={() => handleAction(() => verifyPayment(request.id, sub, 'verify'), `Subsidiary ${sub} verified.`)} className="bg-green-600 hover:bg-green-700 text-white">Verify</Button>
                              </div>
                            </RoleGuard>
                          )}
                        </div>
                      ) : (
                        <RoleGuard allowedRoles={['Initiator']} fallback={<div className="text-zinc-500 text-sm">Awaiting Initiator to upload payment proof for Subsidiary {sub}.</div>}>
                          {request.totalScrapValue ? (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-4 border rounded-lg bg-zinc-50/50">
                              <Input placeholder={`Reference (e.g. TXN-${sub})`} value={ref} onChange={e => setRef(e.target.value)} />
                              <Input type="date" value={dt} onChange={e => setDt(e.target.value)} />
                              <Input placeholder="Receipt filename" value={fn} onChange={e => setFn(e.target.value)} />
                              <Button onClick={() => handleAction(() => uploadPaymentProof(request.id, sub, ref, dt, fn), `Proof for Subsidiary ${sub} uploaded.`)} className="md:col-span-3" size="sm">
                                <Upload className="w-4 h-4 mr-2" /> Upload Subsidiary {sub} Proof
                              </Button>
                            </div>
                          ) : (
                            <div className="text-sm text-zinc-500 italic">Waiting for FA team to complete financial split.</div>
                          )}
                        </RoleGuard>
                      )}
                    </div>
                  );
                })}


              </CardContent>
            </Card>
          )}

        </div>

        {/* Right side area - 1/3 width */}
        <div className="space-y-6">
          <Card className="h-[400px] flex flex-col">
            <CardHeader className="pb-3 border-b flex items-center justify-between flex-row">
              <CardTitle className="text-base flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-primary" />
                Discussion
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 p-0 overflow-hidden flex flex-col">
              <ScrollArea className="flex-1 p-4 bg-zinc-50/50">
                <div className="text-center text-sm text-zinc-500 py-10">Select an individual asset to view or add remarks. Localized discussion happens on the Asset level.</div>
              </ScrollArea>
              <div className="p-3 border-t bg-white">
                <Button variant="outline" className="w-full text-zinc-500 justify-start" disabled>
                   Type a message...
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base flex items-center gap-2">
                <Clock className="w-4 h-4 text-zinc-500" />
                Activity Timeline
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-5">
                {requestLogs.map((log) => (
                  <div key={log.id} className="relative pl-5 border-l border-zinc-200 last:border-0 last:pb-0">
                    <div className="absolute left-[-5px] top-1 w-2 h-2 rounded-full bg-zinc-300 border-2 border-white"></div>
                    <p className="text-sm leading-tight text-zinc-800">{log.message}</p>
                    <p className="text-xs text-zinc-500 mt-1">
                      {log.user && <span className="font-medium mr-1">{log.user} •</span>}
                      {new Date(log.timestamp).toLocaleDateString()} at {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                ))}
                {requestLogs.length === 0 && (
                  <p className="text-zinc-500 text-sm">No activity recorded yet.</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}
