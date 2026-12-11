import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/guards/auth.guard';
import { PassengerLayoutComponent } from './layouts/passenger-layout/passenger-layout.component';
import { PublicLayoutComponent } from './layouts/public-layout/public-layout.component';

export const routes: Routes = [
  {
    path: '',
    component: PublicLayoutComponent,
    children: [
      {
        path: '',
        loadComponent: () => import('./pages/home/home.component').then((m) => m.HomeComponent),
        title: 'MetroLink — One Journey. Every Transit.',
      },
      {
        path: 'stations',
        loadComponent: () =>
          import('./pages/stations/stations.component').then((m) => m.StationsComponent),
        title: 'Stations Directory — MetroLink',
      },
      {
        path: 'fare-calculator',
        loadComponent: () =>
          import('./pages/fare/fare-calculator.component').then((m) => m.FareCalculatorComponent),
        title: 'Fare Calculator — MetroLink',
      },
      {
        path: 'auth/login',
        canActivate: [guestGuard],
        loadComponent: () =>
          import('./pages/auth/login/login.component').then((m) => m.LoginComponent),
        title: 'Sign In — MetroLink',
      },
      {
        path: 'auth/register',
        canActivate: [guestGuard],
        loadComponent: () =>
          import('./pages/auth/register/register.component').then((m) => m.RegisterComponent),
        title: 'Create Account — MetroLink',
      },
    ],
  },
  {
    path: 'app',
    component: PassengerLayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'dashboard',
      },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./pages/dashboard/dashboard.component').then((m) => m.DashboardComponent),
        title: 'Passenger Dashboard — MetroLink',
      },
      {
        path: 'stations',
        loadComponent: () =>
          import('./pages/stations/stations.component').then((m) => m.StationsComponent),
        title: 'Stations — MetroLink',
      },
      {
        path: 'planner',
        loadComponent: () =>
          import('./pages/journey-planner/journey-planner.component').then(
            (m) => m.JourneyPlannerComponent,
          ),
        title: 'Journey Planner — MetroLink',
      },
      {
        path: 'tickets',
        loadComponent: () =>
          import('./pages/tickets/tickets.component').then((m) => m.TicketsComponent),
        title: 'QR Tickets — MetroLink',
      },
      {
        path: 'wallet',
        loadComponent: () =>
          import('./pages/wallet/wallet.component').then((m) => m.WalletComponent),
        title: 'Transit Wallet — MetroLink',
      },
      {
        path: 'fare',
        loadComponent: () =>
          import('./pages/fare/fare-calculator.component').then((m) => m.FareCalculatorComponent),
        title: 'Fare Breakdown — MetroLink',
      },
      {
        path: 'notifications',
        loadComponent: () =>
          import('./pages/notifications/notifications.component').then(
            (m) => m.NotificationsComponent,
          ),
        title: 'Notifications — MetroLink',
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./pages/profile/profile.component').then((m) => m.ProfileComponent),
        title: 'Profile — MetroLink',
      },
    ],
  },
  {
    path: '**',
    redirectTo: '',
  },
];
