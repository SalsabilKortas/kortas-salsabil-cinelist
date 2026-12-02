import { Component, OnInit, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MediaService } from '../../services/media.service';
import { MediaInput, MediaStatus, MediaType } from '../../models/media.model';
import { validYear } from '../../validators/year.validator';

@Component({
  selector: 'app-media-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './media-form.html',
  styleUrl: './media-form.css',
})
export class MediaForm implements OnInit {
  private fb = inject(NonNullableFormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private mediaService = inject(MediaService);

  protected editId = signal<number | null>(null);
  protected submitting = signal(false);
  protected serverError = signal<string | null>(null);
  protected currentYear = new Date().getFullYear();

  protected form = this.fb.group({
    title: ['', [Validators.required, Validators.maxLength(200)]],
    type: this.fb.control<MediaType>('movie', Validators.required),
    genre: [''],
    year: this.fb.control<number | null>(null, validYear()),
    synopsis: [''],
    status: this.fb.control<MediaStatus>('to_watch', Validators.required),
  });

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (!idParam) return; // mode création

    const id = Number(idParam);
    this.editId.set(id);
    this.mediaService.getById(id).subscribe({
      next: (m) =>
        this.form.patchValue({
          title: m.title,
          type: m.type,
          genre: m.genre ?? '',
          year: m.year,
          synopsis: m.synopsis ?? '',
          status: m.status,
        }),
      error: () => this.serverError.set('Média introuvable'),
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.getRawValue();
    const input: MediaInput = {
      title: v.title.trim(),
      type: v.type,
      genre: v.genre.trim() || null,
      year: v.year ? Number(v.year) : null,
      synopsis: v.synopsis.trim() || null,
      status: v.status,
    };

    const id = this.editId();
    const request$ = id ? this.mediaService.update(id, input) : this.mediaService.create(input);

    this.submitting.set(true);
    this.serverError.set(null);
    request$.subscribe({
      next: (saved) => this.router.navigate(['/media', saved.id]),
      error: () => {
        this.serverError.set('Enregistrement impossible');
        this.submitting.set(false);
      },
    });
  }
}