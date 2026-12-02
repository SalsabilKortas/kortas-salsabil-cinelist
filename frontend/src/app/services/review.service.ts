import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '../config';
import { Review, ReviewInput } from '../models/review.model';

@Injectable({ providedIn: 'root' })
export class ReviewService {
  private http = inject(HttpClient);
  private url = `${API_URL}/reviews`;

  getByMedia(mediaId: number): Observable<Review[]> {
    return this.http.get<Review[]>(`${API_URL}/media/${mediaId}/reviews`);
  }

  create(input: ReviewInput): Observable<Review> {
    return this.http.post<Review>(this.url, input);
  }

  update(id: number, input: ReviewInput): Observable<Review> {
    return this.http.put<Review>(`${this.url}/${id}`, input);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}