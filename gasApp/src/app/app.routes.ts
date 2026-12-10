import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'home',
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
  {
    path: 'login',
    loadComponent: () => import('./login/login.page').then( m => m.LoginPage)
  },
  {
    path: 'register',
    loadComponent: () => import('./register/register.page').then( m => m.RegisterPage)
  },
  {
    path: 'add-post',
    loadComponent: () => import('./add-post/add-post.page').then( m => m.AddPostPage)
  },
  {
    path: 'edit-post/:id',
    loadComponent: () => import('./edit-post/edit-post.page').then( m => m.EditPostPage)
  },
];
