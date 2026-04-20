import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type UserRole = 'Initiator' | 'FA Team' | 'IT Team' | 'Non-IT Team' | 'Admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
}

export interface ActivityLog {
  id: string;
  requestId: string;
  message: string;
  timestamp: string;
  user: string;
  action: string;
  targetObject: string;
}

export interface Quotation {
  id: string;
  requestId: string;
  vendorName: string;
  amount: number;
  remarks: string;
  documentUrl: string;
  selected?: boolean;
}

export interface Remark {
  id: string;
  authorRole: UserRole;
  authorName: string;
  message: string;
  timestamp: string;
  attachments?: string[];
}

export type DisputeStatus = 'NONE' | 'ACTIVE' | 'END_REQUESTED' | 'RESOLVED';

export interface Asset {
  id: string;
  requestId: string;
  name: string;
  category: 'IT' | 'Non-IT' | 'Uncategorized';
  location: string;
  condition: string;
  review_status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'REMOVED';
  purchaseDate: string;
  acquisitionValue?: number;
  assignmentDate?: string;
  remarks_thread: Remark[];
  disputeStatus: DisputeStatus;
  endRequestedBy?: string;  // role that requested end
  endRequestedAt?: number;  // timestamp (ms) for cancellation window
}

export type Phase = 'INITIATED' | 'FA_REVIEW' | 'TECH_REVIEW' | 'QUOTATION' | 'VENDOR_SELECTED' | 'PAYMENT_PENDING' | 'PAYMENT_VERIFICATION' | 'COMPLETED' | 'CANCELLED';

export interface PaymentDetails {
  payment_reference?: string;
  payment_date?: string;
  payment_receipt_file?: string;
}

export interface ScrapRequest {
  id: string;
  initiatorId: string;
  phase: Phase;
  status: 'ACTIVE' | 'COMPLETED' | 'CANCELLED' | 'ACTION_REQUIRED';
  createdAt: string;
  totalScrapValue?: number;
  subsidiaryAAmount?: number;
  subsidiaryBAmount?: number;
  paymentDetailsA?: PaymentDetails;
  paymentDetailsB?: PaymentDetails;
}

export interface ActionResult {
  success: boolean;
  error?: string;
  warning?: string;
  data?: any;
}

interface AppState {
  currentUser: User | null;
  users: User[];
  requests: ScrapRequest[];
  assets: Asset[];
  quotations: Quotation[];
  logs: ActivityLog[];

  // Actions
  login: (user: User) => void;
  logout: () => void;
  resetDemoData: () => void;
  createRequest: (initiatorId: string, assets: Omit<Asset, 'id' | 'requestId' | 'review_status' | 'remarks_thread' | 'category' | 'disputeStatus' | 'endRequestedBy' | 'endRequestedAt'>[]) => ActionResult;
  addActivityLog: (requestId: string, action: string, message: string, targetObject: string) => void;
  
  // Transitions & Validations
  submitRequest: (requestId: string) => ActionResult;
  categorizeAsset: (assetId: string, category: Asset['category']) => ActionResult;
  completeFaReview: (requestId: string) => ActionResult;
  approveAsset: (assetId: string) => ActionResult;
  rejectAsset: (assetId: string, remarkText: string) => ActionResult;
  handleAssetRejectionResponse: (assetId: string, action: 'justify' | 'accept', remarkText?: string) => ActionResult;
  completeTechReview: (requestId: string) => ActionResult;
  submitQuotation: (requestId: string, quotation: Omit<Quotation, 'id' | 'requestId' | 'selected'>) => ActionResult;
  selectVendor: (requestId: string, quotationId: string) => ActionResult;
  splitPayment: (requestId: string, valA: number, valB: number) => ActionResult;
  uploadPaymentProof: (requestId: string, subsidiary: 'A' | 'B', reference: string, date: string, fileName: string) => ActionResult;
  verifyPayment: (requestId: string, subsidiary: 'A' | 'B', action: 'verify' | 'reject') => ActionResult;
  cancelRequest: (requestId: string) => ActionResult;
  addRemark: (assetId: string, remarkText: string) => ActionResult;
  updateAssetOfficialDetails: (assetId: string, acquisitionValue: number, assignmentDate: string) => ActionResult;
  requestEndConversation: (assetId: string) => ActionResult;
  cancelEndConversation: (assetId: string) => ActionResult;
  confirmEndConversation: (assetId: string) => ActionResult;
}

