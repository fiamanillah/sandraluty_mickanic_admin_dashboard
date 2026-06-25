export interface ReviewService {
  name: string;
  slug: string;
  icon_url: string | null;
}

export interface Review {
  id: string;
  rating: number;
  comment: string;
  service_id: string;
  reviewer_name: string;
  reviewer_profile_url: string | null;
  created_at: string;
  service: ReviewService;
}

export interface ReviewsResponse {
  statusCode: number;
  success: boolean;
  message: string;
  data: Review[];
}