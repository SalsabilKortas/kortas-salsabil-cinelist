import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MediaCard } from './media-card';
import { Media } from '../../models/media.model';

describe('MediaCard', () => {
  let fixture: ComponentFixture<MediaCard>;

  const media: Media = {
    id: 5, title: 'Inception', type: 'movie', genre: 'Sci-Fi',
    year: 2010, synopsis: null, status: 'watched',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MediaCard],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(MediaCard);
    fixture.componentRef.setInput('media', media);
    fixture.componentRef.setInput('canDelete', true);
    fixture.detectChanges();
  });

  it('should display the title received through @Input', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('h3')?.textContent).toContain('Inception');
  });

  it('should emit the id through @Output when clicking delete', () => {
    let emittedId: number | undefined;
    fixture.componentInstance.remove.subscribe((id) => (emittedId = id));

    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    button.click();

    expect(emittedId).toBe(5);
  });
  it('should hide the delete button when canDelete is false', () => {
    fixture.componentRef.setInput('canDelete', false);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('button')).toBeNull();
  });
});