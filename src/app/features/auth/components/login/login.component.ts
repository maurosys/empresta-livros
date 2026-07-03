import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { InputText } from 'primeng/inputtext';
import { Password } from 'primeng/password';
import { ButtonModule } from 'primeng/button';
import { FloatLabel } from 'primeng/floatlabel';
import { SupabaseService } from '../../../../core/services/supabase.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, InputText, Password, ButtonModule, FloatLabel],
  templateUrl: './login.component.html'
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private supabaseService = inject(SupabaseService);
  private router = inject(Router);

  public isLoginMode = signal(true);
  public loading = signal(false);
  public errorMsg = signal('');

  public form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    nome: [''] // Somente para cadastro
  });

  toggleMode() {
    this.isLoginMode.set(!this.isLoginMode());
    this.errorMsg.set('');
    
    // Ajusta validadores do nome baseado no modo
    const nomeControl = this.form.get('nome');
    if (!this.isLoginMode()) {
      nomeControl?.setValidators([Validators.required]);
    } else {
      nomeControl?.clearValidators();
    }
    nomeControl?.updateValueAndValidity();
  }

  async onSubmit() {
    if (this.form.invalid) return;

    this.loading.set(true);
    this.errorMsg.set('');

    const { email, password, nome } = this.form.value;

    try {
      if (this.isLoginMode()) {
        const { error } = await this.supabaseService.client.auth.signInWithPassword({
          email: email!,
          password: password!
        });
        if (error) throw error;
        this.router.navigate(['/']);
      } else {
        const { data, error } = await this.supabaseService.client.auth.signUp({
          email: email!,
          password: password!
        });
        if (error) throw error;
        
        // Criar profile após o cadastro (idealmente seria um trigger no Supabase, mas faremos aqui pelo fluxo)
        if (data.user && nome) {
          await this.supabaseService.client.from('profiles').insert([
            { id: data.user.id, nome: nome }
          ]);
        }
        
        this.router.navigate(['/']);
      }
    } catch (e: any) {
      this.errorMsg.set(e.message || 'Ocorreu um erro.');
    } finally {
      this.loading.set(false);
    }
  }
}
