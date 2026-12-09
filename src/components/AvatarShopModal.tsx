import {
  Backpack,
  BookOpen,
  Bot,
  Check,
  Coins,
  Crown,
  Eye,
  Flame,
  Magnet,
  Orbit,
  RotateCw,
  Shield,
  Shirt,
  Smile,
  Sparkles,
  TrendingUp,
  User,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  AVATAR_SKINS,
  AvatarSkinId,
  CharacterId,
  PlayerProgression,
  SPECIAL_CHARACTERS,
  UPGRADE_META_LIST,
  UpgradeId,
} from '../types/game';
import { CharacterPreview3D } from './CharacterPreview3D';

interface AvatarShopModalProps {
  progression: PlayerProgression;
  onBuyOrEquipCharacter: (charId: CharacterId) => void;
  onBuyOrEquipSkin: (skinId: AvatarSkinId) => void;
  onUpgradeSkill: (upgradeId: UpgradeId) => void;
  onClose: () => void;
}

function UpgradeIcon({ id }: { id: UpgradeId }) {
  switch (id) {
    case 'turbo':
      return <Zap className="w-5 h-5 text-orange-500" />;
    case 'magnet':
      return <Magnet className="w-5 h-5 text-sky-500" />;
    case 'shield':
    case 'startShield':
      return <Shield className="w-5 h-5 text-emerald-500" />;
    case 'coinBoost':
      return <TrendingUp className="w-5 h-5 text-amber-500" />;
  }
}

function CharacterIcon({ id }: { id: CharacterId }) {
  switch (id) {
    case 'classic_runner':
      return <User className="w-6 h-6 text-white drop-shadow-xs" />;
    case 'cheder_boy':
      return <Backpack className="w-6 h-6 text-slate-900 drop-shadow-xs" />;
    case 'litvish_scholar':
      return <BookOpen className="w-6 h-6 text-white drop-shadow-xs" />;
    case 'chasidic_rebbe':
      return <Crown className="w-6 h-6 text-amber-300 drop-shadow-xs" />;
    case 'haredi_gabai':
      return <Smile className="w-6 h-6 text-amber-300 drop-shadow-xs" />;
    case 'shadow_ninja':
      return <Flame className="w-6 h-6 text-white drop-shadow-xs" />;
    case 'cyber_bot':
      return <Bot className="w-6 h-6 text-white drop-shadow-xs" />;
    case 'astro_hover':
      return <Orbit className="w-6 h-6 text-white drop-shadow-xs" />;
    case 'acrobat_hopper':
      return <Zap className="w-6 h-6 text-white drop-shadow-xs" />;
  }
}

