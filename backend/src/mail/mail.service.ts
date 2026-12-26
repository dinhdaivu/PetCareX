import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createTransport, Transporter } from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly transporter: Transporter | null;

  constructor(private configService: ConfigService) {
    const host = this.configService.get<string>('SMTP_HOST');
    if (!host) {
      this.transporter = null;
      return;
    }

    const port = parseInt(this.configService.get<string>('SMTP_PORT') || '587');
    const user = this.configService.get<string>('SMTP_USER');
    this.transporter = createTransport({
      host,
      port,
      secure: port === 465,
      auth: user
        ? { user, pass: this.configService.get<string>('SMTP_PASSWORD') }
        : undefined,
    });
  }

  async sendPasswordReset(email: string, token: string): Promise<void> {
    const frontendUrl =
      this.configService.get<string>('FRONTEND_URL') || 'http://localhost:4200';
    const query = new URLSearchParams({ email, token }).toString();
    const link = `${frontendUrl}/auth/reset?${query}`;

    if (!this.transporter) {
      // The link is a credential, so it is only ever printed on a developer's machine.
      if (this.configService.get<string>('NODE_ENV') === 'development') {
        this.logger.warn(`SMTP_HOST is not set. Password reset link: ${link}`);
      } else {
        this.logger.error(
          'SMTP_HOST is not set, so the password reset email was not sent',
        );
      }
      return;
    }

    await this.transporter.sendMail({
      from:
        this.configService.get<string>('MAIL_FROM') ||
        'PetCareX <no-reply@petcarex.local>',
      to: email,
      subject: 'Đặt lại mật khẩu PetCareX',
      text: [
        'Bạn (hoặc ai đó) đã yêu cầu đặt lại mật khẩu PetCareX.',
        '',
        `Mở liên kết sau để đặt mật khẩu mới (hết hạn sau 1 giờ):`,
        link,
        '',
        'Nếu bạn không yêu cầu, hãy bỏ qua email này.',
      ].join('\n'),
    });
  }
}
