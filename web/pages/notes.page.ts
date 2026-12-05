import { Page } from '@playwright/test';

// Page Object: semua alamat elemen halaman Notes ada di sini, bukan di step.
export class NotesPage {
  constructor(private page: Page, private baseURL: string) {}

  async openLogin() {
    await this.page.goto(`${this.baseURL}/login`);
  }

  async login(email: string, password: string) {
    await this.page.getByTestId('login-email').fill(email);
    await this.page.getByTestId('login-password').fill(password);
    await this.page.getByTestId('login-submit').click();
  }

  noteTitle(title: string) {
    return this.page.getByTestId('note-card-title').filter({ hasText: title });
  }
}
