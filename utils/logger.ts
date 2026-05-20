const RESET = '\x1b[0m';
const DIM = '\x1b[2m';
const CYAN = '\x1b[36m';
const GREEN = '\x1b[32m';
const YELLOW = '\x1b[33m';
const RED = '\x1b[31m';

const ts = () => new Date().toISOString().slice(11, 23);

export const logger = {
  info: (msg: string) => console.log(`${DIM}${ts()}${RESET} ${CYAN}INFO${RESET}  ${msg}`),
  success: (msg: string) => console.log(`${DIM}${ts()}${RESET} ${GREEN}OK   ${RESET}  ${msg}`),
  warn: (msg: string) => console.warn(`${DIM}${ts()}${RESET} ${YELLOW}WARN ${RESET}  ${msg}`),
  error: (msg: string) => console.error(`${DIM}${ts()}${RESET} ${RED}ERROR${RESET}  ${msg}`),
  step: (msg: string) => console.log(`${DIM}${ts()}${RESET} ${CYAN}STEP ${RESET}  → ${msg}`),
};
