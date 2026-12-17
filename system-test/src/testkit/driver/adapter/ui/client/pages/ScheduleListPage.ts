import type { Page } from 'playwright';
import type { Result } from '../../../../../common/result.js';
import type { SystemError } from '../../../../port/dtos/errors/SystemError.js';
import { BasePage, PAGE_TIMEOUT_MS } from './BasePage.js';

export interface ListedSchedule {
  scheduleId: string;
  name: string;
  sessions: unknown[];
}

export class ScheduleListPage extends BasePage {
  constructor(
    page: Page,
    private readonly baseUrl: string,
  ) {
    super(page);
  }

  async open(): Promise<void> {
    await this.page.goto(`${this.baseUrl}/schedules`);
  }

  async loaded(): Promise<Result<void, SystemError>> {
    return this.settle('schedule-list');
  }

  async openDetail(scheduleId: string): Promise<void> {
    await this.page
      .locator(`a[href='/schedules/${scheduleId}']`)
      .first()
      .click({ timeout: PAGE_TIMEOUT_MS });
  }

  async listedSchedules(): Promise<ListedSchedule[]> {
    const rows = this.page.locator('table[aria-label="Schedule List"] tbody tr');
    const count = await rows.count();
    const schedules: ListedSchedule[] = [];

    for (let index = 0; index < count; index += 1) {
      const row = rows.nth(index);
      const href = await row.locator('a[href^="/schedules/"]').first().getAttribute('href');
      const name = (await row.locator('td').first().textContent())?.trim() ?? '';
      schedules.push({
        scheduleId: (href ?? '').split('/').filter(Boolean).pop() ?? '',
        name,
        sessions: [],
      });
    }

    return schedules;
  }
}
