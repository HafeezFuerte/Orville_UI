import { Route } from '@angular/router'; 
import { ContentLayoutComponent } from './shared/layouts/content-layout/content-layout.component';
import { content } from './shared/routes/content.routes';

export const App_Route: Route[] = [
  { path: '', redirectTo: 'auth/login', pathMatch: 'full' },
  {
    path: 'auth/login',
    loadComponent: () =>
      import('../app/authentication/login/login.component').then((m) => m.LoginComponent),
  },{
    path: 'auth/forgot-password',
    loadComponent: () =>
      import('../app/authentication/forgot-password/forgot-password.component').then((m) => m.ForgotPasswordComponent),
  },{
    path: '',
    component: ContentLayoutComponent,
    loadChildren: () => import('./shared/routes/content.routes').then(m => m.content),
  },
      
]