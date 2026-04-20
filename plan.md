# Asset Scrap & Quotation Workflow: Business Documentation

## 1. Overview
The Asset Scrap and Quotation Workflow is a structured business process designed to manage the disposal of company assets. It ensures that items are properly vetted by technical teams before disposal, that the company receives competitive vendor bids for the scrap, and that the resulting funds are accurately split and deposited into the correct subsidiary accounts.

## 2. Roles and Responsibilities
* **Initiator (Branch/Basic User):** The employee or branch requesting to scrap assets. Responsible for identifying the assets, justifying the request, sourcing vendor quotations, and depositing the final scrap funds.
* **FA (Finance & Administration) Team:** Responsible for initially segregating the requested assets, officially assigning asset values/dates, splitting the final payment between subsidiaries, and verifying the final financial deposit.
* **Technical Teams (IT & Non-IT):** Responsible for evaluating individual assets within their domain to ensure they meet company policies for scrapping (e.g., age, condition).
* **Admin Team:** Responsible for reviewing the submitted vendor quotations and selecting the most appropriate winning bid.

## 3. Step-by-Step Business Process

### Phase 1: Initiation & Segregation
1. **Scrap Request Creation:** An Initiator creates a new "Scrap Request." They add a list of individual assets they wish to dispose of (including basic details and current locations).
2. **Asset Segregation:** The request is routed to the FA Team. The FA Team reviews the list and categorizes each individual asset into one of two buckets: "IT Asset" or "Non-IT Asset". The FA Team also ensures official details (like acquisition value and assignment date) are attached to the assets.

### Phase 2: Technical Review & Dispute Resolution
1. **Departmental Review:** IT assets are sent to the IT Team's queue; Non-IT assets are sent to the Non-IT Team's queue.
2. **Asset Evaluation:** The technical teams evaluate each item. They can either Approve the asset for scrapping or Reject it.
3. **The Dispute Loop (Remarks):** 
   * If a technical team rejects an asset, they must leave a mandatory remark explaining why (e.g., "Asset has not passed its 5-year scrap date").
   * The Initiator is notified of the rejection. If the Initiator disagrees (e.g., "The asset suffered severe water damage and cannot be repaired"), they can reply to the remark, providing justification or evidence.
   * This back-and-forth communication happens at the individual asset level until a final decision is reached (either the asset is approved for scrap, or it is formally removed from the request).
4. **Phase Completion:** The parent Scrap Request can only move to the next phase once every single asset within it has been definitively approved or removed.

### Phase 3: Quotation Submission & Selection
1. **Call for Quotes:** Once the finalized list of approved assets is locked, the workflow routes back to the Initiator.
2. **Submitting Quotations:** The Initiator is tasked with finding scrap vendors. They must submit multiple quotations (bids) for the entire batch of approved assets under that specific Request ID.
3. **Quote Selection:** The Admin Team reviews the submitted quotations (evaluating vendor remarks, values, etc.) and selects the winning bid by marking it as the "Selected Flag."

### Phase 4: Payment Splitting & Finalization
1. **Fund Collection:** The Initiator proceeds with the physical scrapping process and collects the scrap funds from the winning vendor.
2. **Financial Assignment:** The FA Team reviews the winning quote amount and calculates how that total payment must be split between the company's two subsidiaries.
3. **Payment Generation:** Two separate payment requests are generated for the Initiator—one for each subsidiary's required deposit.
4. **Deposit & Verification:** The Initiator makes the payments to the respective accounts and updates the payment status in the system. The FA Team verifies that the funds have cleared and formally closes the Scrap Request workflow.

## 4. Core Business Rules & Access Controls
* **Dual-Level Tracking:** The workflow tracks statuses at two levels: The Macro level (the overall Request ID, which determines the current Phase) and the Micro level (the individual Asset ID, which tracks departmental approvals).
* **Quotation Mapping:** Quotations are submitted for the entire finalized Request, not for individual assets. If an asset is removed during Phase 2, vendors are bidding on the remaining approved items.
* **Active Status Verification:** Before any employee can view a request, approve an asset, or submit a quote, the system must verify their current employment status. Terminated or inactive employees automatically lose access to all workflow modules.
* **Strict Access Groups:** Employees can only see what pertains to their assigned role group. For example, the IT Team cannot see the final vendor quotations, and the Admin Team does not need to see the initial segregation process.