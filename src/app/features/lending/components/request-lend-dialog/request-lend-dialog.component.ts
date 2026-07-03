import { Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { Textarea } from 'primeng/textarea';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-request-lend-dialog',
  standalone: true,
  imports: [CommonModule, DialogModule, ButtonModule, Textarea, FormsModule],
  templateUrl: './request-lend-dialog.component.html'
})
export class RequestLendDialogComponent {
  @Input() visible = false;
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() onSubmit = new EventEmitter<string>();

  notas = '';

  fechar() {
    this.visible = false;
    this.visibleChange.emit(false);
    this.notas = '';
  }

  confirmar() {
    this.onSubmit.emit(this.notas);
    this.fechar();
  }
}
