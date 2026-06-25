export type VerificationStatus =
    | 'PENDING'
    | 'IN_PROGRESS'
    | 'APPROVED'
    | 'REJECTED';

export interface VerificationUser {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    profile_url: string | null;
}

export interface VerificationRequest {
    status: string;
    plan_id: string;
    verification_status: VerificationStatus;
    verification_documents: string[];
    verification_requested_at: string;
    user: VerificationUser;
}

export interface VerificationMeta {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}
export interface VerifyContractorResult {
    user_id: string;
    plan_id: string;
    verification_status: VerificationStatus;
    verification_rejected_at: string | null;
    verification_approved_at: string | null;
    verification_rejection_reason: string | null;
    verified_badge: boolean;
}
export interface VerificationResponse {
    statusCode: number;
    success: boolean;
    message: string;
    data: VerificationRequest[];
    meta: VerificationMeta;

}

export interface VerificationQuery {
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    verification_status?: VerificationStatus | 'ALL';
}

export interface VerifyContractorBody {
    verification_status: 'APPROVED' | 'REJECTED';
    verification_rejection_reason?: string;
}