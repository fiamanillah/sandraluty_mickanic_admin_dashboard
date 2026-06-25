export type JobStatus =
    | 'DRAFT'
    | 'PUBLISHED'
    | 'IN_PROGRESS'
    | 'COMPLETED'
    | 'CANCELLED'
    | 'DISPUTED';

export interface JobConsumer {
    id: string;
    first_name: string;
    last_name: string;
    profile_url: string | null;
}

export interface JobService {
    name: string;
}

export interface Job {
    id: string;
    consumer_id: string;
    contractor_id: string | null;
    service_id: string;
    title: string;
    description: string;
    location_id: string;
    status: JobStatus;
    vehicle_type: string;
    tags: string[];
    cover_image_url: string[];
    posted_at: string;
    updated_at: string;
    consumer: JobConsumer;
    service: JobService;
}

export interface JobsMeta {
    total: number;
    page: number;
    limit: number;
    totalPage: number;
}

export interface JobsResponse {
    statusCode: number;
    success: boolean;
    message: string;
    data: Job[];
    meta: JobsMeta;
}

export type SortOrder = 'asc' | 'desc';

export interface JobsQuery {
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: SortOrder;
    status?: JobStatus | '';
}