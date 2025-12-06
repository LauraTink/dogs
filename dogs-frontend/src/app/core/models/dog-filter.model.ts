export interface DogFilter {
  name?: string;
  breed?: string;
  supplier?: string;
}

// Not being used? 
export interface DogQueryParams {
  page?: number;
  size?: number;
  includeDeleted?: boolean;
  filter?: string;
}