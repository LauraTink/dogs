import { Dog } from "./dog.model";

export interface DogsResponse {
  data: Dog[];
  page: number;
  size: number;
  total: number;
}