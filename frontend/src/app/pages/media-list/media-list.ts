import { Component, OnInit, inject } from '@angular/core';
import { MediaService } from '../../services/media.service';
import { MediaCard } from '../../components/media-card/media-card';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-media-list',
  imports: [MediaCard, RouterLink],
  templateUrl: './media-list.html',
  styleUrl: './media-list.css',
})
export class MediaList implements OnInit {
  protected mediaService = inject(MediaService);

  ngOnInit(): void {
    this.mediaService.loadAll();
  }

  onRemove(id: number): void {
    if (!confirm('Supprimer ce média et ses avis ?')) return;
    this.mediaService.delete(id).subscribe({
      error: () => this.mediaService.error.set('Suppression impossible'),
    });
  }
}