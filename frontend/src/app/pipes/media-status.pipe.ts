import { Pipe, PipeTransform } from '@angular/core';
import { MediaStatus } from '../models/media.model';

const LABELS: Record<MediaStatus, string> = {
  to_watch: 'To watch',
  watching: 'Watching',
  watched: 'Watched',
};

@Pipe({ name: 'mediaStatus' })
export class MediaStatusPipe implements PipeTransform {
  transform(value: MediaStatus): string {
    return LABELS[value] ?? value;
  }
}