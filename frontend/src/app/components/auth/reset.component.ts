import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-reset',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './reset.component.html',
  styleUrls: ['./reset.component.css']
})
export class ResetComponent {
  form: any;
  loading = false;
  done = false;
  error: string | null = null;

  private email: string;
  private token: string;

  constructor(private fb: FormBuilder, private auth: AuthService, route: ActivatedRoute) {
    this.email = route.snapshot.queryParamMap.get('email') || '';
    this.token = route.snapshot.queryParamMap.get('token') || '';
    this.form = this.fb.group({
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirm: ['', Validators.required]
    });
  }

  get linkValid(): boolean {
    return !!this.email && !!this.token;
  }

  submit() {
    const { password, confirm } = this.form.value;
    if (this.form.get('password').invalid) {
      this.error = 'Mật khẩu phải có ít nhất 6 ký tự';
      return;
    }
    if (password !== confirm) {
      this.error = 'Mật khẩu xác nhận không khớp';
      return;
    }

    this.loading = true;
    this.error = null;
    this.auth.resetPassword(this.email, this.token, password).subscribe({
      next: () => { this.loading = false; this.done = true; },
      error: (err) => {
        this.loading = false;
        this.error = err.status === 400
          ? 'Liên kết không hợp lệ hoặc đã hết hạn. Vui lòng yêu cầu liên kết mới.'
          : 'Không thể đặt lại mật khẩu. Vui lòng thử lại.';
      }
    });
  }
}