const INITIAL_USERS: User[] = [
  { id: 'u1', name: 'John Doe', email: 'initiator@demo.com', role: 'Initiator', isActive: true },
  { id: 'u2', name: 'Jane Smith', email: 'finance@demo.com', role: 'FA Team', isActive: true },
  { id: 'u3', name: 'Alice Johnson', email: 'it@demo.com', role: 'IT Team', isActive: true },
  { id: 'u4', name: 'Bob Brown', email: 'nonit@demo.com', role: 'Non-IT Team', isActive: true },
  { id: 'u5', name: 'Admin User', email: 'admin@demo.com', role: 'Admin', isActive: true },
];

const INITIAL_REQUESTS: ScrapRequest[] = [
  { id: 'SR-1021', initiatorId: 'u1', phase: 'TECH_REVIEW', status: 'ACTIVE', createdAt: new Date(Date.now() - 86400000 * 2).toISOString() },
  { id: 'SR-1022', initiatorId: 'u1', phase: 'FA_REVIEW', status: 'ACTIVE', createdAt: new Date(Date.now() - 86400000 * 5).toISOString() },
  { id: 'SR-1023', initiatorId: 'u1', phase: 'QUOTATION', status: 'ACTIVE', createdAt: new Date(Date.now() - 86400000 * 10).toISOString() },
  { id: 'SR-1024', initiatorId: 'u1', phase: 'PAYMENT_VERIFICATION', status: 'ACTION_REQUIRED', createdAt: new Date(Date.now() - 86400000 * 15).toISOString(), paymentDetailsA: { payment_receipt_file: 'receipt_A.pdf', payment_reference: 'REF-123-A', payment_date: '2023-01-01' }, paymentDetailsB: { payment_receipt_file: 'receipt_B.pdf', payment_reference: 'REF-123-B', payment_date: '2023-01-02' } },
  { id: 'SR-1025', initiatorId: 'u1', phase: 'COMPLETED', status: 'COMPLETED', createdAt: new Date(Date.now() - 86400000 * 30).toISOString(), paymentDetailsA: { payment_receipt_file: 'receipt_final_A.pdf', payment_reference: 'REF-999-A', payment_date: '2023-01-15' }, paymentDetailsB: { payment_receipt_file: 'receipt_final_B.pdf', payment_reference: 'REF-999-B', payment_date: '2023-01-16' } }
];

const INITIAL_ASSETS: Asset[] = [
  { id: 'AS-450', requestId: 'SR-1021', name: 'Dell Laptop', category: 'IT', location: 'HQ - Floor 3', condition: 'Hardware Failure', review_status: 'PENDING', purchaseDate: '2018-05-12', remarks_thread: [], disputeStatus: 'NONE' },
  { id: 'AS-451', requestId: 'SR-1021', name: 'Office Chair', category: 'Non-IT', location: 'HQ - Floor 3', condition: 'Broken Wheels', review_status: 'PENDING', purchaseDate: '2019-11-20', remarks_thread: [], disputeStatus: 'NONE' },
  { id: 'AS-453', requestId: 'SR-1022', name: 'Conference Table', category: 'Uncategorized', location: 'HQ - Floor 2', condition: 'Scratched', review_status: 'PENDING', purchaseDate: '2015-08-10', remarks_thread: [], disputeStatus: 'NONE' },
  { id: 'AS-454', requestId: 'SR-1023', name: 'Cisco Router', category: 'IT', location: 'Server Room A', condition: 'End of Life', review_status: 'APPROVED', purchaseDate: '2016-03-22', remarks_thread: [], disputeStatus: 'NONE' },
  { id: 'AS-456', requestId: 'SR-1024', name: 'Old Desks', category: 'Non-IT', location: 'Branch Office', condition: 'Worn Out', review_status: 'APPROVED', purchaseDate: '2012-07-01', remarks_thread: [], disputeStatus: 'NONE' },
  { id: 'AS-457', requestId: 'SR-1025', name: 'MacBook Pro', category: 'IT', location: 'HQ - Floor 4', condition: 'Battery Swollen', review_status: 'APPROVED', purchaseDate: '2019-09-09', remarks_thread: [], disputeStatus: 'NONE' },
];

