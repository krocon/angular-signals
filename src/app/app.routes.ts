import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/home.page').then(m => m.HomePage), title: 'Angular Signals – Live-Labor & Referenz' },
  { path: 'katalog', loadComponent: () => import('./pages/catalog.page').then(m => m.CatalogPage), title: 'Katalog · Angular Signals' },
  { path: 'signal/:id', loadComponent: () => import('./pages/detail.page').then(m => m.DetailPage) },
  { path: 'getting-started', loadComponent: () => import('./pages/getting-started.page').then(m => m.GettingStartedPage), title: 'Getting Started · Angular Signals' },
  { path: 'api', loadComponent: () => import('./pages/api.page').then(m => m.ApiPage), title: 'API-Referenz · Angular Signals' },
  { path: '**', loadComponent: () => import('./pages/not-found.page').then(m => m.NotFoundPage), title: 'Nicht gefunden · Angular Signals' },
];
