import { MailerService } from "@nestjs-modules/mailer";
import { Injectable } from "@nestjs/common";


@Injectable()
export class EmailService {
  constructor(private readonly mailerService: MailerService) {}

  async sendEmail({
    from = 'mahmoudnagdy65@gmail.com',
    to='',
    cc='',
    bcc='',
    subject='',
    text='',
    html='',
    attachments = [],
  } = {}) {
    await this.mailerService.sendMail({
      from,
      to,
      cc,
      bcc,
      subject,
      text,
      html,
      attachments,
    });
  }
}