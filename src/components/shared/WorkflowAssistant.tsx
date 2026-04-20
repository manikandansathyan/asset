"use client";

import { useAppStore } from "@/lib/store";
import { AlertCircle, Lightbulb } from "lucide-react";

export function WorkflowAssistant({ requestId }: { requestId: string }) {
  const currentUser = useAppStore(state => state.currentUser);
  const allRequests = useAppStore(state => state.requests);
  const request = allRequests.find(r => r.id === requestId);
  
  const allAssets = useAppStore(state => state.assets);
  const assets = allAssets.filter(a => a.requestId === requestId);
  
  const allQuotations = useAppStore(state => state.quotations);
  const quotations = allQuotations.filter(q => q.requestId === requestId);

  if (!currentUser || !request) return null;

  let message = "";
  let isActionable = false;

  const role = currentUser.role;
  const phase = request.phase;
  const status = request.status;

  if (status === 'CANCELLED') {
     message = "This request was cancelled. No further actions can be taken.";
  } else if (status === 'COMPLETED') {
     message = "This workflow is fully completed. Assets have been successfully scrapped.";
  } else if (phase === 'INITIATED') {
    if (role === 'Initiator') {
      message = assets.length === 0 
        ? "Action Required: You must add at least one asset to this request before submitting for FA Review." 
        : "Next Step: You have assets attached. Please 'Submit to FA Review' to begin the workflow.";
      isActionable = true;
    } else {
      message = "Waiting for the Initiator to submit the scrap request.";
    }
  } else if (phase === 'FA_REVIEW') {
    if (role === 'FA Team') {
      const pendingCategories = assets.some(a => a.category === 'Uncategorized');
      message = pendingCategories 
        ? "Action Required: You must categorize all attached assets into 'IT' or 'Non-IT' before advancing to Tech Review."
        : "Next Step: All assets categorized. Proceed to 'Complete FA Review'.";
      isActionable = true;
    } else {
      message = "Waiting for Finance & Administration to categorize the requested assets.";
    }
  } else if (phase === 'TECH_REVIEW') {
    const hasPendingAssets = assets.some(a => a.review_status === 'PENDING');
    const hasRejectedAssets = assets.some(a => a.review_status === 'REJECTED');

    if (hasRejectedAssets && role === 'Initiator') {
        message = "Action Required: Some assets were rejected. You must provide justification or accept the rejection in the Asset Detail views.";
        isActionable = true;
    } else if (role === 'IT Team' || role === 'Non-IT Team') {
        message = hasPendingAssets 
          ? "Action Required: Review pending assets individually and mark them Approved or Rejected."
          : hasRejectedAssets ? "Waiting for Initiator to respond to rejections." : "Next Step: All assets resolved. Click 'Complete Technical Review'.";
        isActionable = !hasRejectedAssets;
    } else {
        message = "Waiting for Technical Teams to approve or reject the scrap items.";
    }
  } else if (phase === 'QUOTATION') {
    if (role === 'Initiator') {
      message = quotations.length < 2 
        ? `Action Required: You must upload at least ${2 - quotations.length} more vendor quotation(s) before Admin selection.`
        : "Next Step: Minimum quotations met. Waiting for Admin to select a Vendor.";
      isActionable = quotations.length < 2;
    } else if (role === 'Admin') {
      message = quotations.length < 2 
        ? "Waiting for Initiator to provide at least 2 vendor quotations."
        : "Action Required: Review the attached quotations and select the winning Vendor.";
      isActionable = quotations.length >= 2;
    } else {
      message = "Waiting for vendor selection process to conclude.";
    }
  } else if (phase === 'VENDOR_SELECTED') {
    if (role === 'FA Team') {
       message = "Action Required: A vendor was selected. You must determine the payment split allocations before the Initiator can proceed.";
       isActionable = true;
    } else {
       message = "Waiting for FA Team to allocate payment splits.";
    }
  } else if (phase === 'PAYMENT_PENDING') {
    if (role === 'Initiator') {
       message = status === 'ACTION_REQUIRED' 
          ? "Action Required: Your previous payment proof was rejected. Please re-upload valid documentation."
          : "Action Required: Vendor selected and splits assigned. Ensure the vendor pays the quoted amount and upload the receipt here.";
       isActionable = true;
    } else {
       message = "Waiting for Initiator to upload proof of vendor payment.";
    }
  } else if (phase === 'PAYMENT_VERIFICATION') {
    if (role === 'FA Team') {
       message = "Action Required: Please verify the uploaded vendor payment receipt. Approve to complete workflow, or reject to request re-upload.";
       isActionable = true;
    } else {
       message = "Waiting for FA Team to verify the uploaded payment proof.";
    }
  }

  return (
    <div className={`p-4 rounded-xl border flex gap-3 ${isActionable ? 'bg-blue-50/50 border-blue-200 text-blue-900 shadow-sm' : 'bg-zinc-50 border-zinc-200 text-zinc-600'}`}>
      <div className={`mt-0.5 ${isActionable ? 'text-blue-600' : 'text-zinc-400'}`}>
         {isActionable ? <Lightbulb className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
      </div>
      <div>
        <p className="font-semibold text-sm mb-0.5">{isActionable ? 'Your Action Required' : 'Status Monitor'}</p>
        <p className="text-sm font-medium leading-relaxed">{message}</p>
      </div>
    </div>
  );
}
