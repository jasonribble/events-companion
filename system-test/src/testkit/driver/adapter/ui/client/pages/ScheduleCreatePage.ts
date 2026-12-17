import type { Page } from 'playwright';
import { BasePage, PAGE_TIMEOUT_MS } from './BasePage.js';

export interface SessionInput {
  id?: string;
  title?: string;
  time?: string;
  room?: string;
}

export class ScheduleCreatePage extends BasePage {
  constructor(
    page: Page,
    private readonly baseUrl: string,
  ) {
    super(page);
  }

  async open(): Promise<void> {
    await this.page.goto(`${this.baseUrl}/schedules/new`);
  }

  async fillName(name: string): Promise<void> {
    await this.page.locator('#schedule-name').fill(name, { timeout: PAGE_TIMEOUT_MS });
  }

  async fillSessions(sessions: SessionInput[]): Promise<void> {
    for (let index = 0; index < sessions.length; index += 1) {
      while ((await this.rowCount()) < index + 1) {
        await this.page.getByRole('button', { name: 'Add session' }).click({ timeout: PAGE_TIMEOUT_MS });
      }

      const session = sessions[index];
      await this.fillCell(index, 'id', session.id ?? '');
      await this.fillCell(index, 'title', session.title ?? '');
      await this.fillCell(index, 'time', session.time ?? '');
      await this.fillCell(index, 'room', session.room ?? '');
    }
  }

  async submit(): Promise<void> {
    await this.page.getByRole('button', { name: 'Create schedule' }).click({ timeout: PAGE_TIMEOUT_MS });
  }

  async createdScheduleId(): Promise<string> {
    const link = this.page.locator("[role='alert'].notification.success a[href^='/schedules/']");
    const href = await link.getAttribute('href', { timeout: PAGE_TIMEOUT_MS });
    return (href ?? '').split('/').filter(Boolean).pop() ?? '';
  }

  private async fillCell(index: number, field: string, value: string): Promise<void> {
    await this.page
      .getByLabel(`Session ${index + 1} ${field}`, { exact: true })
      .fill(value, { timeout: PAGE_TIMEOUT_MS });
  }

  private async rowCount(): Promise<number> {
    return this.page.locator('table[aria-label="Session Input"] tbody tr').count();
  }
}
