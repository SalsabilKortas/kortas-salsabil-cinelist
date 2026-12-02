import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'rating' })
export class RatingPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    if (value === null || value === undefined) return 'Pas de note';
    const stars = Math.round(value / 2);
    return '★'.repeat(stars) + '☆'.repeat(5 - stars) + ` ${value}/10`;
  }
}