export function AvatarShopModal({
  progression,
  onBuyOrEquipCharacter,
  onBuyOrEquipSkin,
  onUpgradeSkill,
  onClose,
}: AvatarShopModalProps) {
  const [activeTab, setActiveTab] = useState<'characters' | 'upgrades' | 'skins'>('characters');
  const [previewChar, setPreviewChar] = useState<CharacterId>(progression.selectedCharacter);
  const [previewSkin, setPreviewSkin] = useState<AvatarSkinId>(progression.selectedSkin);
  const [autoSpin, setAutoSpin] = useState(true);
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  const flashConfirmation = (msg: string) => {
    setStatusFeedback(msg);
    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = window.setTimeout(() => {
      setStatusFeedback(null);
      feedbackTimerRef.current = null;
    }, 2800);
  };

  const activePreviewCharMeta =
    SPECIAL_CHARACTERS.find((c) => c.id === previewChar) || SPECIAL_CHARACTERS[0];
  const activePreviewSkinMeta =
    AVATAR_SKINS.find((s) => s.id === previewSkin) || AVATAR_SKINS[0];
  const equippedCharMeta =
    SPECIAL_CHARACTERS.find((c) => c.id === progression.selectedCharacter) || SPECIAL_CHARACTERS[0];
  const equippedSkinMeta =
    AVATAR_SKINS.find((s) => s.id === progression.selectedSkin) || AVATAR_SKINS[0];

  const canQuickApplyChar =
    activeTab === 'characters' &&
    progression.unlockedCharacters.includes(previewChar) &&
    progression.selectedCharacter !== previewChar;

  const canQuickApplySkin =
    activeTab === 'skins' &&
    progression.unlockedSkins.includes(previewSkin) &&
    (progression.selectedCharacter !== 'classic_runner' ||
      progression.selectedSkin !== previewSkin);

  const previewTitle =
    previewChar === 'classic_runner' && activeTab === 'skins'
      ? activePreviewSkinMeta.name
      : activePreviewCharMeta.name;
  const previewSubtitle =
    previewChar === 'classic_runner' && activeTab === 'skins'
      ? activePreviewSkinMeta.description
      : activePreviewCharMeta.animationLabel;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 overflow-y-auto">
      <div className="w-full max-w-4xl rounded-3xl bg-white p-4 sm:p-6 shadow-2xl border border-white my-auto animate-[cardPopIn_260ms_cubic-bezier(0.16,1,0.3,1)]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
          <div>
            <h2 className="font-display text-lg sm:text-2xl font-extrabold text-slate-900">
              חנות דמויות ושדרוגים
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              סובבו וצפו בכל דמות בתלת-ממד בזמן אמת לפני הרכישה
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1.5 rounded-xl bg-amber-50 border border-amber-200 px-3 py-1.5 text-amber-700">
              <Coins className="w-4 h-4 text-amber-500 shrink-0" />
              <span className="font-mono-num text-sm sm:text-base font-bold">
                {progression.walletCoins.toLocaleString('he-IL')}
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="סגור חנות"
              className="flex items-center justify-center w-11 h-11 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Store Body: Live 3D Stage + Store Catalog */}
        <div className="mt-4 grid grid-cols-1 md:grid-cols-[260px_1fr] gap-4 items-stretch">
          {/* Live 3D Preview Stage */}
          <div className="relative flex flex-col justify-between rounded-2xl bg-gradient-to-b from-slate-900 via-slate-900 to-sky-950 border border-slate-800 overflow-hidden min-h-[210px] sm:min-h-[240px] md:min-h-[420px]">
            <div className="relative z-10 flex items-center justify-between gap-2 px-3.5 pt-3">
              <div className="text-right min-w-0">
                <div className="text-[11px] font-semibold text-sky-300">תצוגה מקדימה 3D</div>
                <div className="font-display text-sm sm:text-base font-extrabold text-white truncate">
                  {previewTitle}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setAutoSpin((s) => !s)}
                aria-label={autoSpin ? 'עצור סיבוב אוטומטי' : 'הפעל סיבוב אוטומטי'}
                className={`flex items-center justify-center w-10 h-10 rounded-xl border transition-colors shrink-0 ${
                  autoSpin
                    ? 'bg-sky-500/20 border-sky-400/50 text-sky-300'
                    : 'bg-white/10 border-white/15 text-slate-300'
                }`}
              >
                <RotateCw className={`w-4 h-4 ${autoSpin ? 'animate-spin' : ''}`} style={{ animationDuration: '6s' }} />
              </button>
            </div>

            <div className="flex-1 w-full h-[170px] sm:h-[200px] md:h-[310px]">
              <CharacterPreview3D
                characterId={previewChar}
                skinId={previewSkin}
                autoSpin={autoSpin}
              />
            </div>

            <div className="relative z-10 px-3.5 pb-3 pt-1 flex items-center justify-between gap-2 text-[11px] text-slate-300 border-t border-white/10 bg-slate-950/60">
              <span className="truncate font-medium">{previewSubtitle}</span>
              <span className="text-sky-300 shrink-0 font-semibold">גררו 360°</span>
            </div>
          </div>

          {/* Right Column: Tabs + Items */}
          <div className="flex flex-col min-w-0">
            <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setActiveTab('characters')}
                className={`flex items-center justify-center gap-1.5 min-h-[42px] rounded-xl py-2 text-xs sm:text-sm font-display font-bold transition-colors ${
                  activeTab === 'characters'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Users className="w-4 h-4 text-violet-500 shrink-0" />
                <span>דמויות מיוחדות</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('upgrades')}
                className={`flex items-center justify-center gap-1.5 min-h-[42px] rounded-xl py-2 text-xs sm:text-sm font-display font-bold transition-colors ${
                  activeTab === 'upgrades'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Sparkles className="w-4 h-4 text-orange-500 shrink-0" />
                <span>שדרוגי יכולות</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('skins');
                  setPreviewChar('classic_runner');
                }}
                className={`flex items-center justify-center gap-1.5 min-h-[42px] rounded-xl py-2 text-xs sm:text-sm font-display font-bold transition-colors ${
                  activeTab === 'skins'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Shirt className="w-4 h-4 text-sky-500 shrink-0" />
                <span>חליפות צבע</span>
              </button>
            </div>

            <div className="mt-3 max-h-[46vh] md:max-h-[365px] overflow-y-auto space-y-2.5 pl-1">
              {activeTab === 'characters' ? (
                <div className="space-y-2.5">
                  {SPECIAL_CHARACTERS.map((char) => {
                    const isUnlocked = progression.unlockedCharacters.includes(char.id);
                    const isEquipped = progression.selectedCharacter === char.id;
                    const isPreviewed = previewChar === char.id;
                    const canAfford = progression.walletCoins >= char.price;

                    return (
                      <div
                        key={char.id}
                        onClick={() => setPreviewChar(char.id)}
                        className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border p-3.5 transition-colors cursor-pointer ${
                          isEquipped
                            ? 'border-violet-500 bg-violet-50/75'
                            : isPreviewed
                              ? 'border-sky-400 bg-sky-50/50'
                              : 'border-slate-200 bg-slate-50/70 hover:bg-slate-100/70'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className="relative flex items-center justify-center w-12 h-12 rounded-2xl shrink-0 border-2 border-white shadow-md overflow-hidden"
                            style={{
                              background: `linear-gradient(135deg, ${char.primaryHex} 0%, ${char.accentHex} 100%)`,
                            }}
                          >
                            <CharacterIcon id={char.id} />
                          </div>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-display text-sm sm:text-base font-bold text-slate-900">
                                {char.name}
                              </h3>
                              <span
                                className={`text-[11px] font-semibold ${
                                  char.titleBadge === 'דמות חרדית' ? 'text-amber-700' : 'text-violet-700'
                                }`}
                              >
                                {char.titleBadge}
                              </span>
                              {isPreviewed && !isEquipped && (
                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-600">
                                  <Eye className="w-3 h-3" />
                                  בתצוגה
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-600 mt-0.5 leading-snug">{char.description}</p>
                            <div className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-slate-700">
                              <Zap className="w-3 h-3 text-violet-500 shrink-0" />
                              <span>{char.animationLabel}</span>
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={!isUnlocked && !canAfford}
                          onClick={(e) => {
                            e.stopPropagation();
                            setPreviewChar(char.id);
                            onBuyOrEquipCharacter(char.id);
                            flashConfirmation(
                              isUnlocked
                                ? `נבחרה דמות: ${char.name}`
                                : `נפתחה ונבחרה דמות: ${char.name}!`
                            );
                          }}
                          className={`glossy-btn flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl font-display font-bold text-xs sm:text-sm whitespace-nowrap shrink-0 ${
                            isEquipped
                              ? 'bg-violet-600 text-white'
                              : isUnlocked
                                ? 'bg-slate-900 hover:bg-slate-800 text-white'
                                : canAfford
                                  ? 'bg-orange-500 hover:bg-orange-600 text-white shadow-sm border-b-2 border-orange-700'
                                  : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                          }`}
                        >
                          {isEquipped ? (
                            <>
                              <Check className="w-4 h-4" />
                              <span>דמות פעילה</span>
                            </>
                          ) : isUnlocked ? (
                            <span>בחר דמות</span>
                          ) : (
                            <>
                              <Coins className="w-3.5 h-3.5" />
                              <span className="font-mono-num">{char.price}</span>
                              <span>פתח דמות</span>
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : activeTab === 'upgrades' ? (
                UPGRADE_META_LIST.map((item) => {
                  const level = progression.upgrades[item.id];
                  const isMax = level >= item.maxLevel;
                  const cost = item.baseCost + level * item.costStep;
                  const canAfford = progression.walletCoins >= cost;

                  return (
                    <div
                      key={item.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5"
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-white border border-slate-200 shrink-0 shadow-xs">
                          <UpgradeIcon id={item.id} />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-display text-sm sm:text-base font-bold text-slate-900">
                              {item.title}
                            </h3>
                            <span className="font-mono-num text-xs font-semibold text-slate-500">
                              רמה {level}/{item.maxLevel}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 mt-0.5">{item.description}</p>
                          <div className="mt-2 flex items-center gap-1.5">
                            {Array.from({ length: item.maxLevel }).map((_, idx) => (
                              <span
                                key={idx}
                                className={`h-1.5 w-6 rounded-full ${
                                  idx < level ? 'bg-orange-500' : 'bg-slate-200'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={isMax || !canAfford}
                        onClick={() => {
                          onUpgradeSkill(item.id);
                          flashConfirmation(`שודרג בהצלחה: ${item.title}!`);
                        }}
                        className={`glossy-btn flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl font-display font-bold text-xs sm:text-sm whitespace-nowrap shrink-0 ${
                          isMax
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default'
                            : canAfford
                              ? 'bg-orange-500 hover:bg-orange-600 text-white shadow-sm border-b-2 border-orange-700'
                              : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        {isMax ? (
                          <>
                            <Check className="w-4 h-4" />
                            <span>רמה מלאה</span>
                          </>
                        ) : (
                          <>
                            <Coins className="w-3.5 h-3.5" />
                            <span className="font-mono-num">{cost}</span>
                            <span>שדרג</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })
              ) : (
                <>
                  {progression.selectedCharacter !== 'classic_runner' && (
                    <div className="rounded-xl bg-sky-50 border border-sky-200 px-3 py-2 text-xs text-sky-800 font-medium">
                      בחירה בחליפת צבע תעביר אתכם אוטומטית לדמות <strong>שדרן קלאסי</strong>.
                    </div>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {AVATAR_SKINS.map((skin) => {
                      const isUnlocked = progression.unlockedSkins.includes(skin.id);
                      const isEquipped =
                        progression.selectedCharacter === 'classic_runner' &&
                        progression.selectedSkin === skin.id;
                      const isPreviewed =
                        previewChar === 'classic_runner' && previewSkin === skin.id;
                      const canAfford = progression.walletCoins >= skin.price;

                      return (
                        <div
                          key={skin.id}
                          onClick={() => {
                            setPreviewChar('classic_runner');
                            setPreviewSkin(skin.id);
                          }}
                          className={`flex flex-col justify-between rounded-2xl border p-3.5 transition-colors cursor-pointer ${
                            isEquipped
                              ? 'border-sky-500 bg-sky-50/75'
                              : isPreviewed
                                ? 'border-sky-400 bg-sky-50/40'
                                : 'border-slate-200 bg-slate-50/70 hover:bg-slate-100/70'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div
                              className="relative w-12 h-12 rounded-2xl shrink-0 border-2 border-white shadow-md overflow-hidden"
                              style={{
                                background: `linear-gradient(135deg, ${skin.primaryHex} 0%, ${skin.primaryHex} 55%, ${skin.accentHex} 55%, ${skin.accentHex} 100%)`,
                              }}
                            >
                              <span
                                className="absolute bottom-1 right-1 w-3.5 h-3.5 rounded-full border border-white"
                                style={{ backgroundColor: skin.glowHex }}
                              />
                            </div>

                            <div className="min-w-0">
                              <h3 className="font-display text-sm font-bold text-slate-900">
                                {skin.name}
                              </h3>
                              <p className="text-xs text-slate-600 mt-0.5 leading-snug">
                                {skin.description}
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            disabled={!isUnlocked && !canAfford}
                            onClick={(e) => {
                              e.stopPropagation();
                              setPreviewChar('classic_runner');
                              setPreviewSkin(skin.id);
                              onBuyOrEquipSkin(skin.id);
                              flashConfirmation(
                                isUnlocked
                                  ? `נבחרה חליפה: ${skin.name}`
                                  : `נפתחה ונבחרה חליפה: ${skin.name}!`
                              );
                            }}
                            className={`glossy-btn mt-3 w-full flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 rounded-xl font-display font-bold text-xs sm:text-sm ${
                              isEquipped
                                ? 'bg-sky-600 text-white'
                                : isUnlocked
                                  ? 'bg-slate-900 hover:bg-slate-800 text-white'
                                  : canAfford
                                    ? 'bg-orange-500 hover:bg-orange-600 text-white border-b-2 border-orange-700'
                                    : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            {isEquipped ? (
                              <>
                                <Check className="w-4 h-4" />
                                <span>חליפה פעילה</span>
                              </>
                            ) : isUnlocked ? (
                              <span>בחר חליפה</span>
                            ) : (
                              <>
                                <Coins className="w-3.5 h-3.5" />
                                <span className="font-mono-num">{skin.price}</span>
                                <span>פתח חליפה</span>
                              </>
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Confirmation Footer */}
        <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {statusFeedback ? (
            <div className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-xs sm:text-sm font-bold text-emerald-700 animate-[fadeIn_160ms_ease-out]">
              <Check className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>{statusFeedback}</span>
            </div>
          ) : (
            <div className="text-xs sm:text-sm text-slate-600">
              דמות פעילה למשחק:{' '}
              <strong className="font-display text-slate-900">
                {progression.selectedCharacter === 'classic_runner'
                  ? `${equippedCharMeta.name} (${equippedSkinMeta.name})`
                  : equippedCharMeta.name}
              </strong>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              if (canQuickApplyChar) {
                onBuyOrEquipCharacter(previewChar);
              } else if (canQuickApplySkin) {
                onBuyOrEquipSkin(previewSkin);
              }
              onClose();
            }}
            className="glossy-btn flex items-center justify-center gap-2 min-h-[48px] px-6 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-sm sm:text-base shadow-md border-b-4 border-emerald-800 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
          >
            <Check className="w-5 h-5 shrink-0" />
            <span>
              {canQuickApplyChar
                ? `אישור ובחירה ב״${activePreviewCharMeta.name}״`
                : canQuickApplySkin
                  ? `אישור ובחירה ב״${activePreviewSkinMeta.name}״`
                  : 'אישור וחזרה'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
