import React from 'react';
import { X, Train, Sparkles, Trophy } from 'lucide-react';

interface HowToPlayModalProps {
  lang?: 'zh' | 'en';
  onClose: () => void;
}

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({
  lang = 'zh',
  onClose,
}) => {
  const isEn = lang === 'en';

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full max-h-[88vh] flex flex-col shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
          <h2 className="text-xl font-bold text-white">
            {isEn ? 'How to Play — METRO RUSH' : '玩法說明 — 香港地鐵大冒險'}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5 text-sm text-slate-300 leading-relaxed">
          {isEn ? (
            <>
              <section>
                <h3 className="text-base font-bold text-white flex items-center gap-2 mb-1.5">
                  <Train className="w-4 h-4 text-sky-400" />
                  Objective
                </h3>
                <p>
                  Claim METRO railway routes across 36 Hong Kong stations, complete secret Destination Missions, and conquer 6 METRO Line Challenges to score the highest total points!
                </p>
              </section>

              <section>
                <h3 className="text-base font-bold text-white flex items-center gap-2 mb-1.5">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  On Your Turn (Choose 1 Action)
                </h3>
                <ul className="list-disc pl-5 space-y-1.5">
                  <li>
                    <strong className="text-white">Draw Train Cards:</strong> Pick 2 cards from the face-up market or blind deck (choosing a face-up Wild card takes your entire turn).
                  </li>
                  <li>
                    <strong className="text-white">Claim a Route:</strong> Tap any unclaimed route on the map and play matching color cards (Airport Express teal & Disneyland pink accept any single color; Wilds substitute for any color).
                  </li>
                  <li>
                    <strong className="text-white">Draw Missions:</strong> Draw 2 new destination missions and keep at least 1.
                  </li>
                  <li>
                    <strong className="text-white">Draw an Event Card:</strong> Trigger special balanced effects like Double Points, Octopus Discount, Peak Hour Bonus, Wild Day Pass, or Express Train.
                  </li>
                </ul>
              </section>

              <section className="bg-red-950/30 border border-red-500/30 rounded-xl p-3.5">
                <h3 className="text-base font-bold text-red-400 flex items-center gap-2 mb-1.5">
                  METRO Interchange & Line Bonuses 🚇
                </h3>
                <ul className="list-disc pl-5 space-y-1.5 text-slate-200">
                  <li>
                    <strong className="text-white">Interchange Bonus:</strong> Earn <strong>+2 pts</strong> for connecting two interchange hubs (red METRO emblem), or <strong>+1 pt</strong> if one endpoint is an interchange hub.
                  </li>
                  <li>
                    <strong className="text-white">METRO Line Challenges:</strong> Connect all stations in a featured line (e.g., <em>Central → TST → Mong Kok → Hung Hom</em>) in one continuous network for <strong>+10 to +12 bonus points</strong>!
                  </li>
                  <li>
                    <strong className="text-white">METRO Network Champion:</strong> At game end, the player connected to the most distinct interchange hubs earns <strong>+8 bonus points</strong>.
                  </li>
                </ul>
              </section>

              <section>
                <h3 className="text-base font-bold text-white flex items-center gap-2 mb-1.5">
                  <Trophy className="w-4 h-4 text-emerald-400" />
                  Ending the Game & Scoring
                </h3>
                <p>
                  When any player drops to <strong>4 or fewer trains remaining</strong>, the final round begins (every player gets 1 last turn). Completed missions add points; incomplete missions subtract their value.
                </p>
              </section>
            </>
          ) : (
            <>
              <section>
                <h3 className="text-base font-bold text-white flex items-center gap-2 mb-1.5">
                  <Train className="w-4 h-4 text-sky-400" />
                  遊戲目標
                </h3>
                <p>
                  在港島、九龍、新界及大嶼山 36 個地鐵車站之間佔領鐵路路線、完成秘密目的地任務及 6 大地鐵路線挑戰，奪得最高總分！
                </p>
              </section>

              <section>
                <h3 className="text-base font-bold text-white flex items-center gap-2 mb-1.5">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  每回合行動（四選一）
                </h3>
                <ul className="list-disc pl-5 space-y-1.5">
                  <li>
                    <strong className="text-white">抽取車票卡：</strong> 從公開牌面或牌庫抽 2 張車票（若選擇公開的「萬能」車票，該回合只抽 1 張）。
                  </li>
                  <li>
                    <strong className="text-white">佔領鐵路路線：</strong> 點擊地圖上未佔領的路線，打出符合路線顏色及長度的車票（機場快線及粉紅色迪士尼線可用任意同色車票；萬能卡可代替任何顏色）。
                  </li>
                  <li>
                    <strong className="text-white">抽取目的地任務：</strong> 抽 2 張新任務卡，至少保留 1 張。
                  </li>
                  <li>
                    <strong className="text-white">抽取地鐵特別事件卡：</strong> 觸發雙倍積分、八達通優惠、繁忙時間加班車、萬能全日通或特快直通車等特別效果。
                  </li>
                </ul>
              </section>

              <section className="bg-red-950/30 border border-red-500/30 rounded-xl p-3.5">
                <h3 className="text-base font-bold text-red-400 flex items-center gap-2 mb-1.5">
                  地鐵轉車樞紐與路線獎勵 🚇
                </h3>
                <ul className="list-disc pl-5 space-y-1.5 text-slate-200">
                  <li>
                    <strong className="text-white">轉車站獎勵：</strong> 路線兩端均為轉車樞紐站（紅色地鐵標誌）可獲 <strong>+2 分</strong>，一端為轉車站則獲 <strong>+1 分</strong>。
                  </li>
                  <li>
                    <strong className="text-white">地鐵路線挑戰：</strong> 連通指定路線的所有車站（例如<em>中環 → 尖沙咀 → 旺角 → 紅磡</em>），即可額外獲得 <strong>+10 至 +12 分</strong>！
                  </li>
                  <li>
                    <strong className="text-white">地鐵網絡之王：</strong> 遊戲結束時，連接最多不同轉車樞紐站的玩家額外獲得 <strong>+8 分</strong>。
                  </li>
                </ul>
              </section>

              <section>
                <h3 className="text-base font-bold text-white flex items-center gap-2 mb-1.5">
                  <Trophy className="w-4 h-4 text-emerald-400" />
                  遊戲結束與計分
                </h3>
                <p>
                  當任何一位玩家剩餘 <strong>4 列或以下列車</strong>時，即觸發最後回合（每位玩家進行最後 1 回合）。已完成的目的地任務會加上分數，未完成的任務則會扣除相應分數。
                </p>
              </section>
            </>
          )}
        </div>

        <div className="px-5 py-3.5 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-sm cursor-pointer transition"
          >
            {isEn ? 'Got It' : '明白'}
          </button>
        </div>
      </div>
    </div>
  );
};
