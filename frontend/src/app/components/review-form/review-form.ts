import { Component, EventEmitter, Input, Output, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ReviewService } from '../../services/review.service';
import { Review } from '../../models/review.model';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-review-form',
  imports: [ReactiveFormsModule],
  templateUrl: './review-form.html',
  styleUrl: './review-form.css',
})
export class ReviewForm {
  private fb = inject(NonNullableFormBuilder);
  private reviewService = inject(ReviewService);
  private auth = inject(AuthService);

  @Input({ required: true }) mediaId!: number;
  @Output() added = new EventEmitter<Review>();

  protected submitting = signal(false);
  protected serverError = signal<string | null>(null);

  protected form = this.fb.group({
    author: [this.auth.user()?.username ?? '', [Validators.required, Validators.maxLength(100)]],
    rating: this.fb.control<number | null>(null, [
      Validators.required,
      Validators.min(1),
      Validators.max(10),
      Validators.pattern('^[0-9]+$'),
    ]),
    comment: [''],
  });

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.getRawValue();
    this.submitting.set(true);
    this.serverError.set(null);

    this.reviewService
      .create({
        mediaId: this.mediaId,
        author: v.author.trim(),
        rating: Number(v.rating),
        comment: v.comment.trim() || null,
      })
      .subscribe({
        next: (review) => {
          this.added.emit(review);
          this.form.reset();
          this.submitting.set(false);
        },
        error: () => {
          this.serverError.set("Could not post your review");
          this.submitting.set(false);
        },
      });
  }
}