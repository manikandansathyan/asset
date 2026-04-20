# Scrap Asset Management Prototype: Team Guide

This document provides a comprehensive overview of the Scrap Asset Management system, its workflows, and the technical implementation details.

---

## 1. Project Overview
The **Scrap Asset Management System** is designed to streamline the lifecycle of disposing of company assets (IT and Non-IT). It handles the full process from an employee initiating a request to final financial verification and disposal.

## 2. User Roles & Permissions
| Role | Responsibility |
| :--- | :--- |
| **Initiator** | Creates scrap requests, adds assets, submits quotations, and uploads payment proofs. |
| **FA Team** | Reviews requests, categorizes assets (IT/Non-IT), adds financial details (Acquisition Value/Assignment Date), generates dual payment splits, and verifies final payments. |
| **IT Team** | Performs technical review for IT assets. Can Approve or Reject items. |
| **Non-IT Team** | Performs technical review for Non-IT assets (Furniture, etc.). Can Approve or Reject items. |
| **Admin** | Oversees the entire workflow and makes the **final vendor selection** from submitted quotes. |

---

## 3. The 8-Phase Workflow
Every request follows a strict linear progression:

1.  **INITIATED**: The Initiator builds the list of assets. EDITABLE by Initiator.
2.  **FA_REVIEW**: FA Team categorizes assets and adds mandatory financial details (Acquisition Value/Assignment Date).
3.  **TECH_REVIEW**: Assets are split between IT and Non-IT teams for technical sign-off.
4.  **QUOTATION**: Only approved assets move here. Initiator submits 3 quotes.
5.  **VENDOR_SELECTED**: Admin selects the winning vendor from the list.
6.  **PAYMENT_PENDING**: FA Team generates the split for Subsidiary A and B.
7.  **PAYMENT_VERIFICATION**: Initiator uploads receipts for both subsidiaries. FA Team reviews them.
8.  **COMPLETED**: All approvals, payments, and verifications are done.
9.  **CANCELLED**: Request was terminated (either manually or automatically).

---

## 4. Key Innovation: The Asset-Level Dispute System
Located within individual asset pages (`/assets/[id]`), this system allows for a "Negotiated Review":
- **Dispute Loop**: If a Tech Team rejects an item, a chat box appears.
- **Back-and-Forth**: Initiators and Tech Teams can chat specifically about that asset.
- **Mutual End**: The conversation must be formally "Ended" by mutual agreement before a final decision (Approved or Removed) can be locked in.

## 5. Dual Payment System
To handle complex corporate structures, each request tracks two separate payment flows:
- **Subsidiary A & B**: Different amounts, different receipts, and independent verification logs.
- The request only moves to **COMPLETED** once both receipts are FA-verified.

---

## 6. Technical & Testing Infrastructure

### Real-Time Cross-Tab Sync
The prototype includes a **WebSocket Sync Server** (`sync-server.js`).
- If you open the same URL in a **Normal Tab** (as Initiator) and an **Incognito Tab** (as Admin), any action in one tab (like sending a chat message or clicking 'Select Vendor') will update the other tab **instantly** without a refresh.

### LocalStorage Persistence
All data is saved to your browser's local storage. Your progress is kept even if you refresh the page or restart your browser.
- **Resetting**: Use the **"Reset Demo Data"** button in the User Profile dropdown (top-right) to clear all changes and restart the simulation.

### Running the Prototype
1.  **Start the App**: `npm run dev` (Port 3000)
2.  **Start the Sync Server**: `node sync-server.js` (Port 3099)
3.  **Public Sharing**: Use a tunnel (like localtunnel or Cloudflare) to share port 3000 and 3099 for team review.

---

*Compiled for the Project Team — 2026*
