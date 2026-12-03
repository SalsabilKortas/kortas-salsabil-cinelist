import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MediaForm } from './media-form';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

describe('MediaForm', () => {
  let component: MediaForm;
  let fixture: ComponentFixture<MediaForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
      imports: [MediaForm],
    }).compileComponents();

    fixture = TestBed.createComponent(MediaForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
