import { inject } from '@angular/core';
import { Router, type CanActivateFn } from '@angular/router';
import { SupabaseService } from '../services/supabase.service';

export const authGuard: CanActivateFn = async (route, state) => {
  const supabaseService = inject(SupabaseService);
  const router = inject(Router);

  // Verifica a sessão atual
  const { data: { session } } = await supabaseService.client.auth.getSession();

  if (session) {
    return true;
  }

  // Se não estiver logado, redireciona para login
  router.navigate(['/login']);
  return false;
};
