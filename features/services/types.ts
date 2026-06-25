export interface Service {
  id: string;
  name: string;
  slug: string;
  icon_url: string | null;
  description: string | null;
  service_fee: string;
  is_active: boolean;
  created_at: string;
}

export interface ServicesResponse {
  statusCode: number;
  success: boolean;
  message: string;
  data: Service[];
}

export interface CreateServiceInput {
  name: string;
  service_fee: number;
  icon_url?: string;
  description?: string;
}

export interface UpdateServiceInput {
  name?: string;
  service_fee?: number;
  icon_url?: string;
  description?: string;
  is_active?: boolean;
}