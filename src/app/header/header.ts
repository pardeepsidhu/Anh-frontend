import { Component, Input, signal, WritableSignal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { ProfileType } from '../app';
import { NgIf } from '@angular/common';

@Component({
  selector: 'app-header',
  imports: [MatIconModule, NgIf],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {
  @Input() profile!: WritableSignal<ProfileType>;
  @Input() isAuthenticated: WritableSignal<boolean> = signal(false);

  showConfirm = signal(false); 

  openConfirm() {
    this.showConfirm.set(true);
  }

  cancelLogout() {
    this.showConfirm.set(false);
  }

  confirmLogout() {
    localStorage.clear();
    this.isAuthenticated.set(false);
    this.profile.set({
      name: 'user',
      email: 'user@email.com',
      profileUrl: 'profile.jpeg',
      id: '1',
    } as ProfileType);
    this.showConfirm.set(false);
    localStorage.clear()
  }
}
