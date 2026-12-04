import { Component, OnInit, inject } from '@angular/core';
import { MediaService } from '../../services/media.service';
import { MediaCard } from '../../components/media-card/media-card';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-media-list',
  imports: [MediaCard, RouterLink],
  templateUrl: './media-list.html',
  styleUrl: './media-list.css',
})
export class MediaList implements OnInit {
  protected mediaService = inject(MediaService);
  protected auth = inject(AuthService);

  ngOnInit(): void {
    this.mediaService.loadAll();
  }

  onRemove(id: number): void {
    if (!confirm('Delete this title and all its reviews?')) return;
    this.mediaService.delete(id).subscribe({
      error: () => this.mediaService.error.set('Could not delete this title'),
    });
  }
}