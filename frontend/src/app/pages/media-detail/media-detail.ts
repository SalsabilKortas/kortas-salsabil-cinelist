import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe, DecimalPipe } from '@angular/common';
import { MediaService } from '../../services/media.service';
import { ReviewService } from '../../services/review.service';
import { AuthService } from '../../services/auth.service';
import { Media, MediaStatus } from '../../models/media.model';
import { Review } from '../../models/review.model';
import { RatingPipe } from '../../pipes/rating.pipe';
import { ReviewForm } from '../../components/review-form/review-form';

@Component({
  selector: 'app-media-detail',
  imports: [RouterLink, DatePipe, DecimalPipe, RatingPipe, ReviewForm],
  templateUrl: './media-detail.html',
  styleUrl: './media-detail.css',
})
export class MediaDetail implements OnInit {
  private route = inject(ActivatedRoute);
  private mediaService = inject(MediaService);
  private reviewService = inject(ReviewService);
  protected auth = inject(AuthService);

  protected media = signal<Media | null>(null);
  protected reviews = signal<Review[]>([]);
  protected error = signal<string | null>(null);

  protected average = computed(() => {
    const list = this.reviews();
    if (list.length === 0) return null;
    return list.reduce((sum, r) => sum + r.rating, 0) / list.length;
  });

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    this.mediaService.getById(id).subscribe({
      next: (m) => this.media.set(m),
      error: () => this.error.set('Title not found'),
    });

    this.reviewService.getByMedia(id).subscribe({
      next: (list) => this.reviews.set(list),
    });
  }

  onDeleteReview(id: number): void {
    if (!confirm('Delete this review?')) return;
    this.reviewService.delete(id).subscribe({
      next: () => this.reviews.update((list) => list.filter((r) => r.id !== id)),
    });
  }

  onReviewAdded(review: Review): void {
    this.reviews.update((list) => [...list, review]);
  }

  onStatusChange(value: string): void {
    const m = this.media();
    if (!m) return;

    const status = value ? (value as MediaStatus) : null;
    const request$ = status
      ? this.mediaService.setStatus(m.id, status)
      : this.mediaService.clearStatus(m.id);

    request$.subscribe({
      next: () => this.media.set({ ...m, status }),
    });
  }
}