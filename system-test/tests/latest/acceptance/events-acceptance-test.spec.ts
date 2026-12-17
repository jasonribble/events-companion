import { test, forChannels, ChannelType } from './base/fixtures.js';

const SESSIONS = [
  { id: 'ses-1', title: 'Opening Keynote', time: '2026-09-01T09:00:00Z', room: 'Main Hall' },
  { id: 'ses-2', title: 'Closing Panel', time: '2026-09-01T16:00:00Z', room: 'Main Hall' },
];

forChannels(ChannelType.UI, ChannelType.API)(() => {
  test('shouldBeAbleToCreateSchedule', async ({ scenario }) => {
    await scenario
      .given()
      .schedule()
      .named('Developer Summit')
      .withSessions(SESSIONS)
      .when()
      .schedule()
      .creatingSchedule()
      .shouldSucceed()
      .withName('Developer Summit')
      .withSessions(SESSIONS);
  });

  test('shouldBeAbleToRetrieveACreatedSchedule', async ({ scenario }) => {
    const given = await scenario
      .given()
      .schedule()
      .named('Retrieval Check')
      .withSessions(SESSIONS)
      .existing();

    await given
      .when()
      .schedule()
      .requestingSchedule('SCHEDULE_ID')
      .shouldSucceed()
      .withName('Retrieval Check')
      .withSessions(SESSIONS);
  });

  test('shouldBeAbleToListSchedules', async ({ scenario }) => {
    await scenario
      .when()
      .schedule()
      .requestingEverySchedule()
      .shouldSucceed();
  });

  test('retrieveShouldFailForMissingSchedule', async ({ scenario }) => {
    await scenario
      .when()
      .schedule()
      .requestingSchedule('999999')
      .shouldFail();
  });
});
