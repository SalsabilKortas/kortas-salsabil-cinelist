import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Media } from '../../models/media.model';
import { MediaStatusPipe } from '../../pipes/media-status.pipe';

@Component({
  selector: 'app-media-card',
  imports: [RouterLink, MediaStatusPipe],
  templateUrl: './media-card.html',
  styleUrl: './media-card.css',
})
export class MediaCard {
  @Input({ required: true }) media!: Media;
  @Input() canDelete = false;
  @Output() remove = new EventEmitter<number>();

  onRemove(): void {
    this.remove.emit(this.media.id);
  }
}