const INITIAL_QUOTATIONS: Quotation[] = [
  { id: 'Q-001', requestId: 'SR-1023', vendorName: 'E-Waste Recyclers Inc.', amount: 1500, remarks: 'Will pickup tomorrow', documentUrl: 'quote_ewaste.pdf' },
  { id: 'Q-002', requestId: 'SR-1023', vendorName: 'GreenTech Disposals', amount: 1800, remarks: 'Includes data destruction certificate', documentUrl: 'quote_greentech.pdf' },
  { id: 'Q-003', requestId: 'SR-1024', vendorName: 'Furniture Scrap Co.', amount: 500, remarks: 'Cash on pickup', documentUrl: 'quote_furniture.pdf', selected: true },
  { id: 'Q-004', requestId: 'SR-1025', vendorName: 'Apple Trade-in Partner', amount: 400, remarks: 'Standard rates', documentUrl: 'quote_apple.pdf', selected: true },
];

const INITIAL_LOGS: ActivityLog[] = [
  { id: 'L1', requestId: 'SR-1025', message: 'Workflow completed successfully', timestamp: new Date(Date.now() - 86400000 * 25).toISOString(), user: 'Jane Smith', action: 'VERIFY_PAYMENT', targetObject: 'SR-1025' },
  { id: 'L2', requestId: 'SR-1025', message: 'Payment proof verified', timestamp: new Date(Date.now() - 86400000 * 25.1).toISOString(), user: 'Jane Smith', action: 'VERIFY_PAYMENT', targetObject: 'SR-1025' },
  { id: 'L3', requestId: 'SR-1024', message: 'Payment proof rejected: Receipt blurry', timestamp: new Date(Date.now() - 86400000 * 14).toISOString(), user: 'Jane Smith', action: 'REJECT_PAYMENT', targetObject: 'SR-1024' },
  { id: 'L4', requestId: 'SR-1023', message: 'Quotation submitted: E-Waste Recyclers Inc.', timestamp: new Date(Date.now() - 86400000 * 9).toISOString(), user: 'John Doe', action: 'SUBMIT_QUOTE', targetObject: 'Q-001' },
];

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
  currentUser: null,
  users: INITIAL_USERS,
  requests: INITIAL_REQUESTS,
  assets: INITIAL_ASSETS,
  quotations: INITIAL_QUOTATIONS,
  logs: INITIAL_LOGS,

  login: (user) => set({ currentUser: user }),
  logout: () => set({ currentUser: null }),
  
  resetDemoData: () => set({
    requests: INITIAL_REQUESTS,
    assets: INITIAL_ASSETS,
    quotations: INITIAL_QUOTATIONS,
    logs: [],
  }),

  addActivityLog: (requestId, action, message, targetObject) => set((state) => {
    const user = state.currentUser ? state.currentUser.name : 'System';
    return {
      logs: [{ id: `L-${Date.now()}-${Math.random()}`, requestId, message, timestamp: new Date().toISOString(), user, action, targetObject }, ...state.logs]
    };
  }),

  createRequest: (initiatorId, items) => {
    const requestId = `SR-${1000 + Math.floor(Math.random() * 9000)}`;
    if (items.length === 0) {
      return { success: false, error: "Cannot create a request with 0 assets." };
    }

    const newAssets: Asset[] = items.map((item, idx) => ({
      ...item,
      id: `AS-${Date.now()}-${idx}`,
      requestId,
      review_status: 'PENDING',
      category: 'Uncategorized',
      remarks_thread: [],
      disputeStatus: 'NONE' as const
    }));

    set((state) => ({
      requests: [{ id: requestId, initiatorId, phase: 'INITIATED', status: 'ACTIVE', createdAt: new Date().toISOString() }, ...state.requests],
      assets: [...newAssets, ...state.assets]
    }));
    get().addActivityLog(requestId, 'CREATE_REQUEST', `Initiator created scrap request`, requestId);
    return { success: true, data: requestId };
  },

  submitRequest: (requestId) => {
    const req = get().requests.find(r => r.id === requestId);
    if (!req) return { success: false, error: "Request not found." };
    const reqAssets = get().assets.filter(a => a.requestId === requestId);
    if (reqAssets.length === 0) return { success: false, error: "Cannot submit request without assets." };

    set(state => ({
      requests: state.requests.map(r => r.id === requestId ? { ...r, phase: 'FA_REVIEW' } : r)
    }));
    get().addActivityLog(requestId, 'SUBMIT_REQUEST', 'Initiator submitted request for FA Review', requestId);
    return { success: true };
  },

  categorizeAsset: (assetId, category) => {
    set((state) => ({
      assets: state.assets.map(a => a.id === assetId ? { ...a, category } : a)
    }));
    const asset = get().assets.find(a => a.id === assetId);
    if (asset) get().addActivityLog(asset.requestId, 'CATEGORIZE_ASSET', `FA Team categorized asset ${asset.category}`, assetId);
    return { success: true };
  },

  completeFaReview: (requestId) => {
    const assets = get().assets.filter(a => a.requestId === requestId);
    if (assets.some(a => a.category === 'Uncategorized')) {
      return { success: false, error: "All assets must be categorized before transitioning to Tech Review." };
    }
    set(state => ({
      requests: state.requests.map(r => r.id === requestId ? { ...r, phase: 'TECH_REVIEW' } : r)
    }));
    get().addActivityLog(requestId, 'COMPLETE_FA_REVIEW', 'FA Review completed, moved to Tech Review', requestId);
    return { success: true };
  },

  approveAsset: (assetId) => {
    const asset = get().assets.find(a => a.id === assetId);
    if (!asset) return { success: false, error: "Asset not found" };
    set(state => ({
      assets: state.assets.map(a => a.id === assetId ? { ...a, review_status: 'APPROVED' } : a)
    }));
    get().addActivityLog(asset.requestId, 'APPROVE_ASSET', `Asset approved`, assetId);
    
    // Auto-transition check
    const req = get().requests.find(r => r.id === asset.requestId);
    if (req?.phase === 'TECH_REVIEW') {
      const allResolved = !get().assets.some(a => a.requestId === asset.requestId && (a.review_status === 'PENDING' || a.review_status === 'REJECTED'));
      if (allResolved) get().completeTechReview(asset.requestId);
    }

    return { success: true };
  },

  rejectAsset: (assetId, remarkText) => {
    const asset = get().assets.find(a => a.id === assetId);
    if (!asset) return { success: false, error: "Asset not found." };
    if (!remarkText.trim()) return { success: false, error: "Rejection requires a remark." };
    
    const newRemark: Remark = {
      id: `RMK-${Date.now()}`,
      authorName: get().currentUser?.name || 'System',
      authorRole: get().currentUser?.role || 'Admin',
      message: `REJECTED: ${remarkText}`,
      timestamp: new Date().toISOString()
    };

    set(state => ({
      assets: state.assets.map(a => a.id === assetId ? { ...a, review_status: 'REJECTED', disputeStatus: 'ACTIVE' as const, remarks_thread: [...a.remarks_thread, newRemark] } : a),
      requests: state.requests.map(r => r.id === asset.requestId ? { ...r, status: 'ACTION_REQUIRED' } : r)
    }));

    get().addActivityLog(asset.requestId, 'REJECT_ASSET', `Asset rejected`, assetId);
    return { success: true };
  },

  handleAssetRejectionResponse: (assetId, action, remarkText) => {
    const asset = get().assets.find(a => a.id === assetId);
    if (!asset) return { success: false, error: "Asset not found" };
    
    let logsMessage = '';
    const newRemark: Remark = {
      id: `RMK-${Date.now()}`,
      authorName: get().currentUser?.name || 'System',
      authorRole: get().currentUser?.role || 'Initiator',
      message: action === 'accept' ? 'Accepted Rejection - Asset will be removed from workflow.' : `Justification provided: ${remarkText}`,
      timestamp: new Date().toISOString()
    };

    set(state => {
      const updatedAssets = state.assets.map(a => {
        if (a.id === assetId) {
          return { 
            ...a, 
            review_status: action === 'accept' ? 'REMOVED' : 'PENDING' as Asset['review_status'],
            remarks_thread: [...a.remarks_thread, newRemark]
          };
        }
        return a;
      });

      // Check if all rejected assets in this request are resolved (none left as REJECTED)
      const hasRejectedParams = updatedAssets.some(a => a.requestId === asset.requestId && a.review_status === 'REJECTED');
      
      return {
        assets: updatedAssets,
        requests: state.requests.map(r => r.id === asset.requestId ? { ...r, status: hasRejectedParams ? 'ACTION_REQUIRED' : 'ACTIVE' } : r)
      };
    });

    get().addActivityLog(asset.requestId, 'REJECTION_RESPONSE', action === 'accept' ? 'Initiator accepted asset rejection' : 'Initiator provided justification', assetId);

    // Auto-transition check if asset was accepted (removed from workflow)
    if (action === 'accept') {
      const req = get().requests.find(r => r.id === asset.requestId);
      if (req?.phase === 'TECH_REVIEW') {
        const allResolved = !get().assets.some(a => a.requestId === asset.requestId && (a.review_status === 'PENDING' || a.review_status === 'REJECTED'));
        if (allResolved) get().completeTechReview(asset.requestId);
      }
    }

    return { success: true };
  },

  completeTechReview: (requestId) => {
    const assets = get().assets.filter(a => a.requestId === requestId);
    
    if (assets.some(a => a.review_status === 'PENDING' || a.review_status === 'REJECTED')) {
      return { success: false, error: "All assets must be individually resolved (Approved or Removed) before proceeding." };
    }

    const approvedCount = assets.filter(a => a.review_status === 'APPROVED').length;
    if (approvedCount === 0) {
      set(state => ({
        requests: state.requests.map(r => r.id === requestId ? { ...r, status: 'CANCELLED', phase: 'CANCELLED' } : r)
      }));
      get().addActivityLog(requestId, 'AUTO_CANCEL', 'Request auto-cancelled as 0 assets were approved for scrap.', requestId);
      return { success: true, warning: 'Zero assets approved. Request automatically cancelled.' };
    }

    set(state => ({
      requests: state.requests.map(r => r.id === requestId ? { ...r, phase: 'QUOTATION' } : r)
    }));
    get().addActivityLog(requestId, 'COMPLETE_TECH_REVIEW', 'Technical Review completed', requestId);
    return { success: true };
  },

  submitQuotation: (requestId, quotation) => {
    const existingQuotes = get().quotations.filter(q => q.requestId === requestId);
    if (existingQuotes.some(q => q.vendorName.toLowerCase() === quotation.vendorName.toLowerCase())) {
      return { success: false, error: "A quotation from this vendor already exists." };
    }
    if (quotation.amount <= 0) {
      return { success: false, error: "Quotation amount must be greater than zero." };
    }

    const newQuote: Quotation = { ...quotation, id: `Q-${Date.now()}`, requestId };
    set((state) => ({ quotations: [...state.quotations, newQuote] }));
    get().addActivityLog(requestId, 'SUBMIT_QUOTE', `Vendor quote submitted: ${quotation.vendorName}`, newQuote.id);
    return { success: true };
  },

  selectVendor: (requestId, quotationId) => {
    const quotes = get().quotations.filter(q => q.requestId === requestId);
    if (quotes.length < 1) {
      return { success: false, error: "At least 1 quotation is required before selecting a vendor." };
    }
    
    set((state) => ({
      quotations: state.quotations.map(q => q.requestId === requestId ? { ...q, selected: q.id === quotationId } : q),
      requests: state.requests.map(r => r.id === requestId ? { ...r, phase: 'VENDOR_SELECTED' } : r)
    }));
    get().addActivityLog(requestId, 'SELECT_VENDOR', `Admin selected vendor quote`, quotationId);
    return { success: true };
  },

  splitPayment: (requestId, valA, valB) => {
    set((state) => ({
      requests: state.requests.map(r => r.id === requestId ? { ...r, subsidiaryAAmount: valA, subsidiaryBAmount: valB, totalScrapValue: valA + valB, phase: 'PAYMENT_PENDING' } : r)
    }));
    get().addActivityLog(requestId, 'SPLIT_PAYMENT', `FA Team generated payment splits`, requestId);
    return { success: true };
  },

  uploadPaymentProof: (requestId, subsidiary, reference, date, fileName) => {
    if (!reference || !date || !fileName) {
      return { success: false, error: "Payment reference, date, and document are required." };
    }

    const detailKey = subsidiary === 'A' ? 'paymentDetailsA' : 'paymentDetailsB';
    const newDetails: PaymentDetails = { payment_receipt_file: fileName, payment_reference: reference, payment_date: date };

    set((state) => ({
      requests: state.requests.map(r => {
        if (r.id !== requestId) return r;
        const updated = { ...r, [detailKey]: newDetails };
        // Check if both subsidiaries now have proofs
        const bothUploaded = updated.paymentDetailsA?.payment_receipt_file && updated.paymentDetailsB?.payment_receipt_file;
        return { ...updated, phase: bothUploaded ? 'PAYMENT_VERIFICATION' as Phase : r.phase, status: bothUploaded ? 'ACTIVE' as const : r.status };
      })
    }));
    get().addActivityLog(requestId, 'UPLOAD_PAYMENT', `Payment proof uploaded for Subsidiary ${subsidiary}`, requestId);
    return { success: true };
  },

  verifyPayment: (requestId, subsidiary, action) => {
    if (action === 'reject') {
      const detailKey = subsidiary === 'A' ? 'paymentDetailsA' : 'paymentDetailsB';
      set(state => ({
        requests: state.requests.map(r => r.id === requestId ? { ...r, phase: 'PAYMENT_PENDING' as Phase, status: 'ACTION_REQUIRED' as const, [detailKey]: undefined } : r)
      }));
      get().addActivityLog(requestId, 'REJECT_PAYMENT', `FA Team rejected payment proof for Subsidiary ${subsidiary}`, requestId);
      return { success: true, warning: `Payment for Subsidiary ${subsidiary} rejected. Initiator must re-upload.` };
    }

    // For approval, we don't change the proof — we just check if both subsidiaries are verified
    // We'll use a simple approach: mark via a verified flag
    const detailKey = subsidiary === 'A' ? 'paymentDetailsA' : 'paymentDetailsB';
    set(state => ({
      requests: state.requests.map(r => {
        if (r.id !== requestId) return r;
        const updated = { ...r, [detailKey]: { ...r[detailKey], verified: true } };
        const aVerified = (updated.paymentDetailsA as any)?.verified;
        const bVerified = (updated.paymentDetailsB as any)?.verified;
        if (aVerified && bVerified) {
          return { ...updated, phase: 'COMPLETED' as Phase, status: 'COMPLETED' as const };
        }
        return updated;
      })
    }));
    get().addActivityLog(requestId, 'VERIFY_PAYMENT', `FA Team verified payment for Subsidiary ${subsidiary}`, requestId);
    return { success: true };
  },

  cancelRequest: (requestId) => {
    set(state => ({
      requests: state.requests.map(r => r.id === requestId ? { ...r, phase: 'CANCELLED', status: 'CANCELLED' } : r)
    }));
    get().addActivityLog(requestId, 'CANCEL_REQUEST', `Request cancelled manually`, requestId);
    return { success: true };
  },

  addRemark: (assetId, remarkText) => {
    if (!remarkText.trim()) return { success: false, error: "Remark cannot be empty." };
    const asset = get().assets.find(a => a.id === assetId);
    if (!asset) return { success: false, error: "Asset not found." };

    const newRemark: Remark = {
      id: `RMK-${Date.now()}`,
      authorName: get().currentUser?.name || 'System',
      authorRole: get().currentUser?.role || 'Initiator',
      message: remarkText,
      timestamp: new Date().toISOString()
    };

    set((state) => ({
      assets: state.assets.map(a => a.id === assetId ? { ...a, remarks_thread: [...a.remarks_thread, newRemark] } : a)
    }));
    get().addActivityLog(asset.requestId, 'ADD_REMARK', `Remark added to asset`, assetId);
    return { success: true };
  },

  updateAssetOfficialDetails: (assetId, acquisitionValue, assignmentDate) => {
    const asset = get().assets.find(a => a.id === assetId);
    if (!asset) return { success: false, error: "Asset not found." };
    if (acquisitionValue < 0) return { success: false, error: "Acquisition value cannot be negative." };

    set(state => ({
      assets: state.assets.map(a => a.id === assetId ? { ...a, acquisitionValue, assignmentDate } : a)
    }));
    get().addActivityLog(asset.requestId, 'UPDATE_OFFICIAL_DETAILS', `FA Team updated official details for asset`, assetId);
    return { success: true };
  },

  requestEndConversation: (assetId) => {
    const asset = get().assets.find(a => a.id === assetId);
    if (!asset) return { success: false, error: "Asset not found." };
    if (asset.disputeStatus !== 'ACTIVE') return { success: false, error: "No active dispute to end." };
    const role = get().currentUser?.role || 'Unknown';

    set(state => ({
      assets: state.assets.map(a => a.id === assetId ? { ...a, disputeStatus: 'END_REQUESTED' as const, endRequestedBy: role, endRequestedAt: Date.now() } : a)
    }));
    get().addActivityLog(asset.requestId, 'REQUEST_END_CONVO', `${role} requested to end dispute conversation`, assetId);
    return { success: true };
  },

  cancelEndConversation: (assetId) => {
    const asset = get().assets.find(a => a.id === assetId);
    if (!asset) return { success: false, error: "Asset not found." };
    if (asset.disputeStatus !== 'END_REQUESTED') return { success: false, error: "No pending end request to cancel." };
    const role = get().currentUser?.role || 'Unknown';
    if (asset.endRequestedBy !== role) return { success: false, error: "Only the person who requested the end can cancel it." };

    set(state => ({
      assets: state.assets.map(a => a.id === assetId ? { ...a, disputeStatus: 'ACTIVE' as const, endRequestedBy: undefined, endRequestedAt: undefined } : a)
    }));
    get().addActivityLog(asset.requestId, 'CANCEL_END_CONVO', `${role} cancelled the end-conversation request`, assetId);
    return { success: true };
  },

  confirmEndConversation: (assetId) => {
    const asset = get().assets.find(a => a.id === assetId);
    if (!asset) return { success: false, error: "Asset not found." };
    if (asset.disputeStatus !== 'END_REQUESTED') return { success: false, error: "No pending end request to confirm." };
    const role = get().currentUser?.role || 'Unknown';
    if (asset.endRequestedBy === role) return { success: false, error: "The other party must confirm the end." };

    set(state => ({
      assets: state.assets.map(a => a.id === assetId ? { ...a, disputeStatus: 'RESOLVED' as const, endRequestedBy: undefined, endRequestedAt: undefined } : a)
    }));
      get().addActivityLog(asset.requestId, 'CONFIRM_END_CONVO', `${role} confirmed end of dispute — conversation closed`, assetId);
      return { success: true };
    }
  }),
  {
    name: 'scrap-asset-storage',
    storage: createJSONStorage(() => localStorage),
    // Only persist the core data, not UI state like current user if needed, 
    // but for this prototype we'll persist everything.
  }
)); 
