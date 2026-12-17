import type { Page } from 'playwright';
import type { Result } from '../../../../../common/result.js';
import type { SystemError } from '../../../../port/dtos/errors/SystemError.js';
import { BasePage, PAGE_TIMEOUT_MS } from './BasePage.js';

export interface DetailSession {
  id: string;
  title: string;
  time: string;
  room: string;
}

export class ScheduleDetailPage extends BasePage {
  constructor(
    page: Page,
    private readonly baseUrl: string,
  ) {
    super(page);
  }

  async loaded(): Promise<Result<void, SystemError>> {
    return this.settle('schedule-detail');
  }

  async name(): Promise<string> {
    const holder = this.page.locator('[data-testid="schedule-name"]');
    await holder.waitFor({ state: 'visible', timeout: PAGE_TIMEOUT_MS });
    return (await holder.textContent())?.trim() ?? '';
  }

  async sessions(): Promise<DetailSession[]> {
    const rows = this.page.locator('table[aria-label="Session List"] tbody tr');
    const count = await rows.count();
    const sessions: DetailSession[] = [];

    for (let index = 0; index < count; index += 1) {
      const cells = rows.nth(index).locator('td');
      sessions.push({
        id: (await cells.nth(0).textContent())?.trim() ?? '',
        title: (await cells.nth(1).textContent())?.trim() ?? '',
        time: (await cells.nth(2).textContent())?.trim() ?? '',
        room: (await cells.nth(3).textContent())?.trim() ?? '',
      });
    }

    return sessions;
  }
}
