'use client';

/**
 * One shared requestAnimationFrame loop for every visible section. A task is registered only
 * while its section is on screen (IntersectionObserver) and removed when it leaves, so nothing
 * animates off-screen. The browser already stops rAF in hidden tabs (`visibilitychange`).
 */

type Task = (time: number) => void;

const tasks = new Set<Task>();
let raf = 0;

function frame(time: number): void {
  raf = 0;
  tasks.forEach((fn) => fn(time));
  if (tasks.size > 0) raf = requestAnimationFrame(frame);
}

export function addTask(fn: Task): () => void {
  tasks.add(fn);
  if (!raf) raf = requestAnimationFrame(frame);
  return () => {
    tasks.delete(fn);
  };
}
