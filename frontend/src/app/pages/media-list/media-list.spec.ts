import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MediaList } from './media-list';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

describe('MediaList', () => {
  let component: MediaList;
  let fixture: ComponentFixture<MediaList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
      imports: [MediaList],
    }).compileComponents();

    fixture = TestBed.createComponent(MediaList);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
