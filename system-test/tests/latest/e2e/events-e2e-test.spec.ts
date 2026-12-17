import { test, forChannels, ChannelType } from './base/fixtures.js';

const SESSIONS = [
  { id: 'ses-1', title: 'Opening Keynote', time: '2026-11-02T09:00:00Z', room: 'Main Hall' },
  { id: 'ses-2', title: 'Closing Panel', time: '2026-11-02T16:00:00Z', room: 'Main Hall' },
];

forChannels(ChannelType.UI, ChannelType.API)(() => {
  test('shouldBeAbleToCreateAndRetrieveAScheduleEndToEnd', async ({ scenario }) => {
    const given = await scenario
      .given()
      .schedule()
      .named('End-to-End Summit')
      .withSessions(SESSIONS)
      .existing();

    await given
      .when()
      .schedule()
      .requestingSchedule('SCHEDULE_ID')
      .shouldSucceed()
      .withName('End-to-End Summit')
      .withSessions(SESSIONS);
  });
});
