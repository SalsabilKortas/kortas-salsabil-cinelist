import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Media } from '../../models/media.model';

@Component({
  selector: 'app-media-card',
  imports: [RouterLink],
  templateUrl: './media-card.html',
  styleUrl: './media-card.css',
})
export class MediaCard {
  @Input({ required: true }) media!: Media;
  @Output() remove = new EventEmitter<number>();

  onRemove(): void {
    this.remove.emit(this.media.id);
  }
}