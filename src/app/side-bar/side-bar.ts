import { Component, signal, WritableSignal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { sideBarItems, SideBarItemType } from './utils/side-bar-items';
import { Router, RouterLink } from '@angular/router';
import { NgClass } from '@angular/common';


@Component({
  selector: 'app-sidebar',
  imports: [MatIconModule, RouterLink,NgClass],
  templateUrl: './side-bar.html',
  styleUrl: './side-bar.css',
})
export class SideBar {
  items:SideBarItemType[]=sideBarItems
  activeTab:WritableSignal<string | null>=signal(null);

  constructor(private router:Router){}


  togleComponet(name:string){
    let item =this.items.find((i)=>i.name===name)
    if(item) item.active=!item.active
  }
  changeActiveTab(tab:string){
    console.log(this.activeTab())
    this.activeTab.set(tab)
  }

 ngOnInit() {

  const path = window.location.pathname;
  const firstSegment = path.split('/')[1]; 

  for (let item of this.items) {
    item.active = false;
  }
  for (let item of this.items) {
    for (let tab of item.links) {

      if (tab.name.toLowerCase() === firstSegment.toLowerCase()) {
        item.active = true;
        this.activeTab.set(tab.name);
        console.log('Activated tab:', tab.name);
        return; 
      }

      if (tab.name && firstSegment === tab.name) {
        item.active = true;
        this.activeTab.set(tab.name);
        console.log('Activated tab by path:', tab.name);
        return;
      }
    }
  }
}

}
