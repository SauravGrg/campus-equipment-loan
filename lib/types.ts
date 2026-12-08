export type LoanStatus = "pending" | "approved" | "denied" | "picked_up" | "returned";

export interface LoanRequest {
    id: number;
    tracking_code: string;
    requester_name: string;
    requester_email: string;
    department: string;
    equipment_id: number;
    quantity: number;
    purpose: string;
    start_date: string;
    end_date: string;
    status: LoanStatus;
    decision_note: string | null;
    created_at: string;
    decided_at: string | null;
    picked_up_at: string | null;
    returned_at: string | null;
}

export interface Equipment {
    id: number;
    name: string;
    category: string;
    description: string | null;
    total_quantity: number;
    active: number;
}

export type LoanRequestInput = Pick<LoanRequest,
  "requester_name" | "requester_email" | "department" | "equipment_id" |
  "quantity" | "purpose" | "start_date" | "end_date">;

// 1 = API on, 0 = API off
export interface Settings {
  id: number;
  api_enabled: number;         
}