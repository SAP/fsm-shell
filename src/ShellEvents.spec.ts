import { SHELL_EVENTS, ALL_SHELL_EVENTS_ARRAY } from './ShellEvents';

describe('Shell Events', () => {
  it('should expose the new typed error event as Version2.ERROR', () => {
    expect(SHELL_EVENTS.Version2.ERROR).toBe('V2.ERROR');
  });

  it('should keep the legacy ERROR event unchanged', () => {
    expect(SHELL_EVENTS.ERROR).toBe('ERROR');
  });

  it('should keep legacy ERROR and Version2.ERROR as distinct event types', () => {
    expect(SHELL_EVENTS.ERROR).not.toBe(SHELL_EVENTS.Version2.ERROR);
  });

  it('should include both error events in ALL_SHELL_EVENTS_ARRAY so they are debug-traceable', () => {
    expect(ALL_SHELL_EVENTS_ARRAY).toContain('ERROR');
    expect(ALL_SHELL_EVENTS_ARRAY).toContain('V2.ERROR');
  });
});
