import {
  ACHIEVEMENTS_LIST,
  AchievementId,
  AchievementMeta,
  HighScores,
  PlayerProgression,
  RunStats,
} from '../types/game';

export interface AchievementProgressContext {
  progression: PlayerProgression;
  highScores: HighScores;
  activeRunStats?: RunStats | null;
}

export function getAchievementCurrentValue(
  id: AchievementId,
  { progression, highScores, activeRunStats }: AchievementProgressContext
): number {
  const runDist = activeRunStats?.distance ?? 0;
  const runTokens = activeRunStats?.tokensCollected ?? 0;
  const runScore = activeRunStats?.score ?? 0;
  const runCombo = activeRunStats?.maxCombo ?? 0;
  const runStage = activeRunStats?.stage ?? 1;
  const runSmashes = activeRunStats?.totalSmashesInRun ?? 0;
  const runBosses = activeRunStats?.bossesDefeatedInRun ?? 0;

  switch (id) {
    case 'dist_150':
    case 'dist_400':
    case 'dist_800':
      return Math.max(highScores.bestDistance, runDist);
    case 'total_dist_2500':
      return progression.totalDistance + runDist;
    case 'tokens_run_25':
    case 'tokens_run_70':
      return runTokens;
    case 'total_tokens_250':
    case 'total_tokens_750':
      return highScores.totalTokens + runTokens;
    case 'combo_15':
      return Math.max(progression.bestCombo, runCombo);
    case 'smash_8':
      return progression.totalSmashes + runSmashes;
    case 'boss_1':
      return progression.totalBossesDefeated + runBosses;
    case 'score_5000':
      return Math.max(highScores.bestScore, runScore);
    case 'stage_4':
      return Math.max(progression.unlockedStage, runStage);
    case 'runs_5':
      return highScores.totalRuns;
  }
}

export function findNewlyUnlockedAchievements(
  alreadyUnlocked: ReadonlySet<AchievementId>,
  ctx: AchievementProgressContext
): AchievementMeta[] {
  const unlocked: AchievementMeta[] = [];
  for (const ach of ACHIEVEMENTS_LIST) {
    if (alreadyUnlocked.has(ach.id)) continue;
    const val = getAchievementCurrentValue(ach.id, ctx);
    if (val >= ach.target) {
      unlocked.push(ach);
    }
  }
  return unlocked;
}
