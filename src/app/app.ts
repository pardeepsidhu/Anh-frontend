import { Component, effect, signal, WritableSignal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from './header/header';
import { SideBar } from "./side-bar/side-bar";
import { Contentuploaded } from "./contentuploaded/contentuploaded";
import { AuthModalComponent } from "./auth/auth";
import { ApiService } from './utils/fetch.api';

export interface ProfileType {
  name: string,
  email: string,
  profileUrl?: string,
  id:string
}

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, SideBar, AuthModalComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  prfoile:WritableSignal<ProfileType> = signal ({
    name: "user",
    email: "user@email.com",
    profileImage: "profile.jpeg",
    id:"1"
  })

  isAuthenticated:WritableSignal<boolean>=signal(true);


  constructor(private apiService:ApiService){}

  async getUser(){
    try {
      const profile:ProfileType = await this.apiService.request('auth/me',"GET")
      console.log(profile)
      this.prfoile.set(profile)
      this.isAuthenticated.set(true)
    } catch (error) {
      localStorage.clear()
      this.isAuthenticated.set(false)
      console.log(error)
    }
  }

  ngOnInit(){
   this.getUser()
  }
}
