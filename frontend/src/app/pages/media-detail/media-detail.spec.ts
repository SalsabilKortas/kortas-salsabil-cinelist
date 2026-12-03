import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MediaDetail } from './media-detail';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

describe('MediaDetail', () => {
  let component: MediaDetail;
  let fixture: ComponentFixture<MediaDetail>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
      imports: [MediaDetail],
    }).compileComponents();

    fixture = TestBed.createComponent(MediaDetail);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
