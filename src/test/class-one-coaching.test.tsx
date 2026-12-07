import { act, cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ClassOneRepetition } from '@/components/ClassOneRepetition';
import { classOneBlocks, classOneTopics } from '@/lib/class-one-lessons';
import { CLASS_ONE_COACHING, classOneRepeatSeconds } from '@/lib/class-one-coaching';
import * as clock from '@/lib/repetition-clock';

afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.useRealTimers(); });
describe('coaching and unassessed repetition', () => {
  it('gives every existing expression a memory scene followed by pronunciation and unassessed repetition', () => {
    for (const topic of classOneTopics()) {
      const blocks = classOneBlocks(topic.id, 'mz');
      for (const word of topic.words) {
        const index = blocks.findIndex(b => b.id === `teach-${word.id}`);
        expect(blocks[index + 1]?.id).toBe(`memory-${word.id}`);
        expect(blocks[index + 1]?.scene.icons).toEqual(CLASS_ONE_COACHING[word.id]?.icons);
        expect(blocks[index + 2]?.repeat?.expression).toBe(word.en);
        expect(blocks[index + 2]?.repeat?.translation).toBe(word.pt);
      }
    }
  });
  it('gives the article its own illustration and repetition without adding a new assessed vocabulary item', () => {
    const blocks = classOneBlocks('1.9', 'mz');
    expect(blocks.find(b => b.id === 'memory-article-a')).toBeDefined();
    expect(blocks.find(b => b.id === 'pronounce-article-a')?.repeat?.seconds).toBe(5);
    expect(classOneTopics().find(t => t.id === '1.9')?.words).toHaveLength(5);
  });
  it('allocates five seconds to Hi and seven seconds to See you later', () => {
    expect(classOneRepeatSeconds('Hi')).toBe(5);
    expect(classOneRepeatSeconds('See you later')).toBe(7);
  });
  it.each([5, 7])('waits the full %i seconds and emits a single neutral ending rather than an evaluated result', seconds => {
    vi.useFakeTimers();
    const cue = vi.spyOn(clock, 'repetitionCue').mockImplementation(() => {});
    const onEnd = vi.fn();
    render(<ClassOneRepetition seconds={seconds} paused={false} onEnd={onEnd} />);
    act(() => vi.advanceTimersByTime(seconds * 1000 - 50));
    expect(onEnd).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(50));
    expect(onEnd).toHaveBeenCalledOnce();
    expect(cue.mock.calls.filter(([ended]) => ended === true)).toHaveLength(1);
  });
  it('pauses speaking time and resumes the remaining time without replaying the whole countdown', () => {
    vi.useFakeTimers();
    vi.spyOn(clock, 'repetitionCue').mockImplementation(() => {});
    const onEnd = vi.fn();
    const view = render(<ClassOneRepetition seconds={5} paused={false} onEnd={onEnd} />);
    act(() => vi.advanceTimersByTime(2000));
    view.rerender(<ClassOneRepetition seconds={5} paused onEnd={onEnd} />);
    act(() => vi.advanceTimersByTime(9000));
    expect(onEnd).not.toHaveBeenCalled();
    view.rerender(<ClassOneRepetition seconds={5} paused={false} onEnd={onEnd} />);
    act(() => vi.advanceTimersByTime(3000));
    expect(onEnd).toHaveBeenCalledOnce();
  });
  it('cancels the countdown on leaving the scene', () => {
    vi.useFakeTimers();
    const cue = vi.spyOn(clock, 'repetitionCue').mockImplementation(() => {});
    const onEnd = vi.fn();
    const view = render(<ClassOneRepetition seconds={5} paused={false} onEnd={onEnd} />);
    view.unmount();
    act(() => vi.advanceTimersByTime(10000));
    expect(onEnd).not.toHaveBeenCalled();
    expect(cue).not.toHaveBeenCalled();
  });
});
