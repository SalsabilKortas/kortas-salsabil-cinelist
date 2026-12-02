import { Component, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MediaService } from './services/media.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  protected mediaService = inject(MediaService);

  ngOnInit(): void {
    this.mediaService.loadAll();
  }
}