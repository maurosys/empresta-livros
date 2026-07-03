import { Routes } from '@angular/router';
import { LayoutComponent } from './core/layout/layout.component';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/auth/components/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () => import('./features/books/components/book-list/book-list.component').then(m => m.BookListComponent)
      },
      {
        path: 'cadastrar',
        loadComponent: () => import('./features/books/components/book-form/book-form.component').then(m => m.BookFormComponent)
      },
      {
        path: 'emprestimos',
        loadComponent: () => import('./features/lending/components/lending-manager/lending-manager.component').then(m => m.LendingManagerComponent)
      }
    ]
  },
  { path: '**', redirectTo: '' }
];
