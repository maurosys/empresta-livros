import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogModule } from 'primeng/dialog';
import { RatingModule } from 'primeng/rating';
import { Textarea } from 'primeng/textarea';
import { ButtonModule } from 'primeng/button';
import { FormsModule } from '@angular/forms';
import { SupabaseService } from '../../../../core/services/supabase.service';

@Component({
  selector: 'app-return-review-dialog',
  standalone: true,
  imports: [CommonModule, DialogModule, RatingModule, Textarea, ButtonModule, FormsModule],
  templateUrl: './return-and-review-dialog.component.html'
})
export class ReturnAndReviewDialogComponent {
  private supabaseService = inject(SupabaseService);

  @Input() visible = false;
  @Input() emprestimoId!: string;
  @Input() livroId!: string;
  
  @Output() visibleChange = new EventEmitter<boolean>();

  nota: number = 0;
  resenha = '';

  fechar() {
    this.visible = false;
    this.visibleChange.emit(false);
    this.reset();
  }

  async salvar() {
    const uid = this.supabaseService.user()?.id;
    if (uid && this.nota > 0) {
      await this.supabaseService.client.from('avaliacoes').insert([{
        emprestimo_id: this.emprestimoId,
        livro_id: this.livroId,
        leitor_id: uid,
        nota: this.nota,
        resenha: this.resenha
      }]);
    }
    this.fechar();
  }

  reset() {
    this.nota = 0;
    this.resenha = '';
  }
}
