import { Routes } from '@angular/router';
import { Notfound } from './notfound/notfound';
import { Contentuploaded } from './contentuploaded/contentuploaded';

export const routes: Routes = [
    {
        path:"video",component:Contentuploaded
    },
    {
        path:"**",component:Notfound
    }
];
