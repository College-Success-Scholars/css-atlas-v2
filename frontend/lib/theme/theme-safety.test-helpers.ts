/**
 * Re-export theme-safety assertions for component/page tests.
 * Prefer importing from here in `*.test.tsx` files.
 */
export {
  MUTED_FOREGROUND_ANTIPATTERN,
  assertThemeSafeMarkup,
  assertNoColorTransitionAll,
  assertNoMutedForegroundAntipattern,
  assertSemanticSuccessSurface,
} from "./theme-safety"
