import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { MediaService } from './media.service';
import { Media } from '../models/media.model';
import { API_URL } from '../config';

describe('MediaService', () => {
  let service: MediaService;
  let httpMock: HttpTestingController;

  const inception: Media = {
    id: 1, title: 'Inception', type: 'movie', genre: 'Sci-Fi',
    year: 2010, synopsis: null, status: 'watched',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(MediaService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('loadAll should fill the media signal', () => {
    service.loadAll();
    expect(service.loading()).toBe(true);

    const req = httpMock.expectOne(`${API_URL}/media`);
    expect(req.request.method).toBe('GET');
    req.flush([inception]);

    expect(service.media()).toEqual([inception]);
    expect(service.count()).toBe(1);
    expect(service.loading()).toBe(false);
  });

  it('loadAll should set an error message on failure', () => {
    service.loadAll();
    httpMock
      .expectOne(`${API_URL}/media`)
      .flush('Error', { status: 500, statusText: 'Server Error' });

    expect(service.error()).toBe('Impossible de charger les médias');
    expect(service.media()).toEqual([]);
  });

  it('delete should remove the media from the list', () => {
    service.loadAll();
    httpMock.expectOne(`${API_URL}/media`).flush([inception]);

    service.delete(1).subscribe();
    const req = httpMock.expectOne(`${API_URL}/media/1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);

    expect(service.media()).toEqual([]);
  });
});