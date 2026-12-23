import { mountTitle } from './title.js';

/** Every screen: a function (ctx, args) returning { el, destroy, relayout, test, ... }. */
export const views = {
  title: mountTitle,
};
