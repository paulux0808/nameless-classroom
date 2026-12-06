import { boot } from '../common/app.js';
import { loading } from '../common/ui.js';
import { PART } from './part.js';

boot(PART).catch((err) => {
  console.error(err);
  loading(`연구소를 열지 못했어요. ${err.message || err}`, true);
});
