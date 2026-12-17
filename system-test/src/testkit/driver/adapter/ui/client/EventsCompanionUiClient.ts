import type { Browser, BrowserContext, Page } from 'playwright';
import type { Result } from '../../../../common/result.js';
import { success, failure } from '../../../../common/result.js';
import type { SystemError } from '../../../port/dtos/errors/SystemError.js';
import { HomePage } from './pages/HomePage.js';
import { ScheduleCreatePage, type SessionInput } from './pages/ScheduleCreatePage.js';
import { ScheduleDetailPage } from './pages/ScheduleDetailPage.js';
import { ScheduleListPage } from './pages/ScheduleListPage.js';

export class EventsCompanionUiClient {
  private context: BrowserContext | null = null;
  private currentPage: Page | null = null;

  constructor(
    private readonly baseUrl: string,
    private readonly browser: Browser,
  ) {}

  async openHomePage(): Promise<Result<HomePage, SystemError>> {
    const opened = await this.navigate(this.baseUrl);
    if (!opened.success) return opened;
    return success(new HomePage(opened.value));
  }

  async openScheduleCreatePage(): Promise<Result<ScheduleCreatePage, SystemError>> {
    const opened = await this.navigate(`${this.baseUrl}/schedules/new`);
    if (!opened.success) return opened;
    return success(new ScheduleCreatePage(opened.value, this.baseUrl));
  }

  async openScheduleListPage(): Promise<Result<ScheduleListPage, SystemError>> {
    const opened = await this.navigate(`${this.baseUrl}/schedules`);
    if (!opened.success) return opened;
    return success(new ScheduleListPage(opened.value, this.baseUrl));
  }

  async openScheduleDetailPage(scheduleId: string): Promise<Result<ScheduleDetailPage, SystemError>> {
    const opened = await this.navigate(`${this.baseUrl}/schedules/${scheduleId}`);
    if (!opened.success) return opened;
    return success(new ScheduleDetailPage(opened.value, this.baseUrl));
  }

  async createSchedule(name: string, sessions: SessionInput[]): Promise<Result<ScheduleCreatePage, SystemError>> {
    const opened = await this.openScheduleCreatePage();
    if (!opened.success) return opened;

    await opened.value.fillName(name);
    await opened.value.fillSessions(sessions);
    await opened.value.submit();
    return success(opened.value);
  }

  async close(): Promise<void> {
    if (this.currentPage) {
      await this.currentPage.close();
      this.currentPage = null;
    }
    if (this.context) {
      await this.context.close();
      this.context = null;
    }
  }

  private async navigate(url: string): Promise<Result<Page, SystemError>> {
    try {
      const page = await this.ensurePage();
      const response = await page.goto(url);
      if (response?.status() === 200) return success(page);
      return failure({ message: `EventsCompanion UI not available: ${response?.status()}`, fieldErrors: [] });
    } catch (e) {
      return failure({ message: `EventsCompanion UI not available: ${String(e)}`, fieldErrors: [] });
    }
  }

  private async ensurePage(): Promise<Page> {
    if (!this.currentPage) {
      this.context ??= await this.browser.newContext({ viewport: { width: 1920, height: 1080 } });
      this.currentPage = await this.context.newPage();
    }
    return this.requirePage();
  }

  private requirePage(): Page {
    if (!this.currentPage) {
      throw new Error('EventsCompanionUiClient: openHomePage() must be called before accessing pages');
    }
    return this.currentPage;
  }
}
