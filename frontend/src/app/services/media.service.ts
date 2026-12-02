import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { API_URL } from '../config';
import { Media, MediaInput } from '../models/media.model';

@Injectable({ providedIn: 'root' })
export class MediaService {
  private http = inject(HttpClient);
  private url = `${API_URL}/media`;

  // État de l'application
  private readonly _media = signal<Media[]>([]);
  readonly media = this._media.asReadonly();
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly count = computed(() => this._media().length);

  loadAll(): void {
    this.loading.set(true);
    this.error.set(null);
    this.http.get<Media[]>(this.url).subscribe({
      next: (list) => {
        this._media.set(list);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Impossible de charger les médias');
        this.loading.set(false);
      },
    });
  }

  getById(id: number): Observable<Media> {
    return this.http.get<Media>(`${this.url}/${id}`);
  }

  create(input: MediaInput): Observable<Media> {
    return this.http.post<Media>(this.url, input).pipe(
      tap((created) => this._media.update((list) => [...list, created]))
    );
  }

  update(id: number, input: MediaInput): Observable<Media> {
    return this.http.put<Media>(`${this.url}/${id}`, input).pipe(
      tap((updated) =>
        this._media.update((list) => list.map((m) => (m.id === id ? updated : m)))
      )
    );
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`).pipe(
      tap(() => this._media.update((list) => list.filter((m) => m.id !== id)))
    );
  }